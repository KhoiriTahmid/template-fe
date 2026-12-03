import {
  Alert,
  Anchor,
  Button,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { z } from 'zod';
import { FormErrorAlert } from '@/components/FormErrorAlert';
import { ROUTES } from '@/const/routes';
import { authApi } from '@/features/auth/auth.api';
import { zodValidate } from '@/lib/zod-validator';
import { buildMeta } from '@/utils/meta';

export const meta = () => buildMeta({ title: 'Sign Up' });

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export default function SignupPage() {
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      name: '',
      email: '',
      password: '',
    },
    validate: zodValidate(signupSchema),
  });

  const signupMutation = useMutation({
    mutationFn: authApi.signUpByEmail,
    onSuccess: (_data, variables) => {
      setRegisteredEmail(variables.email);
    },
  });

  const resendMutation = useMutation({
    mutationFn: authApi.resendVerification,
    onSuccess: (res) => {
      notifications.show({
        title: 'Verification email sent',
        message: res.message,
        color: 'teal',
      });
    },
  });

  if (registeredEmail) {
    return (
      <Stack gap="md">
        <Alert
          color="teal"
          variant="light"
          title="Check your inbox"
          icon={<CheckCircle2 size={16} />}
        >
          We sent a verification link to <strong>{registeredEmail}</strong>.
          Verify your email before signing in.
        </Alert>

        <FormErrorAlert error={resendMutation.error} />

        <Button
          variant="light"
          fullWidth
          loading={resendMutation.isPending}
          onClick={() => resendMutation.mutate(registeredEmail)}
        >
          Resend verification email
        </Button>

        <Text size="xs" c="dimmed" ta="center">
          Already verified?{' '}
          <Anchor component={Link} to={ROUTES.login.path} size="xs">
            Sign in
          </Anchor>
        </Text>
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      <div>
        <Title order={3}>Create an account</Title>
        <Text size="sm" c="dimmed" mt={4}>
          Sign up with your email address to get started.
        </Text>
      </div>

      <FormErrorAlert error={signupMutation.error} title="Registration failed" />

      <form
        onSubmit={form.onSubmit((values) => signupMutation.mutate(values))}
      >
        <Stack gap="sm">
          <TextInput
            label="Full name"
            placeholder="Jane Doe"
            autoComplete="name"
            key={form.key('name')}
            {...form.getInputProps('name')}
          />

          <TextInput
            label="Email"
            placeholder="jane@example.com"
            autoComplete="email"
            key={form.key('email')}
            {...form.getInputProps('email')}
          />

          <PasswordInput
            label="Password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            key={form.key('password')}
            {...form.getInputProps('password')}
          />

          <Button
            type="submit"
            fullWidth
            mt="xs"
            loading={signupMutation.isPending}
          >
            Create account
          </Button>
        </Stack>
      </form>

      <Text size="xs" c="dimmed" ta="center">
        Already have an account?{' '}
        <Anchor component={Link} to={ROUTES.login.path} size="xs">
          Sign in
        </Anchor>
      </Text>
    </Stack>
  );
}
