import { POSTER_SIZE } from '@/lib/cdn';

const SCALE = 2;

export const RECORDING = {
  viewport: { width: POSTER_SIZE.width / SCALE, height: POSTER_SIZE.height / SCALE },
  scale: SCALE,
  fps: 30,
  seconds: 8,
  fade: 0.5,
  dip: 0.3,
  lapLimit: 24,
  alike: 0.985,
  warmup: 2,
  thumbnail: 640,
  sway: { x: 0.3, y: 0.18 },
} as const;

export const SCENE_ONLY =
  'body * { visibility: hidden !important; } [data-surface], [data-surface] * { visibility: visible !important; }';

export const FRAMES = Math.round((RECORDING.seconds + RECORDING.fade) * RECORDING.fps);
export const FADE_FRAMES = Math.round(RECORDING.fade * RECORDING.fps);
export const LOOP_FRAMES = RECORDING.seconds * RECORDING.fps;
export const LAP_LIMIT_FRAMES = RECORDING.lapLimit * RECORDING.fps;

export type Seam = { kind: 'fade' } | { kind: 'dip'; background: string };

export const CROSSFADE: Seam = { kind: 'fade' };

export const seamFor = (similarity: number, background: string): Seam =>
  similarity >= RECORDING.alike ? CROSSFADE : { kind: 'dip', background };

export const masterArgs = (master: string) => [
  ...['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(RECORDING.fps), '-c:v', 'png', '-i', '-'],
  ...['-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', master],
];

export const similarityArgs = (first: string, second: string) => [
  ...['-loglevel', 'error', '-i', first, '-i', second, '-lavfi', 'ssim=stats_file=-', '-f', 'null', '-'],
];

export const readSimilarity = (log: string) => Number(log.match(/All:([\d.]+)/)?.[1] ?? 0);

export function pointerAt(frame: number) {
  const { viewport, sway, seconds, fps } = RECORDING;
  const turn = (2 * Math.PI * frame) / (seconds * fps);
  return {
    x: viewport.width * (0.5 + sway.x * Math.cos(turn)),
    y: viewport.height * (0.5 + sway.y * Math.sin(2 * turn)),
  };
}

const BT709 = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p';
const COLOUR = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
const MP4 = ['-c:v', 'libx264', '-preset', 'medium', '-movflags', '+faststart', '-an', ...COLOUR];

function seamGraph(loop: number, seam: Seam) {
  const { fps, fade, dip } = RECORDING;
  const seconds = loop / fps;
  if (seam.kind === 'dip')
    return [
      `[0:v]trim=end_frame=${loop},setpts=PTS-STARTPTS,`,
      `fade=t=in:d=${dip}:color=${seam.background},`,
      `fade=t=out:st=${(seconds - dip).toFixed(3)}:d=${dip}:color=${seam.background},split[full][small]`,
    ].join('');
  return [
    '[0:v]split[head][rest]',
    `[head]trim=end_frame=${FADE_FRAMES},setpts=PTS-STARTPTS[a]`,
    `[rest]trim=start_frame=${FADE_FRAMES}:end_frame=${loop + FADE_FRAMES},setpts=PTS-STARTPTS[b]`,
    `[b][a]xfade=transition=fade:duration=${fade}:offset=${(seconds - fade).toFixed(3)},split[full][small]`,
  ].join(';');
}

export function encodeArgs(master: string, out: { video: string; preview: string }, loop: number, seam: Seam) {
  const graph = [
    seamGraph(loop, seam),
    `[full]${BT709}[video]`,
    `[small]scale=${RECORDING.thumbnail}:-2:flags=lanczos,${BT709}[preview]`,
  ].join(';');
  return [
    ...['-y', '-loglevel', 'error', '-i', master],
    ...['-filter_complex', graph],
    ...['-map', '[video]', ...MP4, '-crf', '26', '-maxrate', '5M', '-bufsize', '10M', out.video],
    ...['-map', '[preview]', ...MP4, '-crf', '23', out.preview],
  ];
}

export function stillArgs(frame: string, out: { poster: string; thumbnail: string }) {
  return [
    ...['-y', '-loglevel', 'error', '-i', frame],
    ...['-filter_complex', `split[full][small];[small]scale=${RECORDING.thumbnail}:-2:flags=lanczos[thumb]`],
    ...['-map', '[full]', '-q:v', '4', out.poster],
    ...['-map', '[thumb]', '-q:v', '4', out.thumbnail],
  ];
}

export const isBlank = (darkest: number, brightest: number) => brightest - darkest < 8;
