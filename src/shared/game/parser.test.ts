import { describe, expect, it } from 'vitest';
import { parseExpression } from './parser.js';

describe('parseExpression', () => {
  it('evaluates simple addition', () => {
    const r = parseExpression('4+4+4+4');
    expect(r.error).toBeNull();
    expect(r.value).toBe(16);
    expect(r.fourCount).toBe(4);
  });

  it('respects operator precedence', () => {
    const r = parseExpression('4+4×4-4');
    expect(r.value).toBe(16);
  });

  it('handles parentheses', () => {
    const r = parseExpression('(4+4)×(4-4)');
    expect(r.value).toBe(0);
  });

  it('evaluates exponentiation', () => {
    const r = parseExpression('4^4');
    expect(r.value).toBe(256);
  });

  it('counts concatenated 4s correctly', () => {
    expect(parseExpression('44').fourCount).toBe(2);
    expect(parseExpression('444').fourCount).toBe(3);
    expect(parseExpression('444+4').fourCount).toBe(4);
  });

  it('parses decimals', () => {
    const dotFirst = parseExpression('.4');
    expect(dotFirst.value).toBe(0.4);
    expect(dotFirst.fourCount).toBe(1);

    const fourDotFour = parseExpression('4.4');
    expect(fourDotFour.value).toBe(4.4);
    expect(fourDotFour.fourCount).toBe(2);
  });

  it('evaluates square root of a single 4', () => {
    const r = parseExpression('√4+4+4+4');
    expect(r.value).toBe(2 + 4 + 4 + 4);
    expect(r.fourCount).toBe(4);
  });

  it('evaluates square root of a parenthesized group', () => {
    const r = parseExpression('√(4+4+4+4)');
    expect(r.value).toBe(4);
    expect(r.fourCount).toBe(4);
  });

  it('supports leading unary minus', () => {
    const r = parseExpression('-4+4+4+4');
    expect(r.value).toBe(8);
    expect(r.fourCount).toBe(4);
  });

  it('supports unary minus after an operator', () => {
    const r = parseExpression('4--4+4+4');
    expect(r.value).toBe(4 - -4 + 4 + 4);
  });

  it('errors on division by zero', () => {
    const r = parseExpression('4÷(4-4)+4');
    expect(r.value).toBeNull();
    expect(r.error).toMatch(/division by zero/i);
  });

  it('errors on square root of a negative number', () => {
    const r = parseExpression('√(4-44)');
    expect(r.value).toBeNull();
    expect(r.error).toMatch(/negative/i);
  });

  it('errors on an empty expression', () => {
    const r = parseExpression('');
    expect(r.value).toBeNull();
    expect(r.error).toMatch(/empty/i);
  });

  it('errors on a malformed expression', () => {
    const r = parseExpression('4+×4');
    expect(r.value).toBeNull();
    expect(r.error).not.toBeNull();
  });

  it('errors on unbalanced parentheses', () => {
    const r = parseExpression('(4+4');
    expect(r.value).toBeNull();
    expect(r.error).toMatch(/parenthesis/i);
  });

  it('evaluates factorial', () => {
    const r = parseExpression('4!');
    expect(r.value).toBe(24);
    expect(r.fourCount).toBe(1);
  });

  it('evaluates factorial of zero', () => {
    const r = parseExpression('(4-4)!');
    expect(r.value).toBe(1);
  });

  it('binds factorial tighter than exponentiation', () => {
    // (4!)^(√4), i.e. 24^2, not some other grouping
    const r = parseExpression('4!^√4');
    expect(r.value).toBe(576);
  });

  it('binds factorial tighter than unary minus and sqrt', () => {
    expect(parseExpression('-4!').value).toBe(-24);
    expect(parseExpression('√4!').value).toBeCloseTo(Math.sqrt(24));
  });

  it('errors on factorial of a negative number', () => {
    const r = parseExpression('(4-44)!');
    expect(r.value).toBeNull();
    expect(r.error).toMatch(/non-negative integer/i);
  });

  it('errors on factorial of a non-integer', () => {
    const r = parseExpression('.4!');
    expect(r.value).toBeNull();
    expect(r.error).toMatch(/non-negative integer/i);
  });

  it('treats an overflowing factorial as a non-finite result', () => {
    const r = parseExpression('444!');
    expect(r.value).toBeNull();
    expect(r.error).toMatch(/not finite/i);
  });
});
