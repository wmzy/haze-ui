
export type AgenticStatus = 'pending' | 'running' | 'done' | 'error';

export type AgenticStatusTone = 'muted' | 'primary' | 'success' | 'danger';

export const agenticStatusTone: Record<AgenticStatus, AgenticStatusTone> = {
  pending: 'muted',
  running: 'primary',
  done: 'success',
  error: 'danger',
};

export type AgenticStatusLabels = Record<AgenticStatus, string>;

export function agenticStatusLabel(
  status: AgenticStatus,
  labels: AgenticStatusLabels,
): string {
  return labels[status];
}
