import {
  Copy01Icon,
  Delete02Icon,
  Image01Icon,
  Link01Icon,
  Mail01Icon,
  MoreHorizontalIcon,
  Note01Icon,
  PaintBoardIcon,
  PencilEdit02Icon,
  PinIcon,
  Share08Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { cn } from 'cn';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ComponentProps } from 'react';

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '#components/ui/dropdown-menu';

type Placement = Pick<ComponentProps<typeof DropdownMenuContent>, 'side' | 'align' | 'sideOffset' | 'container'>;

interface File {
  id: number;
  name: string;
  kind: string;
  icon: IconSvgElement;
  pinned: boolean;
}

const START: File[] = [
  { id: 1, name: 'Moodboard', kind: 'Board', icon: Image01Icon, pinned: false },
  { id: 2, name: 'Launch notes', kind: 'Document', icon: Note01Icon, pinned: false },
  { id: 3, name: 'Palette', kind: 'Swatches', icon: PaintBoardIcon, pinned: false },
];

const ordered = (files: File[]) => files.toSorted((a, b) => Number(b.pinned) - Number(a.pinned));

export interface FilesProps extends Placement {
  className?: string;
}

export function Files({ className, ...placement }: FilesProps) {
  const [files, setFiles] = useState(START);
  const next = useRef(START.length + 1);

  const update = (id: number, change: Partial<File>) =>
    setFiles((all) => all.map((file) => (file.id === id ? { ...file, ...change } : file)));
  const duplicate = (file: File) =>
    setFiles((all) =>
      all.toSpliced(all.indexOf(file) + 1, 0, { ...file, id: next.current++, name: `${file.name} copy`, pinned: false }),
    );
  const remove = (id: number) => setFiles((all) => all.filter((file) => file.id !== id));

  return (
    <div className={cn('flex w-full max-w-80 flex-col gap-1', className)}>
      <AnimatePresence initial={false} mode="popLayout">
        {ordered(files).map((file) => (
          <motion.div
            key={file.id}
            layout
            initial={{ opacity: 0, scale: 0.96, filter: 'blur(4px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.96, filter: 'blur(4px)' }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
          >
            <Row
              file={file}
              placement={placement}
              onChange={(change) => update(file.id, change)}
              onDuplicate={() => duplicate(file)}
              onDelete={() => remove(file.id)}
            />
          </motion.div>
        ))}
        {files.length === 0 && (
          <motion.button
            key="restore"
            type="button"
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(4px)' }}
            onClick={() => setFiles(START)}
            className="h-14 rounded-xl text-sm text-muted-foreground outline-none transition-[color,scale] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          >
            Nothing left. Restore the files
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

interface RowProps {
  file: File;
  placement: Placement;
  onChange: (change: Partial<File>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function Row({ file, placement, onChange, onDuplicate, onDelete }: RowProps) {
  const [renaming, setRenaming] = useState(false);
  const [note, setNote] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const pointer = useRef(false);

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(undefined), 1600);
    return () => clearTimeout(timer);
  }, [note]);

  const rename = (name: string) => {
    setRenaming(false);
    if (name.trim()) onChange({ name: name.trim() });
  };

  return (
    <div className="group/row flex h-14 items-center gap-3 rounded-xl px-2 transition-colors hover:bg-foreground/[0.04] has-data-[state=open]:bg-foreground/[0.04]">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground/[0.06] text-muted-foreground">
        <HugeiconsIcon icon={file.icon} size={16} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        {renaming ? (
          <input
            ref={input}
            aria-label="File name"
            defaultValue={file.name}
            onFocus={(event) => event.currentTarget.select()}
            onBlur={(event) => rename(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') rename(event.currentTarget.value);
              if (event.key === 'Escape') setRenaming(false);
            }}
            className="-mx-1 h-5 rounded-sm bg-transparent px-1 text-sm text-foreground outline-none ring-1 ring-ring"
          />
        ) : (
          <span className="truncate text-sm text-foreground">{file.name}</span>
        )}
        <span className="relative h-4 text-xs text-muted-foreground">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={note ?? (file.pinned ? 'pinned' : 'kind')}
              initial={{ opacity: 0, y: 4, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -4, filter: 'blur(2px)' }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 flex items-center gap-1"
            >
              {note ?? (
                <>
                  {file.pinned && <HugeiconsIcon icon={PinIcon} size={11} />}
                  {file.pinned ? 'Pinned' : file.kind}
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${file.name}`}
          data-demo="trigger"
          onPointerDown={() => (pointer.current = true)}
          onKeyDown={() => (pointer.current = false)}
          className="group/trigger size-8 shrink-0 rounded-lg outline-none"
        >
          <span className="grid size-full place-items-center rounded-lg text-muted-foreground transition-[color,background-color,scale] group-hover/trigger:bg-foreground/[0.06] group-hover/trigger:text-foreground group-focus-visible/trigger:ring-2 group-focus-visible/trigger:ring-ring group-active/trigger:scale-90 group-data-[state=open]/trigger:bg-foreground/[0.08] group-data-[state=open]/trigger:text-foreground">
            <HugeiconsIcon icon={MoreHorizontalIcon} size={16} />
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          {...placement}
          className="w-48"
          onCloseAutoFocus={(event) => {
            if (input.current) input.current.focus();
            if (input.current || pointer.current) event.preventDefault();
          }}
        >
          <DropdownMenuItem data-demo="rename" onSelect={() => setRenaming(true)}>
            <HugeiconsIcon icon={PencilEdit02Icon} />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onDuplicate}>
            <HugeiconsIcon icon={Copy01Icon} />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <HugeiconsIcon icon={Share08Icon} />
              Share
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-40">
              <DropdownMenuItem onSelect={() => setNote('Link copied')}>
                <HugeiconsIcon icon={Link01Icon} />
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setNote('Sent by email')}>
                <HugeiconsIcon icon={Mail01Icon} />
                Email
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem checked={file.pinned} onCheckedChange={(pinned) => onChange({ pinned })}>
            <HugeiconsIcon icon={PinIcon} />
            Pin to top
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={onDelete}>
            <HugeiconsIcon icon={Delete02Icon} />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
