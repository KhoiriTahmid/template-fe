import {
  ActionIcon,
  CloseButton,
  Group,
  Pagination,
  Paper,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { useDebouncedCallback } from '@mantine/hooks';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { styled } from '@yak/react';
import { RefreshCw, Search } from 'lucide-react';
import { memo, useEffect, useState, type ReactNode } from 'react';
import type { ListStatus } from '@/types/api';

interface DebouncedSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  delay?: number;
}

const DebouncedSearchInput = memo(function DebouncedSearchInput({
  value,
  onChange,
  placeholder,
  delay = 450,
}: DebouncedSearchInputProps) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const debouncedOnChange = useDebouncedCallback((next: string) => {
    onChange(next);
  }, delay);

  function handleChange(next: string) {
    setLocalValue(next);
    debouncedOnChange(next);
  }

  function handleClear() {
    setLocalValue('');
    debouncedOnChange.cancel();
    onChange('');
  }

  return (
    <TextInput
      value={localValue}
      onChange={(e) => handleChange(e.currentTarget.value)}
      placeholder={placeholder}
      leftSection={<Search size={15} />}
      rightSection={
        localValue ? (
          <CloseButton
            size="sm"
            onClick={handleClear}
            aria-label="Clear search"
          />
        ) : null
      }
      w={260}
      size="sm"
    />
  );
});

const TableCard = styled.div`
  background: var(--mantine-color-body);
  border: 1px solid var(--mantine-color-default-border);
  border-radius: var(--mantine-radius-md);
  overflow: hidden;
`;

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--mantine-spacing-sm);
  padding: var(--mantine-spacing-md);
  border-bottom: 1px solid var(--mantine-color-default-border);
`;

const FooterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--mantine-spacing-sm);
  padding: var(--mantine-spacing-sm) var(--mantine-spacing-md);
  border-top: 1px solid var(--mantine-color-default-border);
`;

export interface DataTableProps<TData> {
  columns: ColumnDef<TData, any>[];
  data: TData[];
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  search?: string;
  onSearchChange?: (search: string) => void;
  searchPlaceholder?: string;
  status?: ListStatus;
  onStatusChange?: (status: ListStatus) => void;
  loading?: boolean;
  onRefresh?: () => void;
  emptyMessage?: string;
  toolbarExtra?: ReactNode;
}

export function DataTable<TData>({
  columns,
  data,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  search = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  status,
  onStatusChange,
  loading = false,
  onRefresh,
  emptyMessage = 'No records found.',
  toolbarExtra,
}: DataTableProps<TData>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  });

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRow = Math.min(page * pageSize, total);

  return (
    <TableCard>
      {(onSearchChange || onStatusChange || onRefresh || toolbarExtra) && (
        <Toolbar>
          <Group gap="sm" wrap="wrap">
            {onSearchChange && (
              <DebouncedSearchInput
                value={search}
                onChange={onSearchChange}
                placeholder={searchPlaceholder}
              />
            )}
            {onStatusChange && (
              <Select
                size="sm"
                w={140}
                value={status ?? 'active'}
                onChange={(val) => {
                  if (val) onStatusChange(val as ListStatus);
                }}
                data={[
                  { value: 'active', label: 'Active' },
                  { value: 'archive', label: 'Archived' },
                  { value: 'all', label: 'All' },
                ]}
              />
            )}
          </Group>

          <Group gap="sm">
            {toolbarExtra}
            {onRefresh && (
              <Tooltip label="Refresh">
                <ActionIcon
                  variant="default"
                  size="lg"
                  onClick={onRefresh}
                  loading={loading}
                  aria-label="Refresh table"
                >
                  <RefreshCw size={15} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
        </Toolbar>
      )}

      <Table.ScrollContainer minWidth={640}>
        <Table verticalSpacing="sm" horizontalSpacing="md" highlightOnHover>
          <Table.Thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <Table.Tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <Table.Th key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </Table.Th>
                ))}
              </Table.Tr>
            ))}
          </Table.Thead>
          <Table.Tbody>
            {loading ? (
              Array.from({ length: Math.min(pageSize, 5) }).map((_, rowIdx) => (
                <Table.Tr key={`skeleton-${rowIdx}`}>
                  {columns.map((_, colIdx) => (
                    <Table.Td key={`skeleton-${rowIdx}-${colIdx}`}>
                      <Skeleton height={18} radius="sm" />
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <Table.Tr>
                <Table.Td colSpan={columns.length}>
                  <Paper py="xl" bg="transparent">
                    <Stack align="center" gap="xs">
                      <Text size="sm" c="dimmed">
                        {emptyMessage}
                      </Text>
                    </Stack>
                  </Paper>
                </Table.Td>
              </Table.Tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <Table.Tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <Table.Td key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))
            )}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      <FooterBar>
        <Group gap="sm">
          <Text size="xs" c="dimmed">
            Showing {startRow}–{endRow} of {total}
          </Text>
          {onPageSizeChange && (
            <Select
              size="xs"
              w={82}
              value={String(pageSize)}
              onChange={(val) => {
                if (val) onPageSizeChange(Number(val));
              }}
              data={['10', '20', '50']}
            />
          )}
        </Group>

        <Pagination
          size="sm"
          value={page}
          onChange={onPageChange}
          total={totalPages}
        />
      </FooterBar>
    </TableCard>
  );
}
