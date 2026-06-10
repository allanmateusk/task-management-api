import {
  Box,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { ReactNode } from 'react';

export type DataTableColumn<T> = {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  width?: number | string;
  render: (row: T) => ReactNode;
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  emptyState: string;
  getRowKey: (row: T) => string;
  isLoading?: boolean;
  rows: T[];
};

export function DataTable<T>({
  columns,
  emptyState,
  getRowKey,
  isLoading = false,
  rows,
}: DataTableProps<T>) {
  return (
    <TableContainer
      component={Paper}
      sx={{
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
      }}
    >
      <Table size="small">
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell
                align={column.align}
                key={column.key}
                sx={{ height: 44, width: column.width }}
              >
                {column.header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <Box className="flex items-center justify-center py-10">
                  <CircularProgress size={24} />
                </Box>
              </TableCell>
            </TableRow>
          ) : null}

          {!isLoading && rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <Typography
                  color="var(--color-fg-muted)"
                  py={4}
                  textAlign="center"
                  variant="body2"
                >
                  {emptyState}
                </Typography>
              </TableCell>
            </TableRow>
          ) : null}

          {!isLoading
            ? rows.map((row) => (
                <TableRow hover key={getRowKey(row)}>
                  {columns.map((column) => (
                    <TableCell align={column.align} key={column.key}>
                      {column.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : null}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
