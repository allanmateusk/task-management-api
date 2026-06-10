import { Card, CardContent, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

type StatCardProps = {
  icon: ReactNode;
  label: string;
  value: string | number;
  helper?: string;
};

export function StatCard({ helper, icon, label, value }: StatCardProps) {
  return (
    <Card>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Stack alignItems="flex-start" direction="row" spacing={1.5}>
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              bgcolor: 'var(--color-primary-subtle)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-primary)',
              height: 38,
              width: 38,
            }}
          >
            {icon}
          </Stack>

          <Stack minWidth={0} spacing={0.25}>
            <Typography color="var(--color-fg-muted)" variant="caption">
              {label}
            </Typography>
            <Typography color="var(--color-fg)" fontWeight={800} variant="h3">
              {value}
            </Typography>
            {helper ? (
              <Typography color="var(--color-fg-muted)" variant="caption">
                {helper}
              </Typography>
            ) : null}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
