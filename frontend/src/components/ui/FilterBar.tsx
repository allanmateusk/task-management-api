import { Paper, Stack } from '@mui/material';
import type { ReactNode } from 'react';

type FilterBarProps = {
  children: ReactNode;
};

export function FilterBar({ children }: FilterBarProps) {
  return (
    <Paper
      className="w-full"
      sx={{
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-sm)',
        p: { xs: 1.25, md: 1.5 },
      }}
    >
      <Stack
        alignItems={{ xs: 'stretch', md: 'center' }}
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.25}
      >
        {children}
      </Stack>
    </Paper>
  );
}
