import { expect, test } from './test';
import { NODE } from './tags';
import { auditFailures } from '../scripts/check-audit.mjs';

const GHSA = 'GHSA-aaaa-bbbb-cccc';
const ACCEPTED = new Map([[`${GHSA} leaf`, 'never loaded']]);

const report = (name = 'leaf', severity = 'low') => ({
  vulnerabilities: {
    parent: { via: [name] },
    [name]: {
      via: [
        {
          name,
          severity,
          title: 'Bad parsing',
          url: `https://github.com/advisories/${GHSA}`,
        },
      ],
    },
  },
});

test.describe('check:audit', NODE, () => {
  test('passes a report with no vulnerabilities', () => {
    expect(auditFailures({ vulnerabilities: {} }, new Map())).toEqual([]);
  });

  test('fails an advisory of any severity, naming package and advisory', () => {
    const failures = auditFailures(report(), new Map());
    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain(`${GHSA} leaf`);
  });

  test('passes an accepted advisory', () => {
    expect(auditFailures(report(), ACCEPTED)).toEqual([]);
  });

  test('fails an accepted advisory that reaches another package', () => {
    expect(auditFailures(report('other'), ACCEPTED).join('\n')).toContain(
      `${GHSA} other`,
    );
  });

  test('fails an exception npm no longer reports', () => {
    expect(auditFailures({ vulnerabilities: {} }, ACCEPTED)).toEqual([
      expect.stringContaining('remove it from AUDIT_EXCEPTIONS'),
    ]);
  });

  test('throws when npm returns an error instead of a report', () => {
    expect(() =>
      auditFailures({ message: 'registry unreachable' }, ACCEPTED),
    ).toThrow('registry unreachable');
  });

  test('throws when vulnerable packages come with no advisory', () => {
    expect(() =>
      auditFailures({ vulnerabilities: { parent: { via: ['leaf'] } } }),
    ).toThrow('no advisory');
  });
});
