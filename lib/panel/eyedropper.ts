interface EyeDropper {
  open(): Promise<{ sRGBHex: string }>;
}

declare global {
  interface Window {
    EyeDropper?: new () => EyeDropper;
  }
}

export const canPickFromScreen = () => typeof window !== 'undefined' && !!window.EyeDropper;

export function pickFromScreen() {
  const Dropper = window.EyeDropper;
  if (!Dropper) return Promise.resolve(undefined);
  return new Dropper().open().then(
    ({ sRGBHex }) => sRGBHex,
    () => undefined,
  );
}
