import { Card, CardContent, Stack, Typography } from '@mui/material';
import { CalendarClock, CheckCircle2, ListTodo, Users } from 'lucide-react';
import { useMemo } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useGetTasksQuery, useGetUsersQuery } from '../../services/api';
import type { Task } from '../../types/api';

export function DashboardPage() {
  const { data: users = [] } = useGetUsersQuery();
  const { data: tasks = [] } = useGetTasksQuery();

  const stats = useMemo(() => {
    const done = tasks.filter((task) => task.status === 'DONE').length;
    const inProgress = tasks.filter(
      (task) => task.status === 'IN_PROGRESS',
    ).length;
    const pending = tasks.filter((task) => task.status === 'TO_DO').length;

    return { done, inProgress, pending };
  }, [tasks]);

  const nextTasks = useMemo(
    () =>
      [...tasks]
        .filter((task) => task.status !== 'DONE')
        .sort(
          (a, b) =>
            new Date(a.expirationDate).getTime() -
            new Date(b.expirationDate).getTime(),
        )
        .slice(0, 5),
    [tasks],
  );

  return (
    <>
      <PageHeader
        breadcrumb={['Inicio', 'Dashboard']}
        description="Visao consolidada de usuarios, tarefas e prazos em aberto."
        title="Dashboard"
      />

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          helper="Total cadastrado"
          icon={<Users size={20} />}
          label="Usuarios"
          value={users.length}
        />
        <StatCard
          helper="Todos os status"
          icon={<ListTodo size={20} />}
          label="Tarefas"
          value={tasks.length}
        />
        <StatCard
          helper={`${stats.inProgress} em andamento`}
          icon={<CalendarClock size={20} />}
          label="Pendentes"
          value={stats.pending}
        />
        <StatCard
          helper="Finalizadas"
          icon={<CheckCircle2 size={20} />}
          label="Concluidas"
          value={stats.done}
        />
      </section>

      <Card>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Stack spacing={1.5}>
            <Stack
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              spacing={1}
            >
              <Typography color="var(--color-fg)" fontWeight={800}>
                Proximas tarefas
              </Typography>
              <Typography color="var(--color-fg-muted)" variant="caption">
                {nextTasks.length} em prioridade de vencimento
              </Typography>
            </Stack>

            <Stack spacing={1}>
              {nextTasks.length ? (
                nextTasks.map((task) => (
                  <TaskPreviewItem key={task.id} task={task} />
                ))
              ) : (
                <Typography
                  color="var(--color-fg-muted)"
                  py={3}
                  textAlign="center"
                  variant="body2"
                >
                  Nenhuma tarefa aberta.
                </Typography>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </>
  );
}

function TaskPreviewItem({ task }: { task: Task }) {
  return (
    <Stack
      alignItems={{ xs: 'flex-start', md: 'center' }}
      direction={{ xs: 'column', md: 'row' }}
      justifyContent="space-between"
      spacing={1}
      sx={{
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-sm)',
        p: 1.25,
      }}
    >
      <Stack minWidth={0} spacing={0.25}>
        <Typography color="var(--color-fg)" fontWeight={700} noWrap>
          {task.title}
        </Typography>
        <Typography color="var(--color-fg-muted)" variant="caption">
          Vence em {formatDate(task.expirationDate)}
        </Typography>
      </Stack>
      <StatusBadge status={task.status} />
    </Stack>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}
