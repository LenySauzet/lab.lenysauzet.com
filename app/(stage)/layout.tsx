import type { ReactNode } from 'react';

import { Shell } from '../_components/Shell';

export default function StageLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
