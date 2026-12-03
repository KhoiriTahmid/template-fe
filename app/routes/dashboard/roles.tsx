import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { ConfirmModal } from '@/components/ConfirmModal';
import { DataTable } from '@/components/DataTable';
import { FormErrorAlert } from '@/components/FormErrorAlert';
import { PageHeader } from '@/components/PageHeader';
import { PermissionGate } from '@/components/PermissionGate';
import { PERMISSIONS } from '@/const/permissions';
import {
  RoleFormModal,
  type RoleFormValues,
} from '@/features/roles/RoleFormModal';
import { rolesApi, rolesQueryKeys } from '@/features/roles/roles.api';
import { useCurrentUser } from '@/routes/dashboard/layout';
import type { ListStatus } from '@/types/api';
import type { Role } from '@/types/auth';
import { buildMeta } from '@/utils/meta';

export const meta = () => buildMeta({ title: 'Roles' });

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

  const handleSearchChange = useCallback((val: string) => {
    setSearch(val);
    setPage(1);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditingRole(null);
  }, []);

  const saveMutation = useMutation({
    mutationFn: async (values: RoleFormValues) => {
      if (editingRole) {
        return await rolesApi.update(editingRole.roleId, {
          name: values.name,
          description: values.description || undefined,
          permissions: values.permissions,
        });
      }

      return await rolesApi.create({
        name: values.name,
        description: values.description || undefined,
        permissions: values.permissions,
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

  const resetSaveError = saveMutation.reset;
  const triggerSave = saveMutation.mutate;
  const triggerRestore = restoreMutation.mutate;

  const openCreateModal = useCallback(() => {
    setEditingRole(null);
    resetSaveError();
    setModalOpen(true);
  }, [resetSaveError]);

  const openEditModal = useCallback(
    (role: Role) => {
      setEditingRole(role);
      resetSaveError();
      setModalOpen(true);
    },
    [resetSaveError],
  );

  const handleSave = useCallback(
    (values: RoleFormValues) => {
      triggerSave(values);
    },
    [triggerSave],
  );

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
                      onClick={() => triggerRestore(item.roleId)}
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
    [currentUser, openEditModal, triggerRestore],
  );

  return (
    <Stack gap="lg">
      <PageHeader
        title="Roles"
        description="Configure RBAC roles and granular permission maps."
        actions={
          <PermissionGate user={currentUser} require={PERMISSIONS.ROLE.CREATE}>
            <Button leftSection={<Plus size={16} />} onClick={openCreateModal}>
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

      <RoleFormModal
        opened={modalOpen}
        editingRole={editingRole}
        loading={saveMutation.isPending}
        error={saveMutation.error}
        onClose={closeModal}
        onSubmit={handleSave}
      />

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
