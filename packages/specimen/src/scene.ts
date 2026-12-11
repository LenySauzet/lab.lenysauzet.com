import { defineMount, type Size } from '@lab/kit';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineSegments2 } from 'three/addons/lines/webgpu/LineSegments2.js';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { dof } from 'three/addons/tsl/display/DepthOfFieldNode.js';
import {
  convertToTexture,
  hash,
  mx_fractal_noise_float,
  normalView,
  pass,
  positionViewDirection,
  screenCoordinate,
  screenUV,
  time,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  EdgesGeometry,
  Group,
  Line2NodeMaterial,
  Mesh,
  MeshPhysicalNodeMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  RenderPipeline,
  Scene,
  WebGPURenderer,
  type BufferGeometry,
} from 'three/webgpu';

import { approach, fitScale, pointerAt } from './framing';
import type { SpecimenSchema } from './params';

const DISTANCE = 6.5;
const SWAY = { x: 1.1, y: 0.7 };
const AIM = 0.3;
const FOLLOW = 2.5;
const HALO_CENTRE = vec2(0.45, 0.55);
const EDGE_WIDTH = 1.75;
const MAX_GRAIN = 0.05;
const MAX_BOKEH = 4;

interface Pose {
  pose?: readonly [x: number, y: number];
}

export const specimen = (shape: () => BufferGeometry, { pose = [0.45, 0.7] }: Pose = {}) =>
  defineMount<SpecimenSchema>(async ({ canvas, size, params, signal }) => {
    const renderer = new WebGPURenderer({ canvas, antialias: true });
    renderer.toneMapping = ACESFilmicToneMapping;
    await renderer.init();

    const tint = uniform(new Color());
    const glow = uniform(1);
    const aspect = uniform(1);
    const grainAmount = uniform(0);
    const bokeh = uniform(0);

    const scene = new Scene();
    const drift = mx_fractal_noise_float(vec3(screenUV.mul(1.4), time.mul(0.05)), 3).mul(0.22);
    const reach = screenUV.sub(HALO_CENTRE).mul(vec2(aspect, 1)).length().add(drift);
    const halo = reach.mul(reach).mul(-6).exp();
    scene.backgroundNode = vec3(0.006, 0.006, 0.01).add(tint.mul(halo).mul(glow).mul(0.14));

    const pmrem = new PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;
    scene.environmentIntensity = 0.12;

    const rim = new DirectionalLight('#ffffff', 3);
    rim.position.set(-4, 5, -3);
    const fill = new DirectionalLight('#ffffff', 0.5);
    fill.position.set(3, -1, 4);
    scene.add(rim, fill);

    const geometry = shape();
    geometry.computeBoundingSphere();
    const surface = new MeshPhysicalNodeMaterial({
      color: '#0b0b10',
      roughness: 0.24,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    surface.emissiveNode = tint.mul(normalView.dot(positionViewDirection).abs().oneMinus().pow(3)).mul(glow).mul(0.5);

    const outline = new LineSegmentsGeometry().fromEdgesGeometry(new EdgesGeometry(geometry, 25));
    const ink = new Line2NodeMaterial({ linewidth: EDGE_WIDTH, transparent: true, opacity: 0.85 });
    const edges = new LineSegments2(outline, ink);

    const specimen = new Group();
    specimen.add(new Mesh(geometry, surface), edges);
    specimen.scale.setScalar(fitScale(geometry.boundingSphere?.radius ?? 0));
    specimen.rotation.set(pose[0], pose[1], 0);
    scene.add(specimen);

    const camera = new PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, DISTANCE);

    const pipeline = new RenderPipeline(renderer);
    const scenePass = pass(scene, camera);
    const sharp = scenePass.getTextureNode('output');
    const focused = convertToTexture(dof(sharp, scenePass.getViewZNode(), DISTANCE - 0.4, 1.4, bokeh));
    const bloomed = bloom(sharp, 0.3, 0.5, 0.3);
    const grain = hash(screenCoordinate.x.add(screenCoordinate.y.mul(4099)).add(time.mul(24).floor().mul(7919)))
      .sub(0.5)
      .mul(grainAmount);
    pipeline.outputNode = focused.add(bloomed).add(grain);

    const apply = () => {
      const values = params.get();
      tint.value.set(values.tint);
      fill.color.set(values.tint);
      ink.color.set(values.tint).lerp(new Color('#ffffff'), 0.35);
      glow.value = values.glow;
      bloomed.strength.value = 0.3 * values.glow;
      bokeh.value = values.blur * MAX_BOKEH;
      grainAmount.value = values.grain * MAX_GRAIN;
      edges.visible = values.edges;
    };
    apply();
    const unwatch = params.subscribe(apply);

    const resize = ({ width, height, dpr }: Size) => {
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      aspect.value = camera.aspect;
    };
    resize(size);

    const pointer = { x: 0, y: 0 };
    window.addEventListener(
      'pointermove',
      (event) => Object.assign(pointer, pointerAt(event.clientX, event.clientY, innerWidth, innerHeight)),
      { signal },
    );

    return {
      engine: (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'WebGPU' : 'WebGL 2',
      resize,
      frame: ({ delta }) => {
        const target = params.get().parallax ? pointer : { x: 0, y: 0 };
        camera.position.x = approach(camera.position.x, target.x * SWAY.x, FOLLOW, delta);
        camera.position.y = approach(camera.position.y, -target.y * SWAY.y, FOLLOW, delta);
        camera.lookAt(camera.position.x * AIM, camera.position.y * AIM, 0);
        pipeline.render();
      },
      dispose: () => {
        unwatch();
        pipeline.dispose();
        geometry.dispose();
        outline.dispose();
        surface.dispose();
        ink.dispose();
        environment.dispose();
        pmrem.dispose();
        renderer.dispose();
      },
    };
  });
