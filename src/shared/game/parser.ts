/**
 * Four Fours expression parser.
 *
 * Supports: 4, 44, 444, .4, 4.4
 *           +  -  ×  ÷  ^  √  !  (  )
 *
 * Precedence (lowest → highest):
 *   1. + -
 *   2. × ÷
 *   3. ^ (right-associative)
 *   4. unary - , √ (prefix, applies to next atom)
 *   5. ! (postfix, binds to the immediately preceding atom — 4!^2 is (4!)^2)
 *   6. atoms: numbers, (expr)
 *
 * Returns { value, fourCount, error }
 * Does NOT enforce exactly-four-fours — that's the validator's job.
 */

export type ParseResult = {
  value: number | null;
  fourCount: number;
  error: string | null;
};

type Token =
  | { kind: 'number'; value: number; fourCount: number }
  | { kind: 'op'; op: string }
  | { kind: 'lparen' }
  | { kind: 'rparen' }
  | { kind: 'sqrt' }
  | { kind: 'factorial' }
  | { kind: 'eof' };

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error('Factorial requires a non-negative integer');
  }
  let result = 1;
  for (let i = 2; i <= n && isFinite(result); i++) {
    result *= i;
  }
  return result;
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = input.trim();

  while (i < s.length) {
    const ch = s[i];

    // Skip whitespace
    if (ch === ' ') { i++; continue; }

    // Numbers: 444, 44, 4, .4, 4.4
    if (ch === '4' || (ch === '.' && s[i + 1] === '4')) {
      let num = '';
      let fours = 0;
      // collect leading 4s
      while (i < s.length && s[i] === '4') { num += '4'; fours++; i++; }
      // optional decimal part
      if (i < s.length && s[i] === '.' && s[i + 1] === '4') {
        num += '.4';
        fours++; // the 4 after the decimal
        i += 2;
      }
      tokens.push({ kind: 'number', value: parseFloat(num), fourCount: fours });
      continue;
    }

    // Decimal-first: .4
    if (ch === '.' && s[i + 1] === '4') {
      tokens.push({ kind: 'number', value: 0.4, fourCount: 1 });
      i += 2;
      continue;
    }

    if (ch === '+') { tokens.push({ kind: 'op', op: '+' }); i++; continue; }
    if (ch === '-') { tokens.push({ kind: 'op', op: '-' }); i++; continue; }
    if (ch === '×') { tokens.push({ kind: 'op', op: '×' }); i++; continue; }
    if (ch === '÷') { tokens.push({ kind: 'op', op: '÷' }); i++; continue; }
    if (ch === '^') { tokens.push({ kind: 'op', op: '^' }); i++; continue; }
    if (ch === '√') { tokens.push({ kind: 'sqrt' }); i++; continue; }
    if (ch === '!') { tokens.push({ kind: 'factorial' }); i++; continue; }
    if (ch === '(') { tokens.push({ kind: 'lparen' }); i++; continue; }
    if (ch === ')') { tokens.push({ kind: 'rparen' }); i++; continue; }

    throw new Error(`Unexpected character: "${ch}"`);
  }

  tokens.push({ kind: 'eof' });
  return tokens;
}

class Parser {
  private tokens: Token[];
  private pos = 0;
  public fourCount = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  // expr = additive
  parse(): number {
    const val = this.additive();
    if (this.peek().kind !== 'eof') {
      throw new Error('Unexpected token after expression');
    }
    return val;
  }

  // additive = multiplicative (('+' | '-') multiplicative)*
  private additive(): number {
    let left = this.multiplicative();
    while (true) {
      const t = this.peek();
      if (t.kind === 'op' && (t.op === '+' || t.op === '-')) {
        this.consume();
        const right = this.multiplicative();
        left = t.op === '+' ? left + right : left - right;
      } else break;
    }
    return left;
  }

  // multiplicative = exponential (('×' | '÷') exponential)*
  private multiplicative(): number {
    let left = this.exponential();
    while (true) {
      const t = this.peek();
      if (t.kind === 'op' && (t.op === '×' || t.op === '÷')) {
        this.consume();
        const right = this.exponential();
        if (t.op === '÷') {
          if (right === 0) throw new Error('Division by zero');
          left = left / right;
        } else {
          left = left * right;
        }
      } else break;
    }
    return left;
  }

  // exponential = unary ('^' exponential)?   [right-associative]
  private exponential(): number {
    const base = this.unary();
    const t = this.peek();
    if (t.kind === 'op' && t.op === '^') {
      this.consume();
      const exp = this.exponential(); // right-associative
      return Math.pow(base, exp);
    }
    return base;
  }

  // unary = '-' unary | '√' unary | postfix
  private unary(): number {
    const t = this.peek();

    if (t.kind === 'op' && t.op === '-') {
      this.consume();
      return -this.unary();
    }

    if (t.kind === 'sqrt') {
      this.consume();
      const val = this.unary();
      if (val < 0) throw new Error('Square root of negative number');
      return Math.sqrt(val);
    }

    return this.postfix();
  }

  // postfix = atom ('!')*
  private postfix(): number {
    let val = this.atom();
    while (this.peek().kind === 'factorial') {
      this.consume();
      val = factorial(val);
    }
    return val;
  }

  // atom = number | '(' expr ')'
  private atom(): number {
    const t = this.peek();

    if (t.kind === 'number') {
      this.consume();
      this.fourCount += t.fourCount;
      return t.value;
    }

    if (t.kind === 'lparen') {
      this.consume();
      const val = this.additive();
      if (this.peek().kind !== 'rparen') {
        throw new Error('Missing closing parenthesis');
      }
      this.consume();
      return val;
    }

    if (t.kind === 'eof') throw new Error('Unexpected end of expression');
    throw new Error(`Unexpected token: ${JSON.stringify(t)}`);
  }
}

export function parseExpression(input: string): ParseResult {
  if (!input.trim()) {
    return { value: null, fourCount: 0, error: 'Expression is empty' };
  }

  try {
    const tokens = tokenize(input);
    const parser = new Parser(tokens);
    const value = parser.parse();

    if (!isFinite(value)) {
      return { value: null, fourCount: parser.fourCount, error: 'Result is not finite' };
    }

    return { value, fourCount: parser.fourCount, error: null };
  } catch (e) {
    return {
      value: null,
      fourCount: 0,
      error: e instanceof Error ? e.message : 'Parse error',
    };
  }
}
