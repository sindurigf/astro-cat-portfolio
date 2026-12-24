import { expect, test } from './test';
import { NODE } from './tags';
import {
  isTooSlow,
  LCP_LIMIT_MS,
  lcpOf,
  median,
} from '../scripts/check-speed.mjs';

const FAST = LCP_LIMIT_MS - 1;
const SLOW = LCP_LIMIT_MS + 1;

test.describe('check:live:speed', NODE, () => {
  test('takes the middle load, whatever order they ran in', () => {
    expect(median([900, 10_000, 1000, 800, 1100])).toBe(1000);
  });

  test('passes when two of five loads are slow', () => {
    expect(isTooSlow([SLOW, FAST, SLOW, FAST, FAST])).toBe(false);
  });

  test('fails when three of five loads are slow', () => {
    expect(isTooSlow([SLOW, FAST, SLOW, FAST, SLOW])).toBe(true);
  });

  test('passes a median exactly on the limit', () => {
    expect(isTooSlow([LCP_LIMIT_MS])).toBe(false);
  });

  test('reads LCP from a report', () => {
    const audits = { 'largest-contentful-paint': { numericValue: FAST } };
    expect(lcpOf({ audits })).toBe(FAST);
  });

  test('throws on a page that did not load, never counting it as fast', () => {
    const runtimeError = { message: 'status code 503' };
    expect(() => lcpOf({ runtimeError, audits: {} })).toThrow('503');
  });

  test('throws on a report with no LCP', () => {
    expect(() => lcpOf({ audits: {} })).toThrow('no Largest Contentful Paint');
  });
});
