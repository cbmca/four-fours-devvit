type NumPadProps = {
  onToken: (token: string) => void;
};

type Key = {
  token: string;
  label: string;
  span?: 2;
  variant?: 'primary' | 'danger' | 'submit';
};

const KEYS: Key[][] = [
  [
    { token: '4', label: '4' },
    { token: '44', label: '44' },
    { token: '444', label: '444' },
    { token: '.4', label: '.4' },
  ],
  [
    { token: '+', label: '+' },
    { token: '-', label: '−' },
    { token: '×', label: '×' },
    { token: '÷', label: '÷' },
  ],
  [
    { token: '^', label: 'xʸ' },
    { token: '√', label: '√' },
    { token: '!', label: '!' },
    { token: '(', label: '(' },
  ],
  [
    { token: ')', label: ')' },
    { token: 'CLEAR', label: 'Clear', variant: 'danger' },
    { token: 'BACK', label: '⌫', span: 2 },
  ],
  [
    { token: 'CHECK', label: 'Check ✓', span: 2, variant: 'submit' },
  ],
];

const baseBtn =
  'flex items-center justify-center rounded-xl font-mono text-lg font-medium transition-colors active:scale-95 touch-manipulation cursor-pointer';

const variantClass: Record<string, string> = {
  default: 'bg-[#1E2130] hover:bg-[#2A2F45] text-white border border-[#2A2F45]',
  danger: 'bg-[#1E2130] hover:bg-[#2A2F45] text-red-400 border border-[#2A2F45]',
  primary: 'bg-[#1E2130] hover:bg-[#2A2F45] text-[#F5A623] border border-[#2A2F45]',
  submit: 'bg-[#F5A623] hover:bg-[#f0a020] text-[#0F1117] font-bold border-0',
};

export default function NumPad({ onToken }: NumPadProps) {
  return (
    <div className="w-full flex flex-col gap-2">
      {KEYS.map((row, rowIdx) => (
        <div key={rowIdx} className="grid grid-cols-4 gap-2">
          {row.map((key) => (
            <button
              key={key.token}
              onClick={() => onToken(key.token)}
              className={`
                ${baseBtn}
                ${variantClass[key.variant ?? 'default']}
                ${key.span === 2 ? 'col-span-2' : ''}
                h-[52px]
              `}
            >
              {key.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
