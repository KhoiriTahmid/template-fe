import { describe, expect, it } from 'vitest';
import { hasPermission } from '@/lib/permissions';

describe('hasPermission', () => {
  it('returns true when no permission is required', () => {
    expect(hasPermission(null, undefined)).toBe(true);
    expect(hasPermission(null, [])).toBe(true);
  });

  it('grants everything when FULL_ACCESS is true', () => {
    const admin = { role: { permissions: { FULL_ACCESS: true } } };
    expect(hasPermission(admin, 'USER.DELETE')).toBe(true);
    expect(hasPermission(admin, ['ROLE.CREATE', 'ANY.THING'])).toBe(true);
  });

  it('checks single and array (OR) permissions accurately', () => {
    const staff = {
      role: {
        permissions: {
          'USER.LIST': true,
          'USER.DELETE': false,
        },
      },
    };

    expect(hasPermission(staff, 'USER.LIST')).toBe(true);
    expect(hasPermission(staff, 'USER.DELETE')).toBe(false);
    expect(hasPermission(staff, ['USER.CREATE', 'USER.LIST'])).toBe(true);
    expect(hasPermission(staff, ['ROLE.CREATE', 'ROLE.DELETE'])).toBe(false);
  });
});
