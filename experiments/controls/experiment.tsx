import { defineComponent, type ComponentProps } from '@lab/react';
import { motion } from 'motion/react';
import { useRef, useState, type CSSProperties } from 'react';

import type { params } from './params';

type Schema = (typeof params)['schema'];

function Controls({ values }: ComponentProps<Schema>) {
  const [on, setOn] = useState(false);
  const [text, setText] = useState('');
  const track = useRef<HTMLDivElement>(null);
  const style = { '--accent': values.accent, '--radius': `${values.radius}px` } as CSSProperties;

  return (
    <div className="grid size-full place-items-center p-6">
      <div
        style={style}
        className="flex w-full max-w-72 flex-col gap-5 rounded-[var(--radius)] border border-foreground/10 bg-foreground/[0.03] p-5 text-sm text-foreground"
      >
        <div className="flex items-center justify-between">
          <span id="notify">Notifications</span>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-labelledby="notify"
            data-demo="switch"
            onClick={() => setOn(!on)}
            className="group relative h-6 w-10 shrink-0 rounded-full bg-foreground/15 transition-colors duration-300 ease-out outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/50 aria-checked:bg-[var(--accent)]"
          >
            <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-300 ease-out group-aria-checked:translate-x-4" />
          </button>
        </div>
        <div ref={track} className="h-12 rounded-[calc(var(--radius)*0.7)] bg-foreground/[0.05] p-1">
          <motion.div
            data-demo="chip"
            drag
            dragConstraints={track}
            dragElastic={0.25}
            dragTransition={{ bounceStiffness: values.stiffness, bounceDamping: values.damping }}
            whileTap={{ scale: 0.92 }}
            className="size-10 cursor-grab rounded-[calc(var(--radius)*0.55)] bg-[var(--accent)] active:cursor-grabbing"
          />
        </div>
        <input
          data-demo="field"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Say something"
          aria-label="Message"
          className="h-10 rounded-[calc(var(--radius)*0.6)] border border-foreground/10 bg-transparent px-3 outline-none placeholder:text-foreground/40 focus-visible:border-[var(--accent)]"
        />
      </div>
    </div>
  );
}

export default defineComponent<Schema>(Controls);
