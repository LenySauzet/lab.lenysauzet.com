'use client';

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Calendar03Icon,
  CpuIcon,
  Folder01Icon,
  RefreshIcon,
  SmartPhone01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { edgeRamp, useEdgeFade } from '@/hooks/use-edge-fade';
import { useCurrent } from '@/hooks/use-current';
import { catalogue } from '@/lib/experiments/catalogue';
import { neighbours } from '@/lib/experiments/order';
import type { Entry } from '@/lib/experiments/types';
import { site, sourceOf } from '@/lib/site';

const LABEL = 'font-mono text-[0.6875rem] tracking-wider text-subtle-foreground uppercase';
const FOCUS = 'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';

const dateOf = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className={LABEL}>{label}</h2>
      {children}
    </section>
  );
}

function Detail({ icon, label, children }: { icon: IconSvgElement; label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[1.25rem_7rem_1fr] items-center gap-3 border-b border-border/70 py-3 text-sm">
      <HugeiconsIcon icon={icon} strokeWidth={1.75} className="size-4 text-subtle-foreground" />
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{children}</dd>
    </div>
  );
}

export function Info({ entry }: { entry: Entry }) {
  const engine = useCurrent((state) => state.engine);
  const { watch, blur } = useEdgeFade();
  const { meta } = entry;
  const { newer, older } = neighbours(catalogue, entry.slug);
  const links = [
    meta.links?.post && { label: 'Read the article', href: `${site.blog}/posts/${meta.links.post}` },
    meta.links?.project && { label: 'See the project', href: `${site.portfolio}/#${meta.links.project}` },
    { label: 'View the source', href: sourceOf(entry.slug) },
  ].filter((link) => !!link);

  return (
    <article className="relative h-full w-[28rem] border-r bg-background">
      <div ref={watch} className="flex h-full flex-col gap-14 overflow-y-auto px-8 pt-24 pb-12 [scrollbar-width:none]">
        <header className="flex flex-col gap-4">
          <h1 className={LABEL}>{meta.title}</h1>
          <p className="text-lg leading-relaxed text-foreground">{meta.description}</p>
        </header>

        <Section label="Built with">
          <ul className="flex flex-wrap gap-2">
            {meta.stack.map((tool) => (
              <li key={tool} className="rounded-md bg-foreground/5 px-2 py-1 font-mono text-xs text-muted-foreground">
                {tool}
              </li>
            ))}
          </ul>
        </Section>

        <Section label="Details">
          <dl className="border-t border-border/70">
            <Detail icon={Folder01Icon} label="Collection">
              <span className="capitalize">{meta.collection}</span>
            </Detail>
            <Detail icon={Calendar03Icon} label="Published">
              {dateOf(meta.date)}
            </Detail>
            {meta.updated && (
              <Detail icon={RefreshIcon} label="Updated">
                {dateOf(meta.updated)}
              </Detail>
            )}
            <Detail icon={CpuIcon} label="Running on">
              {engine ?? '-'}
            </Detail>
            <Detail icon={SmartPhone01Icon} label="Phones">
              {meta.needs.mobile ? 'Supported' : 'Recording only'}
            </Detail>
          </dl>
        </Section>

        {meta.credits?.length ? (
          <Section label="Credits">
            <ul className="flex flex-col gap-2">
              {meta.credits.map((credit) => (
                <li key={credit.href}>
                  <a href={credit.href} target="_blank" rel="noopener" className={`${FOCUS} text-base text-foreground underline-offset-4 hover:underline`}>
                    {credit.label}
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        <Section label="Links">
          <ul className="flex flex-col gap-2">
            {links.map(({ label, href }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener" className={`${FOCUS} group inline-flex items-center gap-1.5 text-base text-foreground`}>
                  <span className="underline-offset-4 group-hover:underline">{label}</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4 text-subtle-foreground" />
                </a>
              </li>
            ))}
          </ul>
        </Section>

        {(newer || older) && (
          <nav aria-label="More experiments" className="mt-auto grid grid-cols-2 border-t border-border/70 pt-6">
            {newer && (
              <Link href={`/${newer.slug}`} className={`${FOCUS} group flex flex-col items-start gap-1`}>
                <span className={`${LABEL} inline-flex items-center gap-1`}>
                  <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3" />
                  Newer
                </span>
                <span className="text-sm text-foreground group-hover:text-primary">{newer.meta.title}</span>
              </Link>
            )}
            {older && (
              <Link href={`/${older.slug}`} className={`${FOCUS} group col-start-2 flex flex-col items-end gap-1`}>
                <span className={`${LABEL} inline-flex items-center gap-1`}>
                  Older
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
                </span>
                <span className="text-sm text-foreground group-hover:text-primary">{older.meta.title}</span>
              </Link>
            )}
          </nav>
        )}
      </div>
      {(['top', 'bottom'] as const).map((edge, index) => (
        <div
          key={edge}
          ref={blur(index as 0 | 1)}
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 h-20 opacity-0 ${edge === 'top' ? 'top-0' : 'bottom-0'}`}
          style={{ backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', maskImage: edgeRamp(edge), WebkitMaskImage: edgeRamp(edge) }}
        />
      ))}
    </article>
  );
}
