import {
  Anchor,
  Button,
  Divider,
  Group,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { FormErrorAlert } from '@/components/FormErrorAlert';
import { ROUTES } from '@/const/routes';
import { authApi } from '@/features/auth/auth.api';
import { zodValidate } from '@/lib/zod-validator';
import { buildMeta } from '@/utils/meta';

export const meta = () => buildMeta({ title: 'Sign In' });

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const safeRedirect =
    returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//')
      ? returnTo
      : ROUTES.dashboard.path;

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      email: '',
      password: '',
    },
    validate: zodValidate(loginSchema),
  });

  const loginMutation = useMutation({
    mutationFn: authApi.signInByEmail,
    onSuccess: () => {
      notifications.show({
        title: 'Welcome back',
        message: 'You are now signed in.',
        color: 'teal',
      });
      navigate(safeRedirect, { replace: true });
    },
  });

  return (
    <Stack gap="md">
      <div>
        <Title order={3}>Sign in</Title>
        <Text size="sm" c="dimmed" mt={4}>
          Enter your credentials to access your workspace.
        </Text>
      </div>

      <FormErrorAlert error={loginMutation.error} title="Sign in failed" />

      <form
        onSubmit={form.onSubmit((values) => loginMutation.mutate(values))}
      >
        <Stack gap="sm">
          <TextInput
            label="Email"
            placeholder="admin@gmail.com"
            autoComplete="email"
            key={form.key('email')}
            {...form.getInputProps('email')}
          />

          <PasswordInput
            label="Password"
            placeholder="Your password"
            autoComplete="current-password"
            key={form.key('password')}
            {...form.getInputProps('password')}
          />

          <Group justify="flex-end">
            <Anchor
              component={Link}
              to={ROUTES.forgotPassword.path}
              size="xs"
            >
              Forgot password?
            </Anchor>
          </Group>

          <Button type="submit" fullWidth loading={loginMutation.isPending}>
            Sign in
          </Button>
        </Stack>
      </form>

      <Divider label="or" labelPosition="center" />

      <Button
        component="a"
        href={authApi.getGoogleAuthUrl()}
        variant="default"
        fullWidth
      >
        Continue with Google
      </Button>

      <Text size="xs" c="dimmed" ta="center">
        Don&apos;t have an account?{' '}
        <Anchor component={Link} to={ROUTES.signup.path} size="xs">
          Create one
        </Anchor>
      </Text>
    </Stack>
  );
}
