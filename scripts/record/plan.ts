import { POSTER_SIZE } from '@/lib/cdn';

const SCALE = 2;

export const RECORDING = {
  viewport: { width: POSTER_SIZE.width / SCALE, height: POSTER_SIZE.height / SCALE },
  scale: SCALE,
  fps: 30,
  seconds: 8,
  fade: 0.5,
  warmup: 2,
  thumbnail: 640,
  sway: { x: 0.3, y: 0.18 },
} as const;

export const SCENE_ONLY =
  'body * { visibility: hidden !important; } [data-surface], [data-surface] * { visibility: visible !important; }';

export const FRAMES = Math.round((RECORDING.seconds + RECORDING.fade) * RECORDING.fps);
export const FADE_FRAMES = Math.round(RECORDING.fade * RECORDING.fps);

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

export function encodeArgs(out: { video: string; preview: string }) {
  const { fps, seconds, fade, thumbnail } = RECORDING;
  const graph = [
    '[0:v]split[head][rest]',
    `[head]trim=end_frame=${FADE_FRAMES},setpts=PTS-STARTPTS[a]`,
    `[rest]trim=start_frame=${FADE_FRAMES},setpts=PTS-STARTPTS[b]`,
    `[b][a]xfade=transition=fade:duration=${fade}:offset=${seconds - fade},split[full][small]`,
    `[full]${BT709}[video]`,
    `[small]scale=${thumbnail}:-2:flags=lanczos,${BT709}[preview]`,
  ].join(';');
  return [
    ...['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-'],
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
