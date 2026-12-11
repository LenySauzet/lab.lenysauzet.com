import { defineMount, type Size } from '@lab/kit';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import {
  hash,
  mix,
  normalView,
  pass,
  positionViewDirection,
  screenCoordinate,
  screenUV,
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
  LineBasicNodeMaterial,
  LineSegments,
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
const SWAY = { x: 0.9, y: 0.6 };
const FOLLOW = 2.5;
const HALO_CENTRE = vec2(0.42, 0.56);

export const specimen = (shape: () => BufferGeometry) =>
  defineMount<SpecimenSchema>(async ({ canvas, size, params, signal }) => {
    const renderer = new WebGPURenderer({ canvas, antialias: true });
    renderer.toneMapping = ACESFilmicToneMapping;
    await renderer.init();

    const tint = uniform(new Color());
    const glow = uniform(1);
    const aspect = uniform(1);

    const scene = new Scene();
    const halo = screenUV.sub(HALO_CENTRE).mul(vec2(aspect, 1)).length().smoothstep(0, 0.95).oneMinus().pow(2.2);
    const grain = hash(screenCoordinate.x.add(screenCoordinate.y.mul(4099))).sub(0.5).mul(0.014);
    scene.backgroundNode = vec3(0.008, 0.008, 0.014).add(tint.mul(halo).mul(glow).mul(0.32)).add(grain);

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
    surface.emissiveNode = tint.mul(normalView.dot(positionViewDirection).abs().oneMinus().pow(3)).mul(glow).mul(0.6);

    const outline = new EdgesGeometry(geometry, 25);
    const ink = new LineBasicNodeMaterial({ transparent: true, opacity: 0.4 });
    ink.colorNode = mix(vec3(1), tint, 0.25);
    const edges = new LineSegments(outline, ink);

    const specimen = new Group();
    specimen.add(new Mesh(geometry, surface), edges);
    specimen.scale.setScalar(fitScale(geometry.boundingSphere?.radius ?? 0));
    scene.add(specimen);

    const camera = new PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, DISTANCE);

    const pipeline = new RenderPipeline(renderer);
    const output = pass(scene, camera).getTextureNode('output');
    const bloomed = bloom(output, 0.5, 0.4, 0.15);
    pipeline.outputNode = output.add(bloomed);

    const apply = () => {
      const values = params.get();
      tint.value.set(values.tint);
      fill.color.set(values.tint);
      glow.value = values.glow;
      bloomed.strength.value = 0.5 * values.glow;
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
      frame: ({ time, delta }) => {
        const { spin, parallax } = params.get();
        specimen.rotation.set(0.35 + Math.sin(time * 0.4) * 0.08, time * spin, 0);
        specimen.position.y = Math.sin(time * 0.7) * 0.06;
        const target = parallax ? pointer : { x: 0, y: 0 };
        camera.position.x = approach(camera.position.x, target.x * SWAY.x, FOLLOW, delta);
        camera.position.y = approach(camera.position.y, -target.y * SWAY.y, FOLLOW, delta);
        camera.lookAt(0, 0, 0);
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
