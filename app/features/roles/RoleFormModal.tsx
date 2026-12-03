import {
  Button,
  Checkbox,
  Divider,
  Group,
  Modal,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core';
import { memo, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { FormErrorAlert } from '@/components/FormErrorAlert';
import { PERMISSION_GROUPS } from '@/const/permissions';
import type { PermissionMap, Role } from '@/types/auth';

const roleSchema = z.object({
  name: z.string().trim().min(2, 'Role name is required'),
  description: z.string().optional(),
});

export interface RoleFormValues {
  name: string;
  description: string;
  permissions: PermissionMap;
}

interface RoleFormModalProps {
  opened: boolean;
  editingRole: Role | null;
  loading: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: RoleFormValues) => void;
}

interface RoleFormBodyProps {
  editingRole: Role | null;
  loading: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: RoleFormValues) => void;
}

function RoleFormBody({
  editingRole,
  loading,
  error,
  onClose,
  onSubmit,
}: RoleFormBodyProps) {
  const [permissions, setPermissions] = useState<PermissionMap>(() => ({
    ...(editingRole?.permissions ?? {}),
  }));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function togglePermission(key: string, checked: boolean) {
    setPermissions((prev) => ({ ...prev, [key]: checked }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') ?? '');
    const description = String(fd.get('description') ?? '');

    const parsed = roleSchema.safeParse({ name, description });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const path = issue.path.join('.');
        if (path && !nextErrors[path]) {
          nextErrors[path] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    const cleanedPermissions: PermissionMap = {};
    for (const [key, enabled] of Object.entries(permissions)) {
      if (enabled) cleanedPermissions[key] = true;
    }

    setFieldErrors({});
    onSubmit({
      name: parsed.data.name,
      description: parsed.data.description ?? '',
      permissions: cleanedPermissions,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="sm">
        <FormErrorAlert error={error} />

        <TextInput
          name="name"
          label="Role name"
          placeholder="Manager"
          defaultValue={editingRole?.name ?? ''}
          error={fieldErrors.name}
          withAsterisk
        />

        <Textarea
          name="description"
          label="Description"
          placeholder="Optional summary of this role"
          defaultValue={editingRole?.description ?? ''}
          error={fieldErrors.description}
          minRows={2}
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
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {editingRole ? 'Save changes' : 'Create role'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export const RoleFormModal = memo(function RoleFormModal({
  opened,
  editingRole,
  loading,
  error,
  onClose,
  onSubmit,
}: RoleFormModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={editingRole ? 'Edit Role' : 'Create Role'}
      size="lg"
      centered
    >
      {opened && (
        <RoleFormBody
          key={editingRole?.roleId ?? 'create'}
          editingRole={editingRole}
          loading={loading}
          error={error}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Modal>
  );
});
