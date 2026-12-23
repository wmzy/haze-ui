import { PassThrough } from 'node:stream';

import { act, Activity, Suspense, type ReactElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToPipeableStream } from 'react-dom/server';

import Button from './components/Button/Button';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

function renderStreaming(element: ReactElement): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const sink = new PassThrough();
    let ended = false;
    let ready = false;
    let settled = false;
    const finish = () => {
      if (settled || !ended || !ready) return;
      settled = true;
      resolve(Buffer.concat(chunks).toString('utf8'));
    };
    sink.on('data', (chunk: Buffer) => chunks.push(chunk));
    sink.on('end', () => {
      ended = true;
      finish();
    });
    sink.on('error', reject);

    const errors: unknown[] = [];
    const { pipe } = renderToPipeableStream(element, {
      onShellReady() {
        pipe(sink);
      },
      onAllReady() {
        ready = true;
        if (errors.length > 0) {
          reject(new Error(String(errors[0])));
          return;
        }
        finish();
      },
      onError(error) {
        errors.push(error);
      },
    });
  });
}

describe('streaming SSR hydration', () => {
  it('streams Suspense and Activity markup without hydration mismatch', async () => {
    const tree = (
      <main>
        <Button>Primary</Button>
        <Activity mode='visible'>
          <span>visible activity</span>
        </Activity>
        <Activity mode='hidden'>
          <span>hidden activity</span>
        </Activity>
        <Suspense fallback={<span>Loading</span>}>
          <span>streamed badge</span>
        </Suspense>
      </main>
    );

    const html = await renderStreaming(tree);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(html).toContain('streamed badge');
    expect(html).toContain('visible activity');
    // Activity-hidden subtrees are omitted from server HTML and mounted
    // hidden on the client while preserving state.
    expect(html).not.toContain('hidden activity');

    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);

    const messages: string[] = [];
    const errorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation((...args: unknown[]) => {
        messages.push(`error: ${args.join(' ')}`);
      });
    const warnSpy = vi
      .spyOn(console, 'warn')
      .mockImplementation((...args: unknown[]) => {
        messages.push(`warn: ${args.join(' ')}`);
      });
    const recoverable: string[] = [];
    let root: ReturnType<typeof hydrateRoot> | undefined;

    try {
      await act(async () => {
        root = hydrateRoot(container, tree, {
          onRecoverableError(err, info) {
            recoverable.push(`${String(err)}${info.componentStack ?? ''}`);
          },
        });
        await Promise.resolve();
      });
      await act(async () => {
        await Promise.resolve();
      });

      expect(messages).toEqual([]);
      expect(recoverable).toEqual([]);
      expect(container.textContent).toContain('streamed badge');
      expect(container.textContent).toContain('visible activity');
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
      if (root) {
        await act(async () => {
          root!.unmount();
          await Promise.resolve();
        });
      }
      container.remove();
    }
  });
});
