import { Devvit } from '@devvit/public-api';

/**
 * Static Blocks preview shown in the Reddit feed before the webview loads.
 * Built with createElement (not JSX) to avoid a separate jsxFactory build
 * config for a single file — see src/client for the JSX-based React side.
 */
export function buildPreview(target: number): JSX.Element {
  return Devvit.createElement('vstack', {
    height: 'fill',
    width: 'fill',
    alignment: 'center middle',
    gap: 'medium',
    backgroundColor: '#0F1117',
    padding: 'large',
    children: [
      Devvit.createElement('text', {
        size: 'small',
        weight: 'bold',
        color: '#6B7280',
        children: 'DAILY MATH PUZZLE',
      }),
      Devvit.createElement('hstack', {
        alignment: 'center middle',
        children: [
          Devvit.createElement('text', {
            size: 'xxlarge',
            weight: 'bold',
            color: '#FFFFFF',
            children: 'Four ',
          }),
          Devvit.createElement('text', {
            size: 'xxlarge',
            weight: 'bold',
            color: '#F5A623',
            children: 'Fours',
          }),
        ],
      }),
      Devvit.createElement('text', {
        size: 'medium',
        color: '#9CA3AF',
        children: "Build today's target using exactly four 4s",
      }),
      Devvit.createElement('spacer', { size: 'medium' }),
      Devvit.createElement('hstack', {
        gap: 'medium',
        alignment: 'center middle',
        children: [
          Devvit.createElement('vstack', {
            backgroundColor: '#1E2130',
            borderColor: '#2A2F45',
            border: 'thin',
            cornerRadius: 'large',
            padding: 'medium',
            alignment: 'center middle',
            children: [
              Devvit.createElement('text', {
                size: 'small',
                weight: 'bold',
                color: '#6B7280',
                children: 'TARGET',
              }),
              Devvit.createElement('text', {
                size: 'xxlarge',
                weight: 'bold',
                color: '#F5A623',
                children: String(target),
              }),
            ],
          }),
          Devvit.createElement('button', {
            appearance: 'primary',
            children: 'Tap to Play',
          }),
        ],
      }),
    ],
  });
}
