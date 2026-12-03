import {
  ActionIcon,
  Badge,
  Button,
  Checkbox,
  Divider,
  Group,
  Modal,
  Stack,
  Text,
  Textarea,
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
import { PERMISSION_GROUPS, PERMISSIONS } from '@/const/permissions';
import { rolesApi, rolesQueryKeys } from '@/features/roles/roles.api';
import { zodValidate } from '@/lib/zod-validator';
import { useCurrentUser } from '@/routes/dashboard/layout';
import type { ListStatus } from '@/types/api';
import type { PermissionMap, Role } from '@/types/auth';
import { buildMeta } from '@/utils/meta';

export const meta = () => buildMeta({ title: 'Roles' });

const roleSchema = z.object({
  name: z.string().trim().min(2, 'Role name is required'),
  description: z.string().optional(),
});

export default function RolesPage() {
  const currentUser = useCurrentUser();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ListStatus>('active');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deletingRole, setDeletingRole] = useState<Role | null>(null);
  const [permissions, setPermissions] = useState<PermissionMap>({});

  const listParams = useMemo(
    () => ({
      search: search || undefined,
      limit: pageSize,
      offset: (page - 1) * pageSize,
      status,
    }),
    [page, pageSize, search, status],
  );

  const rolesQuery = useQuery({
    queryKey: rolesQueryKeys.list(listParams),
    queryFn: () => rolesApi.list(listParams),
  });

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      name: '',
      description: '',
    },
    validate: zodValidate(roleSchema),
  });

  const handleSearchChange = useCallback((val: string) => {
    setSearch(val);
    setPage(1);
  }, []);

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form.values) => {
      const cleanedPermissions: PermissionMap = {};
      for (const [key, enabled] of Object.entries(permissions)) {
        if (enabled) cleanedPermissions[key] = true;
      }

      if (editingRole) {
        return await rolesApi.update(editingRole.roleId, {
          name: values.name,
          description: values.description || undefined,
          permissions: cleanedPermissions,
        });
      }

      return await rolesApi.create({
        name: values.name,
        description: values.description || undefined,
        permissions: cleanedPermissions,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rolesQueryKeys.all });
      notifications.show({
        title: editingRole ? 'Role updated' : 'Role created',
        message: editingRole
          ? 'Role permissions have been saved.'
          : 'New role has been created.',
        color: 'teal',
      });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (target: Role) =>
      rolesApi.delete(target.roleId, Boolean(target.deletedAt)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rolesQueryKeys.all });
      notifications.show({
        title: 'Role removed',
        message: deletingRole?.deletedAt
          ? 'Role permanently deleted.'
          : 'Role moved to archive.',
        color: 'teal',
      });
      setDeletingRole(null);
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (roleId: string) => rolesApi.restore(roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rolesQueryKeys.all });
      notifications.show({
        title: 'Role restored',
        message: 'Role has been restored to active status.',
        color: 'teal',
      });
    },
  });

  function openCreateModal() {
    setEditingRole(null);
    saveMutation.reset();
    form.setValues({ name: '', description: '' });
    form.clearErrors();
    setPermissions({});
    setModalOpen(true);
  }

  function openEditModal(role: Role) {
    setEditingRole(role);
    saveMutation.reset();
    form.setValues({
      name: role.name,
      description: role.description ?? '',
    });
    form.clearErrors();
    setPermissions({ ...(role.permissions ?? {}) });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingRole(null);
  }

  function togglePermission(key: string, checked: boolean) {
    setPermissions((prev) => ({ ...prev, [key]: checked }));
  }

  const columns = useMemo<ColumnDef<Role>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Role',
        cell: ({ row }) => (
          <Stack gap={0}>
            <Text size="sm" fw={500}>
              {row.original.name}
            </Text>
            {row.original.description && (
              <Text size="xs" c="dimmed">
                {row.original.description}
              </Text>
            )}
          </Stack>
        ),
      },
      {
        id: 'permissions',
        header: 'Permissions',
        cell: ({ row }) => {
          const enabled = Object.entries(row.original.permissions ?? {})
            .filter(([, val]) => val)
            .map(([key]) => key);

          if (enabled.length === 0) {
            return (
              <Text size="xs" c="dimmed">
                None
              </Text>
            );
          }

          return (
            <Group gap={4}>
              {enabled.slice(0, 4).map((key) => (
                <Badge key={key} size="xs" variant="default">
                  {key}
                </Badge>
              ))}
              {enabled.length > 4 && (
                <Badge size="xs" variant="light" color="teal">
                  +{enabled.length - 4} more
                </Badge>
              )}
            </Group>
          );
        },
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
                  require={PERMISSIONS.ROLE.UPDATE}
                >
                  <Tooltip label="Edit">
                    <ActionIcon
                      variant="subtle"
                      onClick={() => openEditModal(item)}
                      aria-label="Edit role"
                    >
                      <Pencil size={15} />
                    </ActionIcon>
                  </Tooltip>
                </PermissionGate>
              )}

              {item.deletedAt && (
                <PermissionGate
                  user={currentUser}
                  require={PERMISSIONS.ROLE.DELETE}
                >
                  <Tooltip label="Restore">
                    <ActionIcon
                      variant="subtle"
                      color="teal"
                      onClick={() => restoreMutation.mutate(item.roleId)}
                      aria-label="Restore role"
                    >
                      <RotateCcw size={15} />
                    </ActionIcon>
                  </Tooltip>
                </PermissionGate>
              )}

              <PermissionGate
                user={currentUser}
                require={PERMISSIONS.ROLE.DELETE}
              >
                <Tooltip
                  label={item.deletedAt ? 'Delete permanently' : 'Archive'}
                >
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    onClick={() => setDeletingRole(item)}
                    aria-label="Delete role"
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
        title="Roles"
        description="Configure RBAC roles and granular permission maps."
        actions={
          <PermissionGate user={currentUser} require={PERMISSIONS.ROLE.CREATE}>
            <Button
              leftSection={<Plus size={16} />}
              onClick={openCreateModal}
            >
              Add Role
            </Button>
          </PermissionGate>
        }
      />

      {rolesQuery.error && <FormErrorAlert error={rolesQuery.error} />}

      <DataTable
        columns={columns}
        data={rolesQuery.data?.results ?? []}
        total={rolesQuery.data?.count ?? 0}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
        search={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search roles..."
        status={status}
        onStatusChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
        loading={rolesQuery.isPending || rolesQuery.isFetching}
        onRefresh={() => rolesQuery.refetch()}
        emptyMessage="No roles match the current filter."
      />

      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={editingRole ? 'Edit Role' : 'Create Role'}
        size="lg"
        centered
      >
        <form
          onSubmit={form.onSubmit((values) => saveMutation.mutate(values))}
        >
          <Stack gap="sm">
            <FormErrorAlert error={saveMutation.error} />

            <TextInput
              label="Role name"
              placeholder="Manager"
              withAsterisk
              key={form.key('name')}
              {...form.getInputProps('name')}
            />

            <Textarea
              label="Description"
              placeholder="Optional summary of this role"
              minRows={2}
              key={form.key('description')}
              {...form.getInputProps('description')}
            />

            <Divider label="Permissions" labelPosition="left" my="xs" />

            <Stack gap="md">
              {PERMISSION_GROUPS.map((section) => (
                <Stack key={section.group} gap={6}>
                  <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                    {section.group}
                  </Text>
                  <Group gap="md">
                    {section.items.map((item) => (
                      <Checkbox
                        key={item.key}
                        label={item.label}
                        checked={Boolean(permissions[item.key])}
                        onChange={(e) =>
                          togglePermission(item.key, e.currentTarget.checked)
                        }
                      />
                    ))}
                  </Group>
                </Stack>
              ))}
            </Stack>

            <Group justify="flex-end" mt="md">
              <Button variant="default" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit" loading={saveMutation.isPending}>
                {editingRole ? 'Save changes' : 'Create role'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      <ConfirmModal
        opened={Boolean(deletingRole)}
        onClose={() => setDeletingRole(null)}
        onConfirm={() => {
          if (deletingRole) deleteMutation.mutate(deletingRole);
        }}
        title={
          deletingRole?.deletedAt ? 'Delete role permanently' : 'Archive role'
        }
        message={
          deletingRole?.deletedAt
            ? `Permanently delete role "${deletingRole.name}"? This cannot be undone.`
            : `Archive role "${deletingRole?.name ?? ''}"?`
        }
        confirmLabel={deletingRole?.deletedAt ? 'Delete permanently' : 'Archive'}
        loading={deleteMutation.isPending}
      />
    </Stack>
  );
}
