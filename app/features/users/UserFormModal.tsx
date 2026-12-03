import {
  Button,
  Group,
  Modal,
  PasswordInput,
  Select,
  Stack,
  TextInput,
} from '@mantine/core';
import { memo, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { FormErrorAlert } from '@/components/FormErrorAlert';
import type { AuthUser } from '@/types/auth';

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

export interface UserFormValues {
  name: string;
  email: string;
  password: string;
  roleId: string;
}

interface UserFormModalProps {
  opened: boolean;
  editingUser: AuthUser | null;
  roleOptions: { value: string; label: string }[];
  loading: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: UserFormValues) => void;
}

interface UserFormBodyProps {
  editingUser: AuthUser | null;
  roleOptions: { value: string; label: string }[];
  loading: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: UserFormValues) => void;
}

function UserFormBody({
  editingUser,
  roleOptions,
  loading,
  error,
  onClose,
  onSubmit,
}: UserFormBodyProps) {
  const [roleId, setRoleId] = useState<string>(editingUser?.roleId ?? '');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const values: UserFormValues = {
      name: String(fd.get('name') ?? ''),
      email: String(fd.get('email') ?? ''),
      password: String(fd.get('password') ?? ''),
      roleId,
    };

    const schema = editingUser ? editUserSchema : createUserSchema;
    const parsed = schema.safeParse(values);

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

    setFieldErrors({});
    onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="sm">
        <FormErrorAlert error={error} />

        <TextInput
          name="name"
          label="Full name"
          placeholder="Jane Doe"
          defaultValue={editingUser?.name ?? ''}
          error={fieldErrors.name}
          withAsterisk
        />

        <TextInput
          name="email"
          label="Email"
          placeholder="jane@example.com"
          defaultValue={editingUser?.email ?? ''}
          error={fieldErrors.email}
          withAsterisk
        />

        {!editingUser && (
          <PasswordInput
            name="password"
            label="Password"
            placeholder="Minimum 8 characters"
            defaultValue=""
            error={fieldErrors.password}
            withAsterisk
          />
        )}

        <Select
          label="Role"
          placeholder="Select a role"
          data={roleOptions}
          value={roleId || null}
          onChange={(val) => setRoleId(val ?? '')}
          clearable
        />

        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {editingUser ? 'Save changes' : 'Create user'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export const UserFormModal = memo(function UserFormModal({
  opened,
  editingUser,
  roleOptions,
  loading,
  error,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={editingUser ? 'Edit User' : 'Create User'}
      centered
    >
      {opened && (
        <UserFormBody
          key={editingUser?.userId ?? 'create'}
          editingUser={editingUser}
          roleOptions={roleOptions}
          loading={loading}
          error={error}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Modal>
  );
});
