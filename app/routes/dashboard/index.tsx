import { Badge, Button, Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { styled } from '@yak/react';
import { ArrowRight, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router';
import { PageHeader } from '@/components/PageHeader';
import { PermissionGate } from '@/components/PermissionGate';
import {
  ROLE_ANY_PERMISSION,
  USER_ANY_PERMISSION,
} from '@/const/permissions';
import { ROUTES } from '@/const/routes';
import { getUserPermissions } from '@/lib/permissions';
import { useCurrentUser } from '@/routes/dashboard/layout';
import { buildMeta } from '@/utils/meta';

export const meta = () => buildMeta({ title: 'Dashboard' });

const SurfaceCard = styled.section`
  padding: var(--mantine-spacing-lg);
  border-radius: var(--mantine-radius-md);
  border: 1px solid var(--mantine-color-default-border);
  background: var(--mantine-color-body);
`;

export default function DashboardIndexPage() {
  const user = useCurrentUser();
  const activePermissions = Object.entries(getUserPermissions(user))
    .filter(([, enabled]) => enabled)
    .map(([key]) => key);

  return (
    <Stack gap="lg">
      <PageHeader
        title={`Welcome, ${user.name}`}
        description="Starter workspace connected to template-be-nest."
      />

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <SurfaceCard>
          <Stack gap="xs">
            <Text size="xs" fw={700} tt="uppercase" c="dimmed">
              Account
            </Text>
            <Text fw={600} size="lg">
              {user.email}
            </Text>
            <Group gap="xs">
              <Badge variant="light" color="teal">
                {user.role?.name ?? 'User'}
              </Badge>
              {user.isEmailVerified && (
                <Badge variant="outline" color="green">
                  Verified
                </Badge>
              )}
            </Group>
          </Stack>
        </SurfaceCard>

        <SurfaceCard>
          <Stack gap="xs">
            <Text size="xs" fw={700} tt="uppercase" c="dimmed">
              Active Permissions ({activePermissions.length})
            </Text>
            {activePermissions.length === 0 ? (
              <Text size="sm" c="dimmed">
                No elevated permissions assigned.
              </Text>
            ) : (
              <Group gap={6}>
                {activePermissions.map((perm) => (
                  <Badge key={perm} size="sm" variant="default">
                    {perm}
                  </Badge>
                ))}
              </Group>
            )}
          </Stack>
        </SurfaceCard>
      </SimpleGrid>

      <SurfaceCard>
        <Stack gap="md">
          <Text fw={600}>Quick Access</Text>
          <Group gap="sm">
            <PermissionGate user={user} require={[...USER_ANY_PERMISSION]}>
              <Button
                component={Link}
                to={ROUTES.users.path}
                variant="light"
                leftSection={<Users size={16} />}
                rightSection={<ArrowRight size={14} />}
              >
                Manage Users
              </Button>
            </PermissionGate>

            <PermissionGate user={user} require={[...ROLE_ANY_PERMISSION]}>
              <Button
                component={Link}
                to={ROUTES.roles.path}
                variant="light"
                leftSection={<ShieldCheck size={16} />}
                rightSection={<ArrowRight size={14} />}
              >
                Manage Roles
              </Button>
            </PermissionGate>
          </Group>
        </Stack>
      </SurfaceCard>
    </Stack>
  );
}
