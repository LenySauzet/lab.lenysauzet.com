import { mediaOf } from '@/lib/cdn';
import type { Shortfall } from '@/lib/stage/capabilities';

const REASONS: Record<Shortfall | 'error', string> = {
  gpu: 'This browser cannot run it. Here is a recording instead.',
  mobile: 'Made for a larger screen. Here is a recording instead.',
  error: 'It stopped unexpectedly. Here is a recording instead.',
};

export function Fallback({ slug, reason }: { slug: string; reason: Shortfall | 'error' }) {
  const { poster, video } = mediaOf(slug);
  return (
    <div className="absolute inset-0 grid place-items-center">
      <video src={video} poster={poster} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />
      <p className="halo relative mt-auto mb-10 font-mono text-[0.6875rem] tracking-wider text-ink-muted uppercase">
        {REASONS[reason]}
      </p>
    </div>
  );
}
