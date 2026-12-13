import { mediaOf } from '@/lib/cdn';
import type { Shortfall } from '@/lib/stage/capabilities';

const REASONS: Record<Shortfall | 'error', string> = {
  gpu: 'This browser cannot run it.',
  mobile: 'Made for a larger screen.',
  error: 'It stopped unexpectedly.',
};

export function Fallback({ media, reason }: { media?: string; reason: Shortfall | 'error' }) {
  const recording = media ? mediaOf(media) : undefined;
  return (
    <div data-fallback className="absolute inset-0 grid place-items-center">
      {recording && (
        <video
          src={recording.video}
          poster={recording.poster}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <p className="halo relative mt-auto mb-10 font-mono text-[0.6875rem] tracking-wider text-ink-muted uppercase">
        {REASONS[reason]}
        {recording && ' Here is a recording instead.'}
      </p>
    </div>
  );
}
