import { describe, expect, it } from 'vitest';
import { validateExpression, countOperators } from './validator.js';

describe('validateExpression', () => {
  it('marks a correct solve as valid and solving', () => {
    const r = validateExpression('4+4+4+4', 16);
    expect(r.valid).toBe(true);
    expect(r.solves).toBe(true);
    expect(r.fourCount).toBe(4);
    expect(r.error).toBeNull();
  });

  it('is valid but does not solve when the value is wrong', () => {
    const r = validateExpression('4+4+4+4', 17);
    expect(r.valid).toBe(true);
    expect(r.solves).toBe(false);
  });

  it('rejects fewer than four 4s', () => {
    const r = validateExpression('4+4+4', 12);
    expect(r.valid).toBe(false);
    expect(r.solves).toBe(false);
    expect(r.error).toMatch(/3 fours/);
  });

  it('rejects more than four 4s', () => {
    const r = validateExpression('4+4+4+4+4', 20);
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/5 fours/);
  });

  it('rejects a malformed expression', () => {
    const r = validateExpression('4+', 4);
    expect(r.valid).toBe(false);
    expect(r.solves).toBe(false);
    expect(r.error).not.toBeNull();
  });

  it('treats floating point results within tolerance as solving', () => {
    // 44 / 4 - 4 = 7 exactly, but exercise a division that could introduce
    // floating point noise: 4 / .4 / 4 * 4 = 10
    const r = validateExpression('4÷.4÷4×4', 10);
    expect(r.solves).toBe(true);
  });

  it('solves a target using factorial', () => {
    const r = validateExpression('4!+4+4-4', 28);
    expect(r.valid).toBe(true);
    expect(r.solves).toBe(true);
    expect(r.fourCount).toBe(4);
  });
});

describe('countOperators', () => {
  it('counts binary operators', () => {
    expect(countOperators('4+4-4×4÷4')).toBe(4);
  });

  it('counts unary operators (√ and leading -)', () => {
    expect(countOperators('√4+4')).toBe(2);
    expect(countOperators('-4+4')).toBe(2);
  });

  it('counts the postfix factorial operator', () => {
    expect(countOperators('4!+4')).toBe(2);
  });

  it('returns 0 for an expression with no operators', () => {
    expect(countOperators('444')).toBe(0);
  });
});
