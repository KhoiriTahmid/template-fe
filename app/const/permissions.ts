export const PERMISSIONS = {
  FULL_ACCESS: 'FULL_ACCESS',
  USER: {
    LIST: 'USER.LIST',
    DETAIL: 'USER.DETAIL',
    CREATE: 'USER.CREATE',
    UPDATE: 'USER.UPDATE',
    DELETE: 'USER.DELETE',
  },
  ROLE: {
    LIST: 'ROLE.LIST',
    DETAIL: 'ROLE.DETAIL',
    CREATE: 'ROLE.CREATE',
    UPDATE: 'ROLE.UPDATE',
    DELETE: 'ROLE.DELETE',
  },
} as const;

export const USER_ANY_PERMISSION = Object.values(PERMISSIONS.USER);
export const ROLE_ANY_PERMISSION = Object.values(PERMISSIONS.ROLE);

export const PERMISSION_GROUPS = [
  {
    group: 'System',
    items: [{ key: PERMISSIONS.FULL_ACCESS, label: 'Full Access (Super Admin)' }],
  },
  {
    group: 'Users',
    items: [
      { key: PERMISSIONS.USER.LIST, label: 'List Users' },
      { key: PERMISSIONS.USER.DETAIL, label: 'View User Detail' },
      { key: PERMISSIONS.USER.CREATE, label: 'Create User' },
      { key: PERMISSIONS.USER.UPDATE, label: 'Update User' },
      { key: PERMISSIONS.USER.DELETE, label: 'Delete / Restore User' },
    ],
  },
  {
    group: 'Roles',
    items: [
      { key: PERMISSIONS.ROLE.LIST, label: 'List Roles' },
      { key: PERMISSIONS.ROLE.DETAIL, label: 'View Role Detail' },
      { key: PERMISSIONS.ROLE.CREATE, label: 'Create Role' },
      { key: PERMISSIONS.ROLE.UPDATE, label: 'Update Role' },
      { key: PERMISSIONS.ROLE.DELETE, label: 'Delete / Restore Role' },
    ],
  },
] as const;
