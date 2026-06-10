import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { DataTable, type DataTableColumn } from '../../components/ui/DataTable';
import { FilterBar } from '../../components/ui/FilterBar';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useGetUserTasksQuery,
  useGetUsersQuery,
  useUpdateUserMutation,
} from '../../services/api';
import { getErrorMessage } from '../../services/errors';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setUserSearch } from '../../store/uiSlice';
import type { User } from '../../types/api';

type UserForm = {
  username: string;
  email: string;
  password: string;
};

const emptyForm: UserForm = {
  email: '',
  password: '',
  username: '',
};

export function UsersPage() {
  const dispatch = useAppDispatch();
  const userSearch = useAppSelector((state) => state.ui.userSearch);
  const { data: users = [], isFetching } = useGetUsersQuery();
  const [createUser, createState] = useCreateUserMutation();
  const [updateUser, updateState] = useUpdateUserMutation();
  const [deleteUser, deleteState] = useDeleteUserMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [feedback, setFeedback] = useState<{
    message: string;
    severity: 'success' | 'error';
  } | null>(null);

  const filteredUsers = useMemo(() => {
    const search = userSearch.trim().toLowerCase();

    if (!search) {
      return users;
    }

    return users.filter(
      (user) =>
        user.username.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search),
    );
  }, [userSearch, users]);

  const columns: Array<DataTableColumn<User>> = [
    {
      header: 'Nome',
      key: 'username',
      render: (user) => (
        <Typography color="var(--color-fg)" fontWeight={700}>
          {user.username}
        </Typography>
      ),
    },
    {
      header: 'Email',
      key: 'email',
      render: (user) => (
        <Typography color="var(--color-fg-muted)" variant="body2">
          {user.email}
        </Typography>
      ),
    },
    {
      align: 'right',
      header: 'Acoes',
      key: 'actions',
      width: 132,
      render: (user) => (
        <Stack direction="row" justifyContent="flex-end" spacing={0.5}>
          <Tooltip title="Ver tarefas">
            <IconButton
              aria-label="Ver tarefas"
              onClick={() => setSelectedUser(user)}
              size="small"
            >
              <Eye size={17} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar usuario">
            <IconButton
              aria-label="Editar usuario"
              onClick={() => openEditDialog(user)}
              size="small"
            >
              <Pencil size={17} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Remover usuario">
            <IconButton
              aria-label="Remover usuario"
              color="error"
              onClick={() => setDeleteTarget(user)}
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
    setEditingUser(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEditDialog(user: User) {
    setEditingUser(user);
    setForm({
      email: user.email,
      password: '',
      username: user.username,
    });
    setDialogOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    try {
      if (editingUser) {
        await updateUser({
          id: editingUser.id,
          body: {
            email: form.email,
            password: form.password || undefined,
            username: form.username,
          },
        }).unwrap();
        setFeedback({ message: 'Usuario atualizado.', severity: 'success' });
      } else {
        await createUser(form).unwrap();
        setFeedback({ message: 'Usuario criado.', severity: 'success' });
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
      await deleteUser(deleteTarget.id).unwrap();
      setFeedback({ message: 'Usuario removido.', severity: 'success' });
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
            onClick={openCreateDialog}
            startIcon={<Plus size={17} />}
            variant="contained"
          >
            Novo usuario
          </Button>
        }
        breadcrumb={['Cadastros', 'Usuarios']}
        description="Cadastro de pessoas que recebem tarefas e notificacoes por email."
        title="Usuarios"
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
          fullWidth
          onChange={(event) => dispatch(setUserSearch(event.target.value))}
          placeholder="Buscar por nome ou email"
          value={userSearch}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        emptyState="Nenhum usuario encontrado."
        getRowKey={(user) => user.id}
        isLoading={isFetching}
        rows={filteredUsers}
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
          {editingUser ? 'Editar usuario' : 'Novo usuario'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Nome"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  username: event.target.value,
                }))
              }
              required
              value={form.username}
            />
            <TextField
              label="Email"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
              required
              type="email"
              value={form.email}
            />
            <TextField
              helperText={
                editingUser ? 'Preencha somente para alterar a senha.' : ' '
              }
              label="Senha"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
              required={!editingUser}
              type="password"
              value={form.password}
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
        <DialogTitle>Remover usuario</DialogTitle>
        <DialogContent>
          <Typography color="var(--color-fg-muted)" variant="body2">
            Remover {deleteTarget?.username} tambem remove as tarefas
            vinculadas.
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

      <UserTasksDrawer
        onClose={() => setSelectedUser(null)}
        user={selectedUser}
      />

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

function UserTasksDrawer({
  onClose,
  user,
}: {
  onClose: () => void;
  user: User | null;
}) {
  const { data: tasks = [], isFetching } = useGetUserTasksQuery(user?.id ?? '', {
    skip: !user,
  });

  return (
    <Drawer anchor="right" onClose={onClose} open={Boolean(user)}>
      <Box sx={{ p: 2, width: { xs: 320, sm: 420 } }}>
        <Stack spacing={2}>
          <Stack alignItems="center" direction="row" spacing={1}>
            <Box minWidth={0}>
              <Typography color="var(--color-fg)" fontWeight={800}>
                {user?.username}
              </Typography>
              <Typography color="var(--color-fg-muted)" variant="caption">
                {user?.email}
              </Typography>
            </Box>
            <Box flex={1} />
            <Tooltip title="Fechar">
              <IconButton aria-label="Fechar" onClick={onClose} size="small">
                <X size={17} />
              </IconButton>
            </Tooltip>
          </Stack>

          <Stack spacing={1}>
            {isFetching ? (
              <Typography color="var(--color-fg-muted)" variant="body2">
                Carregando tarefas...
              </Typography>
            ) : null}

            {!isFetching && tasks.length === 0 ? (
              <Typography color="var(--color-fg-muted)" variant="body2">
                Nenhuma tarefa vinculada.
              </Typography>
            ) : null}

            {tasks.map((task) => (
              <Stack
                key={task.id}
                spacing={0.75}
                sx={{
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  p: 1.25,
                }}
              >
                <Stack
                  alignItems="center"
                  direction="row"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Typography color="var(--color-fg)" fontWeight={700}>
                    {task.title}
                  </Typography>
                  <StatusBadge status={task.status} />
                </Stack>
                <Typography color="var(--color-fg-muted)" variant="caption">
                  Vence em {formatDate(task.expirationDate)}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Box>
    </Drawer>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}
