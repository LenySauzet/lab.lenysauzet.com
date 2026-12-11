'use client';

import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { ReactNode } from 'react';

import { useCurrent } from '@/hooks/use-current';
import type { Entry } from '@/lib/experiments/types';
import { site, sourceOf } from '@/lib/site';

const dateOf = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="font-mono text-[0.625rem] tracking-wider text-subtle-foreground uppercase">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}

const linkClass =
  'inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

export function Info({ entry }: { entry: Entry }) {
  const engine = useCurrent((state) => state.engine);
  const { meta } = entry;
  const links = [
    meta.links?.post && { label: 'Read the article', href: `${site.blog}/posts/${meta.links.post}` },
    meta.links?.project && { label: 'See the project', href: `${site.portfolio}/#${meta.links.project}` },
    { label: 'View the source', href: sourceOf(entry.slug) },
  ].filter((link) => !!link);

  return (
    <article className="flex h-full w-[26rem] flex-col gap-8 overflow-y-auto border-l bg-background px-8 pt-20 pb-10">
      <header className="flex flex-col gap-3">
        <p className="font-mono text-[0.625rem] tracking-wider text-subtle-foreground uppercase">
          {meta.collection} · {dateOf(meta.date)}
        </p>
        <h1 className="text-2xl font-medium tracking-tight text-foreground">{meta.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{meta.description}</p>
      </header>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
        <Fact label="Built with">{meta.stack.join(', ')}</Fact>
        <Fact label="Running on">{engine ?? '-'}</Fact>
        {meta.updated && <Fact label="Updated">{dateOf(meta.updated)}</Fact>}
        <Fact label="Phones">{meta.needs.mobile ? 'Supported' : 'Recording only'}</Fact>
      </dl>

      {meta.credits?.length ? (
        <section className="flex flex-col gap-2">
          <h2 className="font-mono text-[0.625rem] tracking-wider text-subtle-foreground uppercase">Credits</h2>
          <ul className="flex flex-col gap-1">
            {meta.credits.map((credit) => (
              <li key={credit.href}>
                <a href={credit.href} target="_blank" rel="noopener" className={linkClass}>
                  {credit.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ul className="mt-auto flex flex-col gap-2">
        {links.map(({ label, href }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener" className={linkClass}>
              {label}
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}
