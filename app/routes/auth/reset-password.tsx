import {
  Alert,
  Anchor,
  Button,
  PasswordInput,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useMutation } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { FormErrorAlert } from '@/components/FormErrorAlert';
import { ROUTES } from '@/const/routes';
import { authApi } from '@/features/auth/auth.api';
import { zodValidate } from '@/lib/zod-validator';
import { buildMeta } from '@/utils/meta';

export const meta = () => buildMeta({ title: 'Reset Password' });

const resetSchema = z
  .object({
    newPassword: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      newPassword: '',
      confirmPassword: '',
    },
    validate: zodValidate(resetSchema),
  });

  const mutation = useMutation({
    mutationFn: (values: { newPassword: string }) =>
      authApi.resetPassword({ token, newPassword: values.newPassword }),
    onSuccess: (res) => {
      notifications.show({
        title: 'Password updated',
        message: res.message,
        color: 'teal',
      });
      navigate(ROUTES.login.path, { replace: true });
    },
  });

  if (!token) {
    return (
      <Stack gap="md">
        <Alert
          color="red"
          variant="light"
          title="Missing token"
          icon={<AlertCircle size={16} />}
        >
          This password reset link is missing a token. Request a new link below.
        </Alert>
        <Button component={Link} to={ROUTES.forgotPassword.path} fullWidth>
          Request new reset link
        </Button>
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      <div>
        <Title order={3}>Set new password</Title>
        <Text size="sm" c="dimmed" mt={4}>
          Choose a strong password for your account.
        </Text>
      </div>

      <FormErrorAlert error={mutation.error} title="Reset failed" />

      <form
        onSubmit={form.onSubmit((values) =>
          mutation.mutate({ newPassword: values.newPassword }),
        )}
      >
        <Stack gap="sm">
          <PasswordInput
            label="New password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            key={form.key('newPassword')}
            {...form.getInputProps('newPassword')}
          />

          <PasswordInput
            label="Confirm password"
            placeholder="Repeat your new password"
            autoComplete="new-password"
            key={form.key('confirmPassword')}
            {...form.getInputProps('confirmPassword')}
          />

          <Button type="submit" fullWidth mt="xs" loading={mutation.isPending}>
            Reset password
          </Button>
        </Stack>
      </form>

      <Text size="xs" c="dimmed" ta="center">
        <Anchor component={Link} to={ROUTES.login.path} size="xs">
          Back to sign in
        </Anchor>
      </Text>
    </Stack>
  );
}
