'use client';

import { ArrowUpRight01Icon, CpuIcon, RefreshIcon, SmartPhone01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import Link from 'next/link';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type Variants } from 'motion/react';
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';

import { ArrowLeft01Icon, type ArrowLeft01IconHandle } from '@/components/icons/arrow-left-01';
import { ArrowRight01Icon, type ArrowRight01IconHandle } from '@/components/icons/arrow-right-01';
import { SectionHeading } from '@/components/prose/SectionHeading';
import { Table } from '@/components/prose/Table';
import { TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table';
import { edgeRamp, useEdgeFade } from '@/hooks/use-edge-fade';
import { useCurrent } from '@/hooks/use-current';
import { usePanelSwap } from '@/hooks/use-panel-swap';
import { catalogue } from '@/lib/experiments/catalogue';
import { isNew, neighbours } from '@/lib/experiments/order';
import type { Entry } from '@/lib/experiments/types';
import { site, sourceOf } from '@/lib/site';

import { NewBadge } from './NewBadge';
import { ScrambledText } from './ScrambledText';

const FOCUS = 'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';
const LINK = 'underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-200 ease-out';
const SCRAMBLE_DELAY = 0.35;
const BADGE_HOLD = 1;

const unsubscribed = () => () => {};
const todayOf = () => new Date().toISOString().slice(0, 10);

const dateOf = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const SWAP: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.05 } },
  gone: { opacity: 0, y: -8, filter: 'blur(6px)', transition: { duration: 0.2, ease: 'easeIn' } },
};
const WIPE = { duration: 0.7, ease: [0.45, 0, 0.2, 1] } as const;
const WIPE_SOFTNESS = 25;
const CONTENT = 'flex min-h-full flex-col gap-16 px-12 pt-40 pb-12';

const ITEM: Variants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(8px)' },
  shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.45, ease: [0.22, 0.61, 0.36, 1] } },
};

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <motion.section variants={ITEM} className="flex flex-col gap-6">
      <SectionHeading>{label}</SectionHeading>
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

function Neighbour({ entry, direction }: { entry: Entry; direction: 'previous' | 'next' }) {
  const arrow = useRef<ArrowLeft01IconHandle & ArrowRight01IconHandle>(null);
  const next = direction === 'next';
  return (
    <Link
      href={`/${entry.slug}`}
      scroll={false}
      onPointerEnter={() => arrow.current?.startAnimation()}
      className={`${FOCUS} group flex flex-col gap-2 ${next ? 'col-start-2 items-end text-right' : 'items-start'}`}
    >
      <span className="flex items-center gap-1 text-sm text-subtle-foreground transition-colors group-hover:text-foreground">
        {next ? 'Next' : <ArrowLeft01Icon ref={arrow} size={16} />}
        {next ? <ArrowRight01Icon ref={arrow} size={16} /> : 'Previous'}
      </span>
      <span className="font-mono text-sm tracking-wider text-foreground uppercase">{entry.meta.title}</span>
    </Link>
  );
}

function Body({ entry }: { entry: Entry }) {
  const engine = useCurrent((state) => state.engine);
  const today = useSyncExternalStore(unsubscribed, todayOf, () => undefined);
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
          {today && isNew(meta.date, today) && <NewBadge hold={BADGE_HOLD} />}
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
              <a
                href={href}
                target="_blank"
                rel="noopener"
                className={`${FOCUS} group inline-flex items-center gap-1.5 text-base text-muted-foreground transition-colors duration-200 hover:text-foreground`}
              >
                <span className={`${LINK} group-hover:decoration-current`}>{label}</span>
                <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4 text-subtle-foreground" />
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

function Leaving({ entry, from, onDone }: { entry: Entry; from: () => number; onDone: () => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const progress = useMotionValue(0);
  const mask = useTransform(progress, (done) => {
    const edge = done * (100 + WIPE_SOFTNESS);
    return `linear-gradient(to bottom, transparent ${edge - WIPE_SOFTNESS}%, black ${edge}%)`;
  });

  useLayoutEffect(() => {
    const node = frame.current;
    if (!node) return;
    const top = from();
    node.scrollTop = top;
    const rising = animate(top, 0, { ...WIPE, onUpdate: (top) => (node.scrollTop = top) });
    const wiping = animate(progress, 1, { ...WIPE, onComplete: onDone });
    return () => {
      rising.stop();
      wiping.stop();
    };
  }, [from, progress, onDone]);

  return (
    <motion.div
      ref={frame}
      aria-hidden
      inert
      className="pointer-events-none absolute inset-0 overflow-hidden bg-background"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      <motion.div initial={false} animate="shown" variants={SWAP} className={CONTENT}>
        <Body entry={entry} />
      </motion.div>
    </motion.div>
  );
}

export function Info({ entry }: { entry: Entry }) {
  const { watch, blur } = useEdgeFade();
  const still = useReducedMotion();
  const [swap] = usePanelSwap();
  const scroller = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const [shown, setShown] = useState(entry);
  const [leaving, setLeaving] = useState<{ entry: Entry; from: () => number }>();
  const wipes = swap === 'wipe' && !still;
  const left = useCallback(() => setLeaving(undefined), []);

  if (shown.slug !== entry.slug) {
    setShown(entry);
    if (wipes) setLeaving({ entry: shown, from: () => offset.current });
  }

  useLayoutEffect(() => {
    const node = scroller.current;
    if (!node) return;
    if (wipes) node.scrollTop = 0;
    else node.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  }, [entry.slug, wipes, still]);

  const { newer, older } = neighbours(catalogue, entry.slug);

  return (
    <article className="flex h-full w-(--info-width) shrink-0 flex-col border-r bg-background">
      <div className="relative min-h-0 flex-1">
        <div
          ref={(node) => {
            scroller.current = node;
            return watch(node);
          }}
          onScroll={(event) => (offset.current = event.currentTarget.scrollTop)}
          className="h-full overflow-y-auto [scrollbar-width:none]"
        >
          <AnimatePresence mode={wipes ? 'sync' : 'wait'} initial={false}>
            <motion.div
              key={entry.slug}
              variants={SWAP}
              initial={still ? false : 'hidden'}
              animate="shown"
              exit={wipes ? undefined : 'gone'}
              className={CONTENT}
            >
              <Body entry={entry} />
            </motion.div>
          </AnimatePresence>
        </div>
        {leaving && <Leaving key={leaving.entry.slug} entry={leaving.entry} from={leaving.from} onDone={left} />}
        {(['top', 'bottom'] as const).map((edge, index) => (
          <div
            key={edge}
            ref={blur(index as 0 | 1)}
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 h-20 opacity-0 ${edge === 'top' ? 'top-0' : 'bottom-0'}`}
            style={{
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              maskImage: edgeRamp(edge),
              WebkitMaskImage: edgeRamp(edge),
            }}
          />
        ))}
      </div>
      {(newer || older) && (
        <nav aria-label="More experiments" className="mx-12 grid grid-cols-2 py-6">
          {newer && <Neighbour entry={newer} direction="previous" />}
          {older && <Neighbour entry={older} direction="next" />}
        </nav>
      )}
    </article>
  );
}
