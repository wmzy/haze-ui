import { TOOL_DEFINITIONS, callTool } from './tools.mjs';

export const PROTOCOL_VERSION = '2025-06-18';
export const SERVER_INFO = { name: 'haze-ui-mcp', version: '1.0.0' };

const result = (id, value) => ({ jsonrpc: '2.0', id, result: value });
const failure = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

const isNotification = (msg) => msg.id === undefined || msg.id === null;

export function handleRequest(msg, data) {
  if (
    msg === null ||
    typeof msg !== 'object' ||
    Array.isArray(msg) ||
    typeof msg.method !== 'string'
  ) {
    return failure(null, -32600, 'Invalid Request');
  }

  switch (msg.method) {
    case 'initialize':
      if (isNotification(msg)) return null;
      return result(msg.id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      });

    case 'notifications/initialized':
    case 'notifications/cancelled':
    case 'notifications/progress':
      return null;

    case 'ping':
      if (isNotification(msg)) return null;
      return result(msg.id, {});

    case 'tools/list':
      if (isNotification(msg)) return null;
      return result(msg.id, { tools: TOOL_DEFINITIONS });

    case 'tools/call': {
      if (isNotification(msg)) return null;
      const name = msg.params?.name;
      if (typeof name !== 'string') {
        return failure(msg.id, -32602, "Invalid params: tools/call requires params.name");
      }
      try {
        return result(msg.id, callTool(name, msg.params?.arguments ?? {}, data));
      } catch (error) {
        if (error && error.code === -32602) {
          return failure(msg.id, error.code, error.message);
        }
        return result(msg.id, {
          content: [
            { type: 'text', text: `Error: ${error?.message ?? String(error)}` },
          ],
          isError: true,
        });
      }
    }

    default:
      return isNotification(msg)
        ? null
        : failure(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}
