import {
  AppBar,
  Box,
  ButtonBase,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import {
  ExternalLink,
  LayoutDashboard,
  ListTodo,
  Menu,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  setActivePage,
  setSidebarOpen,
  type AppPage,
} from '../../store/uiSlice';

type AppShellProps = {
  children: ReactNode;
  isRefreshing?: boolean;
  onRefresh?: () => void;
};

const navItems: Array<{
  label: string;
  page: AppPage;
  icon: ReactNode;
}> = [
  {
    icon: <LayoutDashboard size={18} />,
    label: 'Dashboard',
    page: 'dashboard',
  },
  {
    icon: <Users size={18} />,
    label: 'Usuarios',
    page: 'users',
  },
  {
    icon: <ListTodo size={18} />,
    label: 'Tarefas',
    page: 'tasks',
  },
];

export function AppShell({
  children,
  isRefreshing = false,
  onRefresh,
}: AppShellProps) {
  const dispatch = useAppDispatch();
  const activePage = useAppSelector((state) => state.ui.activePage);
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen);
  const isDesktop = useMediaQuery('(min-width:1024px)');

  const sidebar = (
    <Box
      className="flex h-full flex-col"
      sx={{
        bgcolor: 'var(--color-sidebar)',
        color: 'white',
        width: 'var(--sidebar-width)',
      }}
    >
      <Stack
        alignItems="center"
        direction="row"
        justifyContent="space-between"
        sx={{ height: 'var(--topbar-height)', px: 2 }}
      >
        <Stack spacing={0.25}>
          <Typography fontWeight={800} letterSpacing={0}>
            Task Management
          </Typography>
          <Typography color="var(--color-sidebar-muted)" variant="caption">
            Admin Console
          </Typography>
        </Stack>

        {!isDesktop ? (
          <Tooltip title="Fechar menu">
            <IconButton
              aria-label="Fechar menu"
              onClick={() => dispatch(setSidebarOpen(false))}
              sx={{ color: 'white' }}
            >
              <X size={18} />
            </IconButton>
          </Tooltip>
        ) : null}
      </Stack>

      <Divider sx={{ borderColor: 'var(--color-sidebar-border)' }} />

      <Stack component="nav" spacing={0.5} sx={{ p: 1.25 }}>
        {navItems.map((item) => {
          const selected = activePage === item.page;

          return (
            <ButtonBase
              className="w-full"
              key={item.page}
              onClick={() => dispatch(setActivePage(item.page))}
              sx={{
                alignItems: 'center',
                borderRadius: 'var(--radius-sm)',
                color: selected ? 'white' : 'var(--color-sidebar-fg)',
                display: 'flex',
                gap: 1.25,
                justifyContent: 'flex-start',
                minHeight: 40,
                px: 1.25,
                textAlign: 'left',
                transition: 'background-color 160ms ease',
                bgcolor: selected ? 'var(--color-sidebar-active)' : 'transparent',
                '&:hover': {
                  bgcolor: 'var(--color-sidebar-active)',
                },
              }}
            >
              {item.icon}
              <Typography fontSize={14} fontWeight={700}>
                {item.label}
              </Typography>
            </ButtonBase>
          );
        })}
      </Stack>
    </Box>
  );

  return (
    <Box minHeight="100vh" sx={{ bgcolor: 'var(--color-bg)' }}>
      <Drawer
        ModalProps={{ keepMounted: true }}
        onClose={() => dispatch(setSidebarOpen(false))}
        open={isDesktop || sidebarOpen}
        sx={{
          display: { lg: 'block' },
          '& .MuiDrawer-paper': {
            border: 0,
            boxSizing: 'border-box',
            width: 'var(--sidebar-width)',
          },
        }}
        variant={isDesktop ? 'permanent' : 'temporary'}
      >
        {sidebar}
      </Drawer>

      <AppBar
        elevation={0}
        position="fixed"
        sx={{
          bgcolor: 'var(--color-bg-elevated)',
          borderBottom: '1px solid var(--color-border)',
          color: 'var(--color-fg)',
          height: 'var(--topbar-height)',
          left: { lg: 'var(--sidebar-width)' },
          width: { lg: 'calc(100% - var(--sidebar-width))' },
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ minHeight: 'var(--topbar-height) !important', px: 2 }}>
          {!isDesktop ? (
            <Tooltip title="Abrir menu">
              <IconButton
                aria-label="Abrir menu"
                edge="start"
                onClick={() => dispatch(setSidebarOpen(true))}
                sx={{ mr: 1 }}
              >
                <Menu size={20} />
              </IconButton>
            </Tooltip>
          ) : null}

          <Stack minWidth={0}>
            <Typography fontSize={14} fontWeight={800}>
              Operacao de tarefas
            </Typography>
            <Typography color="var(--color-fg-muted)" variant="caption">
              API NestJS conectada via RTK Query
            </Typography>
          </Stack>

          <Box flex={1} />

          <Stack alignItems="center" direction="row" spacing={1}>
            <Chip
              label="Local"
              size="small"
              sx={{
                bgcolor: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
              }}
            />

            {onRefresh ? (
              <Tooltip title="Atualizar dados">
                <span>
                  <IconButton
                    aria-label="Atualizar dados"
                    disabled={isRefreshing}
                    onClick={onRefresh}
                  >
                    <RefreshCw size={18} />
                  </IconButton>
                </span>
              </Tooltip>
            ) : null}

            <Tooltip title="Abrir Swagger">
              <IconButton
                aria-label="Abrir Swagger"
                component="a"
                href="http://localhost:3000/docs"
                target="_blank"
              >
                <ExternalLink size={18} />
              </IconButton>
            </Tooltip>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box
        component="main"
        sx={{
          ml: { lg: 'var(--sidebar-width)' },
          minHeight: '100vh',
          pt: 'var(--topbar-height)',
        }}
      >
        <Box sx={{ p: { xs: 2, md: 3 } }}>{children}</Box>
      </Box>
    </Box>
  );
}
