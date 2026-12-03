import { Group, Text, Title } from '@mantine/core';
import { styled } from '@yak/react';
import type { ReactNode } from 'react';

const HeaderBar = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--mantine-spacing-md);
  padding-bottom: var(--mantine-spacing-md);
  border-bottom: 1px solid var(--mantine-color-default-border);
`;

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <HeaderBar>
      <div>
        <Title order={2} size="h3">
          {title}
        </Title>
        {description && (
          <Text size="sm" c="dimmed" mt={4}>
            {description}
          </Text>
        )}
      </div>
      {actions && <Group gap="sm">{actions}</Group>}
    </HeaderBar>
  );
}
