import { Stack } from '@mui/material';
import { AppShell } from '../components/layout/AppShell';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { TasksPage } from '../features/tasks/TasksPage';
import { UsersPage } from '../features/users/UsersPage';
import { taskManagementApi } from '../services/api';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export function App() {
  const dispatch = useAppDispatch();
  const activePage = useAppSelector((state) => state.ui.activePage);

  function refreshData() {
    dispatch(taskManagementApi.util.invalidateTags(['Users', 'Tasks']));
  }

  return (
    <AppShell onRefresh={refreshData}>
      <Stack spacing={2.5}>
        {activePage === 'dashboard' ? <DashboardPage /> : null}
        {activePage === 'users' ? <UsersPage /> : null}
        {activePage === 'tasks' ? <TasksPage /> : null}
      </Stack>
    </AppShell>
  );
}
