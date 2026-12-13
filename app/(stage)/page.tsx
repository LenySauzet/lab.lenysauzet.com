import { catalogue } from '@/lib/experiments/catalogue';
import { labData, serialize } from '@/lib/seo/structured-data';
import { site } from '@/lib/site';

export default function Home() {
  const data = labData(catalogue.filter((entry) => !entry.meta.draft));
  return (
    <>
      <h1 className="sr-only">{site.name}</h1>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(data) }} />
    </>
  );
}
