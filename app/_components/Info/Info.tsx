'use client';

import { CpuIcon, RefreshIcon, SmartPhone01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import Link from 'next/link';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useRef, type ReactNode } from 'react';

import { ArrowLeft01Icon } from '@/components/icons/arrow-left-01';
import { ArrowRight01Icon } from '@/components/icons/arrow-right-01';
import { ArrowUpRight01Icon } from '@/components/icons/arrow-up-right-01';
import { SectionHeading } from '@/components/prose/SectionHeading';
import { Table } from '@/components/prose/Table';
import { TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table';
import { edgeRamp, useEdgeFade } from '@/hooks/use-edge-fade';
import type { AnimatedIconHandle } from '@/hooks/use-icon-animation';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useStage } from '@/hooks/use-stage';
import { useToday } from '@/hooks/use-today';
import { catalogue } from '@/lib/experiments/catalogue';
import { isNew, neighbours } from '@/lib/experiments/order';
import { defaultOf, labelOf, typeOf } from '@/lib/panel/controls';
import type { Entry } from '@/lib/experiments/types';
import { EASE, MORPH } from '@/lib/motion';
import { site, sourceOf } from '@/lib/site';

import { NewBadge } from './NewBadge';
import { ScrambledText } from './ScrambledText';

const FOCUS = 'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';
const LINK = 'underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-200 ease-out';
const SCRAMBLE_DELAY = 0.35;

const dateOf = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const SWAP: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.05 } },
  gone: { opacity: 0, y: -8, filter: 'blur(6px)', transition: { duration: 0.2, ease: 'easeIn' } },
};
const CONTENT = 'flex min-h-full flex-col gap-16 px-12 pt-52 pb-10';
const RETINT_MS = 600;
const RETINT_PATIENCE = 3000;

const ITEM: Variants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(8px)' },
  shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.45, ease: EASE } },
};

function Section({ label, aside, children }: { label: string; aside?: string; children: ReactNode }) {
  return (
    <motion.section variants={ITEM} className="flex flex-col gap-6">
      <div className="flex items-baseline justify-between gap-4">
        <SectionHeading>{label}</SectionHeading>
        {aside && <span className="text-sm text-subtle-foreground">{aside}</span>}
      </div>
      {children}
    </motion.section>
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

function OutLink({ href, children }: { href: string; children: ReactNode }) {
  const arrow = useRef<AnimatedIconHandle>(null);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      onPointerEnter={() => arrow.current?.startAnimation()}
      className={`${FOCUS} group inline-flex items-center gap-1.5 text-base text-muted-foreground transition-colors duration-200 hover:text-foreground`}
    >
      <span className={`${LINK} group-hover:decoration-current`}>{children}</span>
      <ArrowUpRight01Icon ref={arrow} size={16} className="text-subtle-foreground" />
    </a>
  );
}

function Neighbour({ entry, direction }: { entry: Entry; direction: 'previous' | 'next' }) {
  const arrow = useRef<AnimatedIconHandle>(null);
  const still = usePrefersReducedMotion();
  const next = direction === 'next';
  return (
    <Link
      href={`/${entry.slug}`}
      scroll={false}
      aria-label={`${next ? 'Next' : 'Previous'}: ${entry.meta.title}`}
      onPointerEnter={() => arrow.current?.startAnimation()}
      className={`${FOCUS} flex items-center gap-1 font-mono text-sm tracking-wider text-muted-foreground uppercase transition-colors duration-200 hover:text-foreground ${next ? 'col-start-2 justify-self-end' : 'justify-self-start'}`}
    >
      {!next && <ArrowLeft01Icon ref={arrow} size={16} />}
      <span className={`relative flex ${next ? 'justify-end' : ''}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={entry.slug}
            initial={still ? false : MORPH.away}
            animate={MORPH.here}
            exit={still ? undefined : MORPH.away}
            transition={MORPH.transition}
            className="whitespace-nowrap"
          >
            {entry.meta.title}
          </motion.span>
        </AnimatePresence>
      </span>
      {next && <ArrowRight01Icon ref={arrow} size={16} />}
    </Link>
  );
}

function Body({ entry }: { entry: Entry }) {
  const engine = useStage((state) => state.engine);
  const controls = useStage((state) => (state.drawn === entry.slug ? state.store?.params.controls : undefined));
  const today = useToday();
  const { meta } = entry;
  const links = [
    meta.links?.post && { label: 'Read the article', href: `${site.blog}/posts/${meta.links.post}` },
    meta.links?.project && { label: 'See the project', href: `${site.portfolio}/#${meta.links.project}` },
    { label: 'View the source', href: sourceOf(entry.slug) },
  ].filter((link) => !!link);

  return (
    <>
      <motion.header variants={ITEM} className="flex flex-col gap-5">
        <h1 className="font-serif text-5xl leading-tight tracking-tight text-balance text-foreground">{meta.title}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <time dateTime={meta.date} className="font-mono text-sm text-subtle-foreground uppercase">
            <ScrambledText delay={SCRAMBLE_DELAY}>{`${dateOf(meta.date)} · ${meta.collection}`}</ScrambledText>
          </time>
          {today && isNew(meta.date, today) && <NewBadge />}
        </div>
        <p className="text-lg leading-relaxed text-muted-foreground">{meta.description}</p>
      </motion.header>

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

      {controls?.size ? (
        <Section label="Controls" aside={`${controls.size} ${controls.size === 1 ? 'control' : 'controls'}`}>
          <Table>
            <TableBody>
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-normal text-subtle-foreground">Control</TableHead>
                <TableHead className="font-normal text-subtle-foreground">Default</TableHead>
                <TableHead className="font-normal text-subtle-foreground">Description</TableHead>
              </TableRow>
              {[...controls].map(([key, control]) => {
                const fallback = defaultOf(control);
                return (
                  <TableRow key={key}>
                    <TableCell className="align-middle">
                      <span className="block font-mono text-sm text-primary">{labelOf(key, control)}</span>
                      <span className="block font-mono text-xs whitespace-nowrap text-subtle-foreground">{typeOf(control)}</span>
                    </TableCell>
                    <TableCell className="align-middle">
                      {fallback && (
                        <code className="rounded-md border bg-foreground/5 px-1.5 py-0.5 font-mono text-xs whitespace-nowrap text-foreground">
                          {fallback}
                        </code>
                      )}
                    </TableCell>
                    <TableCell className="align-middle">{control.description}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Section>
      ) : null}

      {meta.credits?.length ? (
        <Section label="Credits">
          <ul className="flex flex-col gap-2">
            {meta.credits.map((credit) => (
              <li key={credit.href}>
                <a
                  href={credit.href}
                  target="_blank"
                  rel="noopener"
                  className={`${FOCUS} ${LINK} text-base text-muted-foreground hover:text-foreground hover:decoration-current`}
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
              <OutLink href={href}>{label}</OutLink>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

export function Info({ entry }: { entry: Entry }) {
  const { watch, blur } = useEdgeFade();
  const still = usePrefersReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const { resolvedTheme } = useTheme();
  const shownSlug = useRef(entry.slug);
  const watchScroller = useCallback(
    (node: HTMLDivElement | null) => {
      scroller.current = node;
      return watch(node);
    },
    [watch],
  );

  useEffect(() => {
    const node = panel.current;
    if (!node || shownSlug.current === entry.slug) return;
    shownSlug.current = entry.slug;
    node.dataset.retint = '';
    const done = setTimeout(() => delete node.dataset.retint, RETINT_PATIENCE);
    return () => clearTimeout(done);
  }, [entry.slug]);

  useEffect(() => {
    const node = panel.current;
    if (!node || !('retint' in node.dataset)) return;
    const done = setTimeout(() => delete node.dataset.retint, RETINT_MS);
    return () => clearTimeout(done);
  }, [resolvedTheme]);

  const { newer, older } = neighbours(catalogue, entry.slug);

  return (
    <article ref={panel} className="flex h-full w-(--info-width) shrink-0 flex-col border-r bg-background">
      <div className="relative min-h-0 flex-1">
        <div ref={watchScroller} className="h-full overflow-y-auto [scrollbar-width:none]">
          <AnimatePresence mode="wait" initial={false} onExitComplete={() => scroller.current?.scrollTo({ top: 0 })}>
            <motion.div
              key={entry.slug}
              variants={SWAP}
              initial={still ? false : 'hidden'}
              animate="shown"
              exit={still ? undefined : 'gone'}
              className={CONTENT}
            >
              <Body entry={entry} />
            </motion.div>
          </AnimatePresence>
        </div>
        <div
          ref={blur(0)}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-20 opacity-0"
          style={{
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            maskImage: edgeRamp('top'),
            WebkitMaskImage: edgeRamp('top'),
          }}
        />
      </div>
      {(newer || older) && (
        <nav aria-label="More experiments" className="mx-12 grid grid-cols-2 pt-2 pb-6">
          {newer && <Neighbour entry={newer} direction="previous" />}
          {older && <Neighbour entry={older} direction="next" />}
        </nav>
      )}
    </article>
  );
}
