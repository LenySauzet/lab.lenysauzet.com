'use client';

import { ArrowUpRight01Icon, CpuIcon, RefreshIcon, SmartPhone01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';

import { SectionHeading } from '@/components/prose/SectionHeading';
import { Table } from '@/components/prose/Table';
import { TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table';
import { edgeRamp, useEdgeFade } from '@/hooks/use-edge-fade';
import { useCurrent } from '@/hooks/use-current';
import { catalogue } from '@/lib/experiments/catalogue';
import { isNew, neighbours } from '@/lib/experiments/order';
import type { Entry } from '@/lib/experiments/types';
import { site, sourceOf } from '@/lib/site';

import { NewBadge } from './NewBadge';
import { ScrambledText } from './ScrambledText';

const LABEL = 'font-mono text-[0.6875rem] tracking-wider text-subtle-foreground uppercase';
const FOCUS = 'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';
const SCRAMBLE_DELAY = 0.35;
const BADGE_HOLD = 1;

const unsubscribed = () => () => {};
const todayOf = () => new Date().toISOString().slice(0, 10);

const dateOf = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <SectionHeading>{label}</SectionHeading>
      {children}
    </section>
  );
}

function Detail({ icon, label, children }: { icon: IconSvgElement; label: string; children: ReactNode }) {
  return (
    <TableRow>
      <TableHead scope="row" className="w-48 font-normal text-subtle-foreground">
        <span className="flex items-center gap-2.5">
          <HugeiconsIcon icon={icon} strokeWidth={1.75} className="size-4" />
          {label}
        </span>
      </TableHead>
      <TableCell className="py-2.5 align-middle">{children}</TableCell>
    </TableRow>
  );
}

function Neighbour({ entry, direction }: { entry: Entry; direction: 'previous' | 'next' }) {
  const next = direction === 'next';
  return (
    <Link
      href={`/${entry.slug}`}
      scroll={false}
      className={`${FOCUS} group flex flex-col gap-1.5 ${next ? 'col-start-2 items-end text-right' : 'items-start'}`}
    >
      <span className={`${LABEL} transition-colors group-hover:text-muted-foreground`}>{next ? 'Next >' : '< Previous'}</span>
      <span className="text-base text-muted-foreground transition-colors group-hover:text-foreground">{entry.meta.title}</span>
    </Link>
  );
}

export function Info({ entry }: { entry: Entry }) {
  const engine = useCurrent((state) => state.engine);
  const today = useSyncExternalStore(unsubscribed, todayOf, () => undefined);
  const still = useReducedMotion();
  const { watch, blur } = useEdgeFade();
  const scroller = useRef<HTMLDivElement>(null);
  const { meta } = entry;

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [entry.slug]);
  const { newer, older } = neighbours(catalogue, entry.slug);
  const links = [
    meta.links?.post && { label: 'Read the article', href: `${site.blog}/posts/${meta.links.post}` },
    meta.links?.project && { label: 'See the project', href: `${site.portfolio}/#${meta.links.project}` },
    { label: 'View the source', href: sourceOf(entry.slug) },
  ].filter((link) => !!link);

  return (
    <article className="relative h-full w-(--info-width) shrink-0 border-r bg-background">
      <div
        ref={(node) => {
          scroller.current = node;
          return watch(node);
        }}
        className="h-full overflow-y-auto [scrollbar-width:none]"
      >
        <motion.div
          key={entry.slug}
          initial={still ? false : { opacity: 0, filter: 'blur(6px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
          className="flex min-h-full flex-col gap-16 px-12 pt-40 pb-12"
        >
          <header className="flex flex-col gap-5">
            <h1 className="font-serif text-5xl leading-tight tracking-tight text-balance text-foreground">{meta.title}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <time dateTime={meta.date} className="font-mono text-sm text-subtle-foreground uppercase">
                <ScrambledText delay={SCRAMBLE_DELAY}>{`${dateOf(meta.date)} · ${meta.collection}`}</ScrambledText>
              </time>
              {today && isNew(meta.date, today) && <NewBadge hold={BADGE_HOLD} />}
            </div>
            <p className="text-lg leading-relaxed text-muted-foreground">{meta.description}</p>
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
            <Table>
              <TableBody>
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
              </TableBody>
            </Table>
          </Section>

          {meta.credits?.length ? (
            <Section label="Credits">
              <ul className="flex flex-col gap-2">
                {meta.credits.map((credit) => (
                  <li key={credit.href}>
                    <a
                      href={credit.href}
                      target="_blank"
                      rel="noopener"
                      className={`${FOCUS} text-base text-muted-foreground underline-offset-4 hover:text-foreground hover:underline`}
                    >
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
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener"
                    className={`${FOCUS} group inline-flex items-center gap-1.5 text-base text-muted-foreground hover:text-foreground`}
                  >
                    <span className="underline-offset-4 group-hover:underline">{label}</span>
                    <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4 text-subtle-foreground" />
                  </a>
                </li>
              ))}
            </ul>
          </Section>

          {(newer || older) && (
            <nav aria-label="More experiments" className="mt-auto grid grid-cols-2 border-t border-border/70 pt-6">
              {newer && <Neighbour entry={newer} direction="previous" />}
              {older && <Neighbour entry={older} direction="next" />}
            </nav>
          )}
        </motion.div>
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
