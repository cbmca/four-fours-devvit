// Operator definitions and precedence
// Precedence: higher number = binds tighter

export type Operator = '+' | '-' | '×' | '÷' | '^';

export const OPERATORS: Record<Operator, { precedence: number; label: string }> = {
  '+': { precedence: 1, label: '+' },
  '-': { precedence: 1, label: '−' },
  '×': { precedence: 2, label: '×' },
  '÷': { precedence: 2, label: '÷' },
  '^': { precedence: 3, label: '^' },
};

// √ is a unary prefix operator, ! is a postfix operator — both handled
// separately in the parser rather than through the binary OPERATORS table.
// √ applies to the immediately following number or parenthesized group;
// ! applies to the immediately preceding one.

export const NUMPAD_TOKENS = [
  // Row 1 — fours
  { token: '4', label: '4', type: 'digit' },
  { token: '44', label: '44', type: 'digit' },
  { token: '444', label: '444', type: 'digit' },
  { token: '.4', label: '.4', type: 'digit' },
  // Row 2 — arithmetic
  { token: '+', label: '+', type: 'operator' },
  { token: '-', label: '−', type: 'operator' },
  { token: '×', label: '×', type: 'operator' },
  { token: '÷', label: '÷', type: 'operator' },
  // Row 3 — advanced
  { token: '^', label: '^', type: 'operator' },
  { token: '√', label: '√', type: 'unary' },
  { token: '!', label: '!', type: 'postfix' },
  { token: '(', label: '(', type: 'paren' },
  // Row 4 — paren + control
  { token: ')', label: ')', type: 'paren' },
  { token: 'CLEAR', label: 'Clear', type: 'control' },
  { token: 'BACK', label: '⌫', type: 'control' },
  // Row 5 — submit
  { token: 'CHECK', label: 'Check', type: 'submit' },
] as const;

export type TokenType = (typeof NUMPAD_TOKENS)[number]['type'];
