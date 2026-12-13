import { describe, expect, it } from 'vitest';

import { described } from '@/lib/experiments/fixture';
import { experimentData, labData, PERSON_ID, serialize } from './structured-data';

describe('structured data', () => {
  it('credits the person the portfolio describes, so the three sites read as one author', () => {
    expect(PERSON_ID).toBe('https://lenysauzet.com/#person');
    expect(labData([]).author['@id']).toBe(PERSON_ID);
    expect(experimentData(described('orb')).author['@id']).toBe(PERSON_ID);
  });

  it('ties each experiment to the lab, and the lab to each experiment, by the same id', () => {
    const experiment = experimentData(described('orb'));
    const lab = labData([described('orb')]);
    expect(experiment.isPartOf['@id']).toBe(lab['@id']);
    expect(lab.hasPart[0]['@id']).toBe(experiment['@id']);
  });

  it('dates a change when there is one, and the first release otherwise', () => {
    expect(experimentData(described('orb')).dateModified).toBe('2026-10-14');
    expect(experimentData(described('orb', { updated: '2026-11-02' })).dateModified).toBe('2026-11-02');
  });

  it('cannot close the script it is written into', () => {
    expect(serialize({ name: '</script><script>alert(1)</script>' })).not.toContain('</script>');
  });
});
