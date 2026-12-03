import { Paper, Stack, Text, Title } from '@mantine/core';
import { styled } from '@yak/react';
import { Outlet } from 'react-router';
import type { Route } from './+types/layout';
import { getAppName } from '@/lib/env';
import { requireGuest } from '@/services/auth.server';

const AuthBackdrop = styled.main`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--mantine-spacing-lg);
  background: var(--mantine-color-body);
`;

const AuthContainer = styled.div`
  width: 100%;
  max-width: 420px;
`;

export async function loader({ request }: Route.LoaderArgs) {
  return await requireGuest(request);
}

export default function AuthLayout() {
  const appName = getAppName();

  return (
    <AuthBackdrop>
      <AuthContainer>
        <Stack gap="lg">
          <Stack gap={4} align="center">
            <Title order={2}>{appName}</Title>
            <Text size="sm" c="dimmed">
              Secure account portal
            </Text>
          </Stack>
          <Paper withBorder shadow="sm" p="xl" radius="md">
            <Outlet />
          </Paper>
        </Stack>
      </AuthContainer>
    </AuthBackdrop>
  );
}
