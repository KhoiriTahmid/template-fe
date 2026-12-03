import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Modal,
  PasswordInput,
  Select,
  Stack,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { z } from 'zod';
import { ConfirmModal } from '@/components/ConfirmModal';
import { DataTable } from '@/components/DataTable';
import { FormErrorAlert } from '@/components/FormErrorAlert';
import { PageHeader } from '@/components/PageHeader';
import { PermissionGate } from '@/components/PermissionGate';
import { PERMISSIONS } from '@/const/permissions';
import { rolesApi, rolesQueryKeys } from '@/features/roles/roles.api';
import { usersApi, usersQueryKeys } from '@/features/users/users.api';
import { zodValidate } from '@/lib/zod-validator';
import { useCurrentUser } from '@/routes/dashboard/layout';
import type { ListStatus } from '@/types/api';
import type { AuthUser } from '@/types/auth';
import { buildMeta } from '@/utils/meta';

export const meta = () => buildMeta({ title: 'Users' });

const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  roleId: z.string().optional(),
});

const editUserSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().optional(),
  roleId: z.string().optional(),
});

export default function UsersPage() {
  const currentUser = useCurrentUser();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ListStatus>('active');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AuthUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<AuthUser | null>(null);

  const listParams = useMemo(
    () => ({
      search: search || undefined,
      limit: pageSize,
      offset: (page - 1) * pageSize,
      status,
    }),
    [page, pageSize, search, status],
  );

  const usersQuery = useQuery({
    queryKey: usersQueryKeys.list(listParams),
    queryFn: () => usersApi.list(listParams),
  });

  const rolesQuery = useQuery({
    queryKey: rolesQueryKeys.list({ limit: 100, offset: 0, status: 'active' }),
    queryFn: () => rolesApi.list({ limit: 100, offset: 0, status: 'active' }),
  });

  const roleOptions = useMemo(
    () =>
      (rolesQuery.data?.results ?? []).map((r) => ({
        value: r.roleId,
        label: r.name,
      })),
    [rolesQuery.data],
  );

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      name: '',
      email: '',
      password: '',
      roleId: '',
    },
    validate: (values) =>
      zodValidate(editingUser ? editUserSchema : createUserSchema)(values),
  });

  const handleSearchChange = useCallback((val: string) => {
    setSearch(val);
    setPage(1);
  }, []);

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form.values) => {
      if (editingUser) {
        return await usersApi.update(editingUser.userId, {
          name: values.name,
          email: values.email,
          roleId: values.roleId || undefined,
        });
      }
      return await usersApi.create({
        name: values.name,
        email: values.email,
        password: values.password,
        roleId: values.roleId || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.all });
      notifications.show({
        title: editingUser ? 'User updated' : 'User created',
        message: editingUser
          ? 'User details have been saved.'
          : 'New user has been created.',
        color: 'teal',
      });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (target: AuthUser) =>
      usersApi.delete(target.userId, Boolean(target.deletedAt)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.all });
      notifications.show({
        title: 'User removed',
        message: deletingUser?.deletedAt
          ? 'User permanently deleted.'
          : 'User moved to archive.',
        color: 'teal',
      });
      setDeletingUser(null);
    },
    onError: (err) => {
      notifications.show({
        title: 'Delete failed',
        message: err instanceof Error ? err.message : 'Unable to delete user.',
        color: 'red',
      });
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (userId: string) => usersApi.restore(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.all });
      notifications.show({
        title: 'User restored',
        message: 'User has been restored to active status.',
        color: 'teal',
      });
    },
  });

  function openCreateModal() {
    setEditingUser(null);
    saveMutation.reset();
    form.setValues({ name: '', email: '', password: '', roleId: '' });
    form.clearErrors();
    setModalOpen(true);
  }

  function openEditModal(user: AuthUser) {
    setEditingUser(user);
    saveMutation.reset();
    form.setValues({
      name: user.name,
      email: user.email,
      password: '',
      roleId: user.roleId ?? '',
    });
    form.clearErrors();
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingUser(null);
  }

  const columns = useMemo<ColumnDef<AuthUser>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row }) => (
          <Stack gap={0}>
            <Text size="sm" fw={500}>
              {row.original.name}
            </Text>
            <Text size="xs" c="dimmed">
              {row.original.email}
            </Text>
          </Stack>
        ),
      },
      {
        id: 'role',
        header: 'Role',
        cell: ({ row }) => (
          <Badge variant="light" color="teal">
            {row.original.role?.name ?? '-'}
          </Badge>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) =>
          row.original.deletedAt ? (
            <Badge variant="light" color="gray">
              Archived
            </Badge>
          ) : (
            <Badge variant="light" color="green">
              Active
            </Badge>
          ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const item = row.original;
          return (
            <Group gap={4}>
              {!item.deletedAt && (
                <PermissionGate
                  user={currentUser}
                  require={PERMISSIONS.USER.UPDATE}
                >
                  <Tooltip label="Edit">
                    <ActionIcon
                      variant="subtle"
                      onClick={() => openEditModal(item)}
                      aria-label="Edit user"
                    >
                      <Pencil size={15} />
                    </ActionIcon>
                  </Tooltip>
                </PermissionGate>
              )}

              {item.deletedAt && (
                <PermissionGate
                  user={currentUser}
                  require={PERMISSIONS.USER.DELETE}
                >
                  <Tooltip label="Restore">
                    <ActionIcon
                      variant="subtle"
                      color="teal"
                      onClick={() => restoreMutation.mutate(item.userId)}
                      aria-label="Restore user"
                    >
                      <RotateCcw size={15} />
                    </ActionIcon>
                  </Tooltip>
                </PermissionGate>
              )}

              <PermissionGate
                user={currentUser}
                require={PERMISSIONS.USER.DELETE}
              >
                <Tooltip
                  label={item.deletedAt ? 'Delete permanently' : 'Archive'}
                >
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    onClick={() => setDeletingUser(item)}
                    aria-label="Delete user"
                  >
                    <Trash2 size={15} />
                  </ActionIcon>
                </Tooltip>
              </PermissionGate>
            </Group>
          );
        },
      },
    ],
    [currentUser],
  );

  return (
    <Stack gap="lg">
      <PageHeader
        title="Users"
        description="Manage application accounts, roles, and archive status."
        actions={
          <PermissionGate user={currentUser} require={PERMISSIONS.USER.CREATE}>
            <Button
              leftSection={<Plus size={16} />}
              onClick={openCreateModal}
            >
              Add User
            </Button>
          </PermissionGate>
        }
      />

      {usersQuery.error && <FormErrorAlert error={usersQuery.error} />}

      <DataTable
        columns={columns}
        data={usersQuery.data?.results ?? []}
        total={usersQuery.data?.count ?? 0}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
        search={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by name or email..."
        status={status}
        onStatusChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
        loading={usersQuery.isPending || usersQuery.isFetching}
        onRefresh={() => usersQuery.refetch()}
        emptyMessage="No users match the current filter."
      />

      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={editingUser ? 'Edit User' : 'Create User'}
        centered
      >
        <form
          onSubmit={form.onSubmit((values) => saveMutation.mutate(values))}
        >
          <Stack gap="sm">
            <FormErrorAlert error={saveMutation.error} />

            <TextInput
              label="Full name"
              placeholder="Jane Doe"
              withAsterisk
              key={form.key('name')}
              {...form.getInputProps('name')}
            />

            <TextInput
              label="Email"
              placeholder="jane@example.com"
              withAsterisk
              key={form.key('email')}
              {...form.getInputProps('email')}
            />

            {!editingUser && (
              <PasswordInput
                label="Password"
                placeholder="Minimum 8 characters"
                withAsterisk
                key={form.key('password')}
                {...form.getInputProps('password')}
              />
            )}

            <Select
              label="Role"
              placeholder="Select a role"
              data={roleOptions}
              clearable
              key={form.key('roleId')}
              {...form.getInputProps('roleId')}
            />

            <Group justify="flex-end" mt="md">
              <Button variant="default" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit" loading={saveMutation.isPending}>
                {editingUser ? 'Save changes' : 'Create user'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      <ConfirmModal
        opened={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={() => {
          if (deletingUser) deleteMutation.mutate(deletingUser);
        }}
        title={
          deletingUser?.deletedAt ? 'Delete user permanently' : 'Archive user'
        }
        message={
          deletingUser?.deletedAt
            ? `Permanently delete ${deletingUser.email}? This cannot be undone.`
            : `Archive ${deletingUser?.email ?? 'this user'}? You can restore them later from the Archived filter.`
        }
        confirmLabel={deletingUser?.deletedAt ? 'Delete permanently' : 'Archive'}
        loading={deleteMutation.isPending}
      />
    </Stack>
  );
}
