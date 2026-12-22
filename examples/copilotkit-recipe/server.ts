import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';

import { BuiltInAgent, CopilotRuntime } from '@copilotkit/runtime/v2';
import { createCopilotNodeListener } from '@copilotkit/runtime/v2/node';

function loadDotEnv(path = '.env'): void {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}
loadDotEnv();

const runtime = new CopilotRuntime({
  agents: {
    default: new BuiltInAgent({
      model: process.env.COPILOT_MODEL ?? 'openai:gpt-5.4-mini',
      prompt: [
        'You are the copilot of a deployment console built with haze-ui.',
        'The page registers its live UI state with useAgentContext and you',
        'control the page through frontend tools (setEnvironment,',
        'setNotifications, openDeploymentDialog). Prefer acting through',
        'those tools over describing steps whenever the user asks for a',
        'change; confirm the result afterwards in one short sentence.',
        'The activity log already records every change you make, so do not',
        'restate the full log.',
      ].join(' '),
    }),
  },
});

const port = Number(process.env.PORT ?? 8200);

createServer(
  createCopilotNodeListener({
    runtime,
    basePath: '/api/copilotkit',
    cors: true,
  }),
).listen(port, () => {
  console.log(`Copilot Runtime listening at http://localhost:${port}/api/copilotkit`);
});
