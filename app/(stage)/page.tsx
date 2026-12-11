import { site } from '@/lib/site';

export default function Home() {
  return <h1 className="sr-only">{site.name}</h1>;
}
