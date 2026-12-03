import {
  Alert,
  Anchor,
  Button,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router';
import { z } from 'zod';
import { FormErrorAlert } from '@/components/FormErrorAlert';
import { ROUTES } from '@/const/routes';
import { authApi } from '@/features/auth/auth.api';
import { zodValidate } from '@/lib/zod-validator';
import { buildMeta } from '@/utils/meta';

export const meta = () => buildMeta({ title: 'Forgot Password' });

const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export default function ForgotPasswordPage() {
  const form = useForm({
    mode: 'uncontrolled',
    initialValues: { email: '' },
    validate: zodValidate(forgotSchema),
  });

  const mutation = useMutation({
    mutationFn: (values: { email: string }) =>
      authApi.forgotPassword(values.email),
  });

  return (
    <Stack gap="md">
      <div>
        <Title order={3}>Forgot password</Title>
        <Text size="sm" c="dimmed" mt={4}>
          Enter your email and we will send you a password reset link.
        </Text>
      </div>

      {mutation.isSuccess ? (
        <Alert
          color="teal"
          variant="light"
          title="Reset link sent"
          icon={<CheckCircle2 size={16} />}
        >
          {mutation.data.message}
        </Alert>
      ) : (
        <>
          <FormErrorAlert error={mutation.error} />
          <form onSubmit={form.onSubmit((values) => mutation.mutate(values))}>
            <Stack gap="sm">
              <TextInput
                label="Email"
                placeholder="admin@gmail.com"
                autoComplete="email"
                key={form.key('email')}
                {...form.getInputProps('email')}
              />
              <Button
                type="submit"
                fullWidth
                mt="xs"
                loading={mutation.isPending}
              >
                Send reset link
              </Button>
            </Stack>
          </form>
        </>
      )}

      <Text size="xs" c="dimmed" ta="center">
        Remembered your password?{' '}
        <Anchor component={Link} to={ROUTES.login.path} size="xs">
          Back to sign in
        </Anchor>
      </Text>
    </Stack>
  );
}
