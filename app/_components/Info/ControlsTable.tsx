import type { Control } from '@lab/kit';

import { Table } from '@/components/prose/Table';
import { TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table';
import { defaultOf, labelOf, typeOf } from '@/lib/panel/controls';

export function ControlsTable({ controls }: { controls: ReadonlyMap<string, Control> }) {
  const rows = [...controls].map(([key, control]) => ({
    key,
    name: labelOf(key, control),
    type: typeOf(control),
    fallback: defaultOf(control),
    description: control.description,
  }));

  return (
    <div className="@container">
      <div className="hidden @md:block">
        <Table>
          <TableBody>
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-normal text-subtle-foreground">Control</TableHead>
              <TableHead className="font-normal text-subtle-foreground">Default</TableHead>
              <TableHead className="font-normal text-subtle-foreground">Description</TableHead>
            </TableRow>
            {rows.map((row) => (
              <TableRow key={row.key}>
                <TableCell className="align-middle">
                  <span className="block font-medium text-foreground">{row.name}</span>
                  <span className="block font-mono text-xs whitespace-nowrap text-subtle-foreground">{row.type}</span>
                </TableCell>
                <TableCell className="align-middle">
                  {row.fallback && <code className="inline-code whitespace-nowrap">{row.fallback}</code>}
                </TableCell>
                <TableCell className="align-middle">{row.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card @md:hidden">
        {rows.map((row) => (
          <li key={row.key} className="flex flex-col gap-3 p-4 text-muted-foreground">
            <span className="flex items-baseline gap-2">
              <span className="font-medium text-foreground">{row.name}</span>
              <span className="font-mono text-xs text-subtle-foreground">{row.type}</span>
            </span>
            {row.description && <span className="text-foreground">{row.description}</span>}
            {row.fallback && (
              <span className="flex items-baseline gap-2 text-sm">
                Default <code className="inline-code">{row.fallback}</code>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
