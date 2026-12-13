import { spawn, type ChildProcess } from 'node:child_process';

export function finished(child: ChildProcess) {
  let output = '';
  let errors = '';
  child.stdout?.on('data', (chunk) => (output += chunk));
  child.stderr?.on('data', (chunk) => (errors += chunk));
  return new Promise<string>((resolve, reject) => {
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0 ? resolve(output) : reject(new Error(`${child.spawnfile} failed: ${(errors || output).trim()}`)),
    );
  });
}

export const run = (cwd: string, command: string, ...args: string[]) => finished(spawn(command, args, { cwd }));
