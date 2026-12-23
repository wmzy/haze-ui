import { render } from '@testing-library/react';
import { describe, it } from 'vitest';

import StreamingText from './StreamingText';

const TOKENS = Array.from({ length: 400 }, (_, index) => `token-${index} `);

describe('StreamingText benchmarks', () => {
  it('appends 400 incremental live tokens', async ({ bench }) => {
    await bench('400 live-immediate token updates', () => {
      const view = render(
        <StreamingText
          mode='live'
          speed={0}
          streaming
          text=''
          showCursor={false}
        />
      );
      let text = '';
      for (const token of TOKENS) {
        text += token;
        view.rerender(
          <StreamingText
            mode='live'
            speed={0}
            streaming
            text={text}
            showCursor={false}
          />
        );
      }
      view.unmount();
    }).run({ time: 2000, iterations: 5, warmupTime: 400, warmupIterations: 1 });
  });
});
