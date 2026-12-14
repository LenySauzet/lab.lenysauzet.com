import { defineComponent, type ComponentProps } from '@lab/react';

import { OneTimeCode } from './one-time-code';
import type { params } from './params';

type Schema = (typeof params)['schema'];

const CODE = '424242';

const check = (code: string, delay: number) => new Promise<boolean>((resolve) => setTimeout(() => resolve(code === CODE), delay));

function Experiment({ values }: ComponentProps<Schema>) {
  return (
    <div className="grid size-full place-items-center p-6">
      <div className="flex flex-col items-center gap-6">
        <OneTimeCode key={values.wait} color={values.color} wait={values.wait} onVerify={(code) => check(code, values.delay)} />
        <p className="text-xs text-muted-foreground">
          The right code is <span className="font-mono text-foreground">{CODE}</span>
        </p>
      </div>
    </div>
  );
}

export default defineComponent<Schema>(Experiment);
