import { Box, Breadcrumbs, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

type PageHeaderProps = {
  breadcrumb: string[];
  title: string;
  description?: string;
  actions?: ReactNode;
};

export function PageHeader({
  actions,
  breadcrumb,
  description,
  title,
}: PageHeaderProps) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      justifyContent="space-between"
      spacing={2}
    >
      <Box>
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{
            color: 'var(--color-fg-muted)',
            fontSize: 13,
            mb: 0.75,
          }}
        >
          {breadcrumb.map((item) => (
            <Typography color="inherit" fontSize={13} key={item}>
              {item}
            </Typography>
          ))}
        </Breadcrumbs>

        <Typography color="var(--color-fg)" component="h1" variant="h2">
          {title}
        </Typography>

        {description ? (
          <Typography
            color="var(--color-fg-muted)"
            maxWidth={720}
            mt={0.75}
            variant="body2"
          >
            {description}
          </Typography>
        ) : null}
      </Box>

      {actions ? (
        <Stack
          alignItems={{ xs: 'stretch', sm: 'center' }}
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
        >
          {actions}
        </Stack>
      ) : null}
    </Stack>
  );
}
