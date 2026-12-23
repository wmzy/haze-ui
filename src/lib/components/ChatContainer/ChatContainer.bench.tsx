import { render } from '@testing-library/react';
import { describe, it } from 'vitest';

import ChatContainer from './ChatContainer';

const MESSAGES = Array.from({ length: 200 }, (_, index) => (
  <div key={index}>message-{index}</div>
));

describe('ChatContainer benchmarks', () => {
  it('rerenders 200 messages with a streaming tail update', async ({ bench }) => {
    await bench('200 messages + streaming rerender', () => {
      const view = render(
        <ChatContainer>
          {MESSAGES}
          <div>tail-0</div>
        </ChatContainer>
      );
      for (let tick = 1; tick <= 20; tick += 1) {
        view.rerender(
          <ChatContainer>
            {MESSAGES}
            <div>tail-{tick}</div>
          </ChatContainer>
        );
      }
      view.unmount();
    }).run({ time: 1500, iterations: 5, warmupTime: 300, warmupIterations: 1 });
  });
});
