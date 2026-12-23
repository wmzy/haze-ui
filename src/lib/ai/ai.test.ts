import {
  applyAgUiEvent,
  applyCopilotKitEvent,
  fromAgUiEvent,
  fromAiSdkMessage,
  fromAiSdkMessages,
  fromCopilotKitMessage,
  fromCopilotKitMessages,
  toMessageView,
} from './adapters';

describe('fromAiSdkMessage', () => {
  it('maps text, reasoning, tool, citation and file parts', () => {
    const message = fromAiSdkMessage({
      id: 'm1',
      role: 'assistant',
      parts: [
        { type: 'reasoning', text: 'thinking' },
        { type: 'text', text: 'Hello' },
        {
          type: 'tool-weather',
          toolCallId: 'call-1',
          state: 'output-available',
          input: { city: 'Paris' },
          output: { temp: 21 },
        },
        { type: 'source-url', sourceId: 's1', url: 'https://example.com', title: 'Example' },
        { type: 'file', mediaType: 'image/png', filename: 'chart.png', url: 'https://example.com/chart.png' },
        { type: 'step-start' },
      ],
    });

    expect(message.id).toBe('m1');
    expect(message.role).toBe('assistant');
    expect(message.parts).toEqual([
      { type: 'reasoning', text: 'thinking' },
      { type: 'text', text: 'Hello' },
      {
        type: 'tool',
        id: 'call-1',
        name: 'weather',
        status: 'complete',
        input: { city: 'Paris' },
        output: { temp: 21 },
        error: undefined,
      },
      {
        type: 'citation',
        sourceId: 's1',
        url: 'https://example.com',
        title: 'Example',
      },
      {
        type: 'file',
        mediaType: 'image/png',
        filename: 'chart.png',
        url: 'https://example.com/chart.png',
        data: undefined,
      },
    ]);

    const view = toMessageView(message);
    expect(view.text).toBe('Hello');
    expect(view.reasoning).toEqual(['thinking']);
    expect(view.tools[0]).toMatchObject({ toolCallId: 'call-1', name: 'weather', status: 'complete' });
    expect(view.citations[0]?.url).toBe('https://example.com');
    expect(view.files).toHaveLength(1);
  });

  it('maps dynamic tool names, error state and approval status', () => {
    const message = fromAiSdkMessage({
      id: 'm2',
      role: 'assistant',
      parts: [
        {
          type: 'dynamic-tool',
          toolName: 'delete_file',
          toolCallId: 'call-2',
          state: 'output-error',
          errorText: 'permission denied',
          approval: { id: 'approval-1', approved: false, reason: 'unsafe' },
        },
      ],
    });
    expect(message.parts[0]).toMatchObject({
      type: 'tool',
      name: 'delete_file',
      status: 'error',
      error: 'permission denied',
    });
    expect(message.parts[1]).toMatchObject({
      type: 'approval',
      id: 'approval-1',
      status: 'denied',
      reason: 'unsafe',
    });
  });

  it('maps unknown roles to assistant and batches messages', () => {
    const messages = fromAiSdkMessages([
      { id: 'u1', role: 'user', parts: [{ type: 'text', text: 'hi' }] },
      { id: 'x1', role: 'custom', parts: [] },
    ]);
    expect(messages[0]?.role).toBe('user');
    expect(messages[1]?.role).toBe('assistant');
  });
});

describe('AG-UI event reducer', () => {
  it('streams text into one message without resetting prior text', () => {
    let messages = applyAgUiEvent([], {
      type: 'TEXT_MESSAGE_START',
      messageId: 'a1',
      role: 'assistant',
    });
    messages = fromAgUiEvent(messages, {
      type: 'TEXT_MESSAGE_CONTENT',
      messageId: 'a1',
      delta: 'Hel',
    });
    messages = applyAgUiEvent(messages, {
      type: 'TEXT_MESSAGE_CONTENT',
      messageId: 'a1',
      delta: 'lo',
    });
    messages = applyAgUiEvent(messages, { type: 'TEXT_MESSAGE_END', messageId: 'a1' });

    expect(messages).toHaveLength(1);
    expect(messages[0]?.status).toBe('sent');
    expect(toMessageView(messages[0]!).text).toBe('Hello');
  });

  it('tracks tool call args, end and result across messages', () => {
    let messages = applyAgUiEvent([], {
      type: 'TEXT_MESSAGE_START',
      messageId: 'a1',
      role: 'assistant',
    });
    messages = applyAgUiEvent(messages, {
      type: 'TOOL_CALL_START',
      parentMessageId: 'a1',
      toolCallId: 'call-1',
      toolCallName: 'search',
    });
    messages = applyAgUiEvent(messages, {
      type: 'TOOL_CALL_ARGS',
      toolCallId: 'call-1',
      delta: '{"q":"haze"}',
    });
    messages = applyAgUiEvent(messages, {
      type: 'TOOL_CALL_END',
      toolCallId: 'call-1',
    });
    let view = toMessageView(messages[0]!);
    expect(view.tools[0]).toMatchObject({
      name: 'search',
      status: 'pending',
      input: { q: 'haze' },
    });

    messages = applyAgUiEvent(messages, {
      type: 'TOOL_CALL_RESULT',
      toolCallId: 'call-1',
      result: ['one'],
    });
    view = toMessageView(messages[0]!);
    expect(view.tools[0]).toMatchObject({
      status: 'complete',
      output: ['one'],
    });
  });

  it('maps CopilotKit assistant tool calls, tool results and content arrays', () => {
    const assistant = fromCopilotKitMessage({
      id: 'cop-1',
      role: 'assistant',
      content: [
        { type: 'text', text: 'Checking weather' },
        { type: 'reasoning', text: 'need city' },
      ],
      toolCalls: [
        {
          id: 'call-1',
          type: 'function',
          function: { name: 'weather', arguments: '{"city":"Paris"}' },
        },
      ],
    });
    expect(assistant.role).toBe('assistant');
    expect(assistant.parts).toEqual([
      { type: 'text', text: 'Checking weather' },
      { type: 'reasoning', text: 'need city' },
      {
        type: 'tool',
        id: 'call-1',
        name: 'weather',
        status: 'pending',
        input: { city: 'Paris' },
        output: undefined,
      },
    ]);

    const result = fromCopilotKitMessage({
      id: 'cop-2',
      role: 'tool',
      toolCallId: 'call-1',
      name: 'weather',
      content: '{"temp":21}',
    });
    expect(toMessageView(result).tools[0]).toMatchObject({
      toolCallId: 'call-1',
      name: 'weather',
      status: 'complete',
      output: '{"temp":21}',
    });

    expect(
      fromCopilotKitMessages([{ id: 'dev', role: 'developer', content: 'be terse' }])[0]
        ?.role
    ).toBe('system');
  });

  it('exposes the AG-UI reducer as the CopilotKit event adapter', () => {
    const messages = applyCopilotKitEvent([], {
      type: 'TEXT_MESSAGE_START',
      messageId: 'm1',
    });
    expect(applyCopilotKitEvent(messages, {
      type: 'TEXT_MESSAGE_CONTENT',
      messageId: 'm1',
      delta: 'hi',
    })[0]?.parts).toEqual([{ type: 'text', text: 'hi' }]);
  });

  it('handles reasoning deltas, run errors and snapshots', () => {
    let messages = applyAgUiEvent([], {
      type: 'TEXT_MESSAGE_START',
      messageId: 'a1',
    });
    messages = applyAgUiEvent(messages, {
      type: 'REASONING_MESSAGE_CONTENT',
      messageId: 'a1',
      delta: 'step',
    });
    expect(toMessageView(messages[0]!).reasoning).toEqual(['step']);

    messages = applyAgUiEvent(messages, {
      type: 'RUN_ERROR',
      messageId: 'a1',
      error: 'boom',
      code: 'E_RUN',
    });
    expect(messages[0]?.status).toBe('error');
    expect(toMessageView(messages[0]!).errors[0]).toEqual({ message: 'boom', code: 'E_RUN' });

    messages = applyAgUiEvent(messages, {
      type: 'MESSAGES_SNAPSHOT',
      messages: [{ id: 'b1', role: 'user', parts: [{ type: 'text', text: 'hi' }] }],
    });
    expect(messages).toHaveLength(1);
    expect(messages[0]?.id).toBe('b1');
  });
});
