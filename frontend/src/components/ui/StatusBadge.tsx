import { Chip } from '@mui/material';
import type { TaskStatus } from '../../types/api';

const statusLabels: Record<TaskStatus, string> = {
  DONE: 'Concluida',
  IN_PROGRESS: 'Em andamento',
  TO_DO: 'Pendente',
};

const statusTokens: Record<
  TaskStatus,
  { backgroundColor: string; color: string }
> = {
  DONE: {
    backgroundColor: 'var(--color-success-subtle)',
    color: 'var(--color-success)',
  },
  IN_PROGRESS: {
    backgroundColor: 'var(--color-info-subtle)',
    color: 'var(--color-info)',
  },
  TO_DO: {
    backgroundColor: 'var(--color-warning-subtle)',
    color: 'var(--color-warning)',
  },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Chip
      label={statusLabels[status]}
      size="small"
      sx={{
        ...statusTokens[status],
        border: '1px solid currentColor',
        height: 26,
      }}
    />
  );
}

export function getTaskStatusLabel(status: TaskStatus) {
  return statusLabels[status];
}
