import { parseExpression } from './parser.js';

export type ValidationResult = {
  valid: boolean;        // expression is parseable and has exactly 4 fours
  value: number | null;
  solves: boolean;       // value === target
  error: string | null;
  fourCount: number;
};

export function validateExpression(
  expression: string,
  target: number
): ValidationResult {
  const { value, fourCount, error } = parseExpression(expression);

  if (error) {
    return { valid: false, value: null, solves: false, error, fourCount };
  }

  if (fourCount !== 4) {
    return {
      valid: false,
      value,
      solves: false,
      error: `Uses ${fourCount} fours — must use exactly 4`,
      fourCount,
    };
  }

  const solves = value !== null && Math.abs(value - target) < 1e-9;

  return {
    valid: true,
    value,
    solves,
    error: null,
    fourCount,
  };
}

/**
 * Counts operators in a raw expression string.
 * Used for leaderboard scoring (fewer operators = more elegant).
 */
export function countOperators(expression: string): number {
  return (expression.match(/[+\-×÷^√!]/g) ?? []).length;
}
