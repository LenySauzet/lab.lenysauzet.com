import { catalogue } from '@/lib/experiments/catalogue';
import { site } from '@/lib/site';

import { Shell } from './_components/Shell';

export default function Home() {
  return (
    <Shell>
      <div className="grid h-full place-items-center px-8 text-center">
        <div className="flex max-w-sm flex-col items-center gap-3">
          <h1 className="font-mono text-[0.6875rem] tracking-wider text-ink-muted uppercase">{site.name}</h1>
          <p className="text-sm text-ink-muted">
            {catalogue.length > 0 ? 'Choose an experiment from the index.' : 'The first experiment is on its way.'}
          </p>
        </div>
      </div>
    </Shell>
  );
}
