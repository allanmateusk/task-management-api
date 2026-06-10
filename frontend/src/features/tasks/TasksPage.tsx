import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { DataTable, type DataTableColumn } from '../../components/ui/DataTable';
import { FilterBar } from '../../components/ui/FilterBar';
import { PageHeader } from '../../components/ui/PageHeader';
import {
  getTaskStatusLabel,
  StatusBadge,
} from '../../components/ui/StatusBadge';
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useGetTasksQuery,
  useGetUsersQuery,
  useUpdateTaskMutation,
} from '../../services/api';
import { getErrorMessage } from '../../services/errors';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  setTaskSearch,
  setTaskStatus,
  setTaskUserId,
} from '../../store/uiSlice';
import type { Task, TaskStatus } from '../../types/api';

type TaskForm = {
  title: string;
  description: string;
  status: TaskStatus;
  expirationDate: string;
  userId: string;
};

const statusOptions: Array<{ label: string; value: TaskStatus }> = [
  { label: 'Pendente', value: 'TO_DO' },
  { label: 'Em andamento', value: 'IN_PROGRESS' },
  { label: 'Concluida', value: 'DONE' },
];

export function TasksPage() {
  const dispatch = useAppDispatch();
  const taskSearch = useAppSelector((state) => state.ui.taskSearch);
  const taskStatus = useAppSelector((state) => state.ui.taskStatus);
  const taskUserId = useAppSelector((state) => state.ui.taskUserId);
  const { data: tasks = [], isFetching: isFetchingTasks } = useGetTasksQuery();
  const { data: users = [] } = useGetUsersQuery();
  const [createTask, createState] = useCreateTaskMutation();
  const [updateTask, updateState] = useUpdateTaskMutation();
  const [deleteTask, deleteState] = useDeleteTaskMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskForm>(() => getEmptyForm());
  const [feedback, setFeedback] = useState<{
    message: string;
    severity: 'success' | 'error';
  } | null>(null);

  const userById = useMemo(
    () => new Map(users.map((user) => [user.id, user])),
    [users],
  );

  const filteredTasks = useMemo(() => {
    const search = taskSearch.trim().toLowerCase();

    return tasks.filter((task) => {
      const owner = task.userId ? userById.get(task.userId) : undefined;
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.description?.toLowerCase().includes(search) ||
        owner?.username.toLowerCase().includes(search);
      const matchesStatus =
        taskStatus === 'ALL' || task.status === taskStatus;
      const matchesUser = taskUserId === 'ALL' || task.userId === taskUserId;

      return matchesSearch && matchesStatus && matchesUser;
    });
  }, [taskSearch, taskStatus, taskUserId, tasks, userById]);

  const columns: Array<DataTableColumn<Task>> = [
    {
      header: 'Tarefa',
      key: 'title',
      render: (task) => (
        <Stack spacing={0.25}>
          <Typography color="var(--color-fg)" fontWeight={700}>
            {task.title}
          </Typography>
          {task.description ? (
            <Typography color="var(--color-fg-muted)" variant="caption">
              {task.description}
            </Typography>
          ) : null}
        </Stack>
      ),
    },
    {
      header: 'Usuario',
      key: 'user',
      render: (task) => (
        <Typography color="var(--color-fg-muted)" variant="body2">
          {task.userId ? userById.get(task.userId)?.username ?? task.userId : '-'}
        </Typography>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      render: (task) => <StatusBadge status={task.status} />,
      width: 156,
    },
    {
      header: 'Vencimento',
      key: 'expirationDate',
      render: (task) => (
        <Typography color="var(--color-fg-muted)" variant="body2">
          {formatDate(task.expirationDate)}
        </Typography>
      ),
      width: 180,
    },
    {
      align: 'right',
      header: 'Acoes',
      key: 'actions',
      width: 104,
      render: (task) => (
        <Stack direction="row" justifyContent="flex-end" spacing={0.5}>
          <Tooltip title="Editar tarefa">
            <IconButton
              aria-label="Editar tarefa"
              onClick={() => openEditDialog(task)}
              size="small"
            >
              <Pencil size={17} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Remover tarefa">
            <IconButton
              aria-label="Remover tarefa"
              color="error"
              onClick={() => setDeleteTarget(task)}
              size="small"
            >
              <Trash2 size={17} />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ];

  function openCreateDialog() {
    setEditingTask(null);
    setForm(getEmptyForm(users[0]?.id));
    setDialogOpen(true);
  }

  function openEditDialog(task: Task) {
    setEditingTask(task);
    setForm({
      description: task.description ?? '',
      expirationDate: toDateTimeLocal(task.expirationDate),
      status: task.status,
      title: task.title,
      userId: task.userId ?? '',
    });
    setDialogOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    try {
      const payload = {
        description: form.description || undefined,
        expirationDate: new Date(form.expirationDate).toISOString(),
        status: form.status,
        title: form.title,
        userId: form.userId,
      };

      if (editingTask) {
        await updateTask({ id: editingTask.id, body: payload }).unwrap();
        setFeedback({ message: 'Tarefa atualizada.', severity: 'success' });
      } else {
        await createTask(payload).unwrap();
        setFeedback({ message: 'Tarefa criada.', severity: 'success' });
      }

      setDialogOpen(false);
    } catch (error) {
      setFeedback({ message: getErrorMessage(error), severity: 'error' });
    }
  }

  async function handleDelete() {
    if (!deleteTarget) {
      return;
    }

    try {
      await deleteTask(deleteTarget.id).unwrap();
      setFeedback({ message: 'Tarefa removida.', severity: 'success' });
      setDeleteTarget(null);
    } catch (error) {
      setFeedback({ message: getErrorMessage(error), severity: 'error' });
    }
  }

  return (
    <>
      <PageHeader
        actions={
          <Button
            disabled={users.length === 0}
            onClick={openCreateDialog}
            startIcon={<Plus size={17} />}
            variant="contained"
          >
            Nova tarefa
          </Button>
        }
        breadcrumb={['Operacao', 'Tarefas']}
        description="Tarefas vinculadas a usuarios e organizadas por status e vencimento."
        title="Tarefas"
      />

      <FilterBar>
        <TextField
          InputProps={{
            startAdornment: (
              <Search
                color="var(--color-fg-muted)"
                size={17}
                style={{ marginRight: 8 }}
              />
            ),
          }}
          onChange={(event) => dispatch(setTaskSearch(event.target.value))}
          placeholder="Buscar por titulo, descricao ou usuario"
          sx={{ flex: 1, minWidth: { xs: '100%', md: 260 } }}
          value={taskSearch}
        />

        <TextField
          label="Status"
          onChange={(event) =>
            dispatch(setTaskStatus(event.target.value as TaskStatus | 'ALL'))
          }
          select
          sx={{ minWidth: { xs: '100%', md: 180 } }}
          value={taskStatus}
        >
          <MenuItem value="ALL">Todos</MenuItem>
          {statusOptions.map((status) => (
            <MenuItem key={status.value} value={status.value}>
              {status.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Usuario"
          onChange={(event) => dispatch(setTaskUserId(event.target.value))}
          select
          sx={{ minWidth: { xs: '100%', md: 220 } }}
          value={taskUserId}
        >
          <MenuItem value="ALL">Todos</MenuItem>
          {users.map((user) => (
            <MenuItem key={user.id} value={user.id}>
              {user.username}
            </MenuItem>
          ))}
        </TextField>
      </FilterBar>

      <DataTable
        columns={columns}
        emptyState="Nenhuma tarefa encontrada."
        getRowKey={(task) => task.id}
        isLoading={isFetchingTasks}
        rows={filteredTasks}
      />

      <Dialog
        component="form"
        fullWidth
        maxWidth="sm"
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
        open={dialogOpen}
      >
        <DialogTitle>
          {editingTask ? 'Editar tarefa' : 'Nova tarefa'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Titulo"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              required
              value={form.title}
            />
            <TextField
              label="Descricao"
              minRows={3}
              multiline
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              value={form.description}
            />
            <TextField
              label="Usuario"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  userId: event.target.value,
                }))
              }
              required
              select
              value={form.userId}
            >
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id}>
                  {user.username} - {user.email}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Status"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  status: event.target.value as TaskStatus,
                }))
              }
              required
              select
              value={form.status}
            >
              {statusOptions.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  {getTaskStatusLabel(status.value)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              InputLabelProps={{ shrink: true }}
              label="Vencimento"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  expirationDate: event.target.value,
                }))
              }
              required
              type="datetime-local"
              value={form.expirationDate}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button
            disabled={createState.isLoading || updateState.isLoading}
            type="submit"
            variant="contained"
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        fullWidth
        maxWidth="xs"
        onClose={() => setDeleteTarget(null)}
        open={Boolean(deleteTarget)}
      >
        <DialogTitle>Remover tarefa</DialogTitle>
        <DialogContent>
          <Typography color="var(--color-fg-muted)" variant="body2">
            Remover {deleteTarget?.title} da lista de tarefas.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button
            color="error"
            disabled={deleteState.isLoading}
            onClick={handleDelete}
            variant="contained"
          >
            Remover
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        autoHideDuration={3500}
        onClose={() => setFeedback(null)}
        open={Boolean(feedback)}
      >
        {feedback ? (
          <Alert
            onClose={() => setFeedback(null)}
            severity={feedback.severity}
            variant="filled"
          >
            {feedback.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </>
  );
}

function getEmptyForm(userId = ''): TaskForm {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return {
    description: '',
    expirationDate: toDateTimeLocal(tomorrow.toISOString()),
    status: 'TO_DO',
    title: '',
    userId,
  };
}

function toDateTimeLocal(value: string) {
  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}
