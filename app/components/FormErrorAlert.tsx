import { Alert, List, Text } from '@mantine/core';
import { AlertCircle } from 'lucide-react';
import { ApiError } from '@/lib/api-client';

interface FormErrorAlertProps {
  error: unknown;
  title?: string;
}

export function FormErrorAlert({
  error,
  title = 'Request failed',
}: FormErrorAlertProps) {
  if (!error) return null;

  const message =
    error instanceof Error ? error.message : 'An unexpected error occurred.';
  const details = error instanceof ApiError ? error.errors : [];

  return (
    <Alert
      color="red"
      variant="light"
      title={title}
      icon={<AlertCircle size={16} />}
    >
      <Text size="sm">{message}</Text>
      {details.length > 0 && (
        <List size="xs" mt="xs" spacing={4}>
          {details.map((item, idx) => (
            <List.Item key={`${item}-${idx}`}>{item}</List.Item>
          ))}
        </List>
      )}
    </Alert>
  );
}
