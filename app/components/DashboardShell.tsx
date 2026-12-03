import {
  ActionIcon,
  AppShell,
  Avatar,
  Burger,
  Group,
  Menu,
  NavLink,
  Stack,
  Text,
  Tooltip,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { styled } from '@yak/react';
import {
  LayoutDashboard,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  ROLE_ANY_PERMISSION,
  USER_ANY_PERMISSION,
} from '@/const/permissions';
import { ROUTES } from '@/const/routes';
import { apiClient } from '@/lib/api-client';
import { getAppName } from '@/lib/env';
import { hasPermission } from '@/lib/permissions';
import type { AuthUser } from '@/types/auth';

const BrandBadge = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: var(--mantine-radius-sm);
  background: var(--mantine-primary-color-filled);
  color: var(--mantine-color-white);
  font-weight: 700;
  font-size: 13px;
`;

const MainContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
`;

const MobileBackdrop = styled.div`
  position: fixed;
  inset: 60px 0 0 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 200;

  @media (min-width: 48em) {
    display: none;
  }
`;

const MobileSidebar = styled.aside`
  position: fixed;
  top: 60px;
  left: 0;
  bottom: 0;
  width: 260px;
  max-width: 85vw;
  background: var(--mantine-color-body);
  border-right: 1px solid var(--mantine-color-default-border);
  padding: var(--mantine-spacing-sm);
  z-index: 201;
  overflow-y: auto;

  @media (min-width: 48em) {
    display: none;
  }
`;

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  permission?: string | string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    to: ROUTES.dashboard.path,
    icon: <LayoutDashboard size={16} />,
  },
  {
    label: 'Users',
    to: ROUTES.users.path,
    icon: <Users size={16} />,
    permission: [...USER_ANY_PERMISSION],
  },
  {
    label: 'Roles',
    to: ROUTES.roles.path,
    icon: <ShieldCheck size={16} />,
    permission: [...ROLE_ANY_PERMISSION],
  },
];

interface DashboardShellProps {
  user: AuthUser;
  children: ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const [mobileOpened, { toggle: toggleMobile, close: closeMobile }] =
    useDisclosure();
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme('light', {
    getInitialValueInEffect: true,
  });
  const location = useLocation();
  const navigate = useNavigate();

  const appName = getAppName();
  const initials = appName
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    hasPermission(user, item.permission),
  );

  useEffect(() => {
    if (!mobileOpened) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') closeMobile();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpened, closeMobile]);

  const navLinks = (
    <Stack gap={4}>
      {visibleNavItems.map((item) => (
        <NavLink
          key={item.to}
          component={Link}
          to={item.to}
          label={item.label}
          leftSection={item.icon}
          active={location.pathname === item.to}
          onClick={closeMobile}
        />
      ))}
    </Stack>
  );

  async function handleLogout() {
    try {
      await apiClient.get('/auth/logout', {
        params: { isRedirect: false },
        skipAuthRefresh: true,
      });
    } catch {
      // Proceed to clear local navigation state even if server session already expired
    } finally {
      notifications.show({
        title: 'Signed out',
        message: 'You have been logged out.',
        color: 'teal',
      });
      navigate(ROUTES.login.path, { replace: true });
    }
  }

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 240,
        breakpoint: 'sm',
        collapsed: { mobile: true },
      }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group gap="sm">
            <Burger
              opened={mobileOpened}
              onClick={toggleMobile}
              hiddenFrom="sm"
              size="sm"
              aria-label="Toggle navigation"
            />
            <Link to={ROUTES.dashboard.path}>
              <Group gap="xs">
                <BrandBadge>{initials || 'AP'}</BrandBadge>
                <Text fw={700} size="sm">
                  {appName}
                </Text>
              </Group>
            </Link>
          </Group>

          <Group gap="sm">
            <Tooltip
              label={
                computedColorScheme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
            >
              <ActionIcon
                variant="default"
                size="lg"
                onClick={() =>
                  setColorScheme(
                    computedColorScheme === 'dark' ? 'light' : 'dark',
                  )
                }
                aria-label="Toggle color scheme"
              >
                {computedColorScheme === 'dark' ? (
                  <Sun size={16} />
                ) : (
                  <Moon size={16} />
                )}
              </ActionIcon>
            </Tooltip>

            <Menu shadow="md" width={210} position="bottom-end">
              <Menu.Target>
                <UnstyledButton>
                  <Group gap="xs">
                    <Avatar
                      src={user.picture ?? undefined}
                      radius="xl"
                      size="sm"
                      color="teal"
                      imageProps={{ referrerPolicy: 'no-referrer' }}
                    >
                      {user.name?.slice(0, 2).toUpperCase()}
                    </Avatar>
                    <Stack gap={0} visibleFrom="xs">
                      <Text size="xs" fw={600} lh={1.2}>
                        {user.name}
                      </Text>
                      <Text size="xs" c="dimmed" lh={1.2}>
                        {user.role?.name ?? 'User'}
                      </Text>
                    </Stack>
                  </Group>
                </UnstyledButton>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Label>{user.email}</Menu.Label>
                <Menu.Divider />
                <Menu.Item
                  color="red"
                  leftSection={<LogOut size={14} />}
                  onClick={handleLogout}
                >
                  Sign out
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm">{navLinks}</AppShell.Navbar>

      {mobileOpened && (
        <>
          <MobileBackdrop onClick={closeMobile} aria-hidden="true" />
          <MobileSidebar aria-label="Mobile navigation">
            {navLinks}
          </MobileSidebar>
        </>
      )}

      <AppShell.Main>
        <MainContent>{children}</MainContent>
      </AppShell.Main>
    </AppShell>
  );
}
