import { defineMount, type Size, type Tone } from '@lab/kit';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineSegments2 } from 'three/addons/lines/webgpu/LineSegments2.js';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { dof } from 'three/addons/tsl/display/DepthOfFieldNode.js';
import {
  convertToTexture,
  hash,
  mix,
  mx_fractal_noise_float,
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
  BoxGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  Group,
  Line2NodeMaterial,
  Mesh,
  MeshBasicNodeMaterial,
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
const SWAY = { x: 0.16, y: 0.1 };
const TURN = { x: 0.3, y: 0.18 };
const AIM = 0.45;
const SWAY_DEFAULT = 3;
const FOLLOW = 2.5;
const HALO_CENTRE = vec2(0.45, 0.55);
const EDGE_WIDTH = 1.75;
const MAX_GRAIN = 0.035;
const MAX_BOKEH = 9;
const FOCAL_LENGTH = 0.9;
const SOFTNESS = 0.08;
const STRIPS = [
  { at: [-6, 0.5, -1.5], size: [0.12, 7, 0.12], tilt: 0.15 },
  { at: [6, 1, -2], size: [0.1, 6, 0.1], tilt: -0.2 },
  { at: [0.5, 6, -2.5], size: [6, 0.08, 0.08], tilt: 0.1 },
] as const;

interface Staging {
  pose?: readonly [x: number, y: number];
  stage?: { tone: Tone };
}

const GROUNDS = {
  dark: {
    base: vec3(0.006, 0.006, 0.01),
    halo: 0.14,
    wash: 0,
    surface: undefined,
    edge: '#ffffff',
    rim: 0.5,
    environment: 0.5,
    bloom: 0.3,
  },
  light: {
    base: vec3(0.86, 0.86, 0.88),
    halo: 0,
    wash: 0.95,
    surface: 1,
    edge: '#000000',
    rim: 0.6,
    environment: 1.8,
    bloom: 0.04,
  },
};

const STILL = { x: 0, y: 0 };

export const specimen = (shape: () => BufferGeometry, { pose = [0.45, 0.7], stage = { tone: 'dark' } }: Staging = {}) =>
  defineMount<SpecimenSchema>(async ({ canvas, size, params, pointer: start, signal }) => {
    const ground = GROUNDS[stage.tone];
    const edgeInk = new Color(ground.edge);
    const renderer = new WebGPURenderer({ canvas, antialias: true });
    renderer.toneMapping = ACESFilmicToneMapping;
    await renderer.init();
    const clock = uniform(0);

    const tint = uniform(new Color());
    const glow = uniform(1);
    const aspect = uniform(1);
    const grainAmount = uniform(0);
    const bokeh = uniform(0);

    const scene = new Scene();
    const drift = mx_fractal_noise_float(vec3(screenUV.mul(1.4), clock.mul(0.05)), 3).mul(0.22);
    const reach = screenUV.sub(HALO_CENTRE).mul(vec2(aspect, 1)).length().add(drift);
    const halo = reach.mul(reach).mul(-6).exp();
    scene.backgroundNode = mix(ground.base, tint, halo.mul(glow).mul(ground.wash)).add(tint.mul(halo).mul(glow).mul(ground.halo));

    const studio = new Scene();
    const strip = new MeshBasicNodeMaterial({ color: new Color(6, 6, 6) });
    for (const { at, size, tilt } of STRIPS) {
      const panel = new Mesh(new BoxGeometry(size[0], size[1], size[2]), strip);
      panel.position.set(at[0], at[1], at[2]);
      panel.rotation.z = tilt;
      studio.add(panel);
    }
    const pmrem = new PMREMGenerator(renderer);
    const environment = pmrem.fromScene(studio, SOFTNESS).texture;
    scene.environment = environment;
    scene.environmentIntensity = ground.environment;

    const rim = new DirectionalLight('#ffffff', 0.9);
    rim.position.set(-4, 5, -3);
    const fill = new DirectionalLight('#ffffff', 0.3);
    fill.position.set(3, -1, 4);
    scene.add(rim, fill);

    const geometry = shape();
    geometry.computeBoundingSphere();
    const surface = new MeshPhysicalNodeMaterial({
      color: '#0b0b10',
      roughness: 0.32,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
    });
    const facing = normalView.dot(positionViewDirection).abs();
    surface.emissiveNode = tint.mul(facing.oneMinus().pow(3).mul(ground.rim).add(facing.pow(2).mul(0.05))).mul(glow);

    const outline = new LineSegmentsGeometry().fromEdgesGeometry(new EdgesGeometry(geometry, 25));
    const ink = new Line2NodeMaterial({ linewidth: EDGE_WIDTH, transparent: true, opacity: 0.85 });
    const edges = new LineSegments2(outline, ink);

    const subject = new Group();
    subject.add(new Mesh(geometry, surface), edges);
    subject.scale.setScalar(fitScale(geometry.boundingSphere?.radius ?? 0));
    subject.rotation.set(pose[0], pose[1], 0);
    scene.add(subject);

    const camera = new PerspectiveCamera(30, 1, 0.1, 50);

    const pipeline = new RenderPipeline(renderer);
    const scenePass = pass(scene, camera);
    const sharp = scenePass.getTextureNode('output');
    const focused = convertToTexture(dof(sharp, scenePass.getViewZNode(), DISTANCE - 0.9, FOCAL_LENGTH, bokeh));
    const bloomed = bloom(sharp, 0.3, 0.5, 0.3);
    // Wrapped: past 2^24 a float drops its low digits and the grain clumps.
    const frameSeed = clock.mul(24).floor().mod(61).mul(7919);
    const grain = hash(screenCoordinate.x.add(screenCoordinate.y.mul(4099)).add(frameSeed))
      .sub(0.5)
      .mul(grainAmount);
    pipeline.outputNode = focused.add(bloomed).add(grain);

    const apply = () => {
      const values = params.get();
      tint.value.set(values.tint);
      if (ground.surface) surface.color.set(values.tint).multiplyScalar(ground.surface);
      fill.color.set(values.tint);
      ink.color.set(values.tint).lerp(edgeInk, 0.35);
      glow.value = values.glow;
      bloomed.strength.value = ground.bloom * values.glow;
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

    const pointer = start ? pointerAt(start.x, start.y, innerWidth, innerHeight) : { x: 0, y: 0 };
    const view = params.get().parallax ? { ...pointer } : { ...STILL };
    const place = () => {
      const reach = params.get().sway / SWAY_DEFAULT;
      const x = view.x * reach;
      const y = view.y * reach;
      const yaw = x * TURN.x;
      const pitch = -y * TURN.y;
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * DISTANCE + x * SWAY.x,
        Math.sin(pitch) * DISTANCE - y * SWAY.y,
        Math.cos(yaw) * Math.cos(pitch) * DISTANCE,
      );
      camera.lookAt(x * SWAY.x * AIM, -y * SWAY.y * AIM, 0);
    };
    place();
    window.addEventListener(
      'pointermove',
      (event) => Object.assign(pointer, pointerAt(event.clientX, event.clientY, innerWidth, innerHeight)),
      { signal },
    );

    return {
      engine: (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'WebGPU' : 'WebGL 2',
      resize,
      frame: ({ time, delta }) => {
        clock.value = time;
        const target = params.get().parallax ? pointer : STILL;
        view.x = approach(view.x, target.x, FOLLOW, delta);
        view.y = approach(view.y, target.y, FOLLOW, delta);
        place();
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
        strip.dispose();
        studio.traverse((node) => node instanceof Mesh && node.geometry.dispose());
        pmrem.dispose();
        renderer.dispose();
      },
    };
  });
