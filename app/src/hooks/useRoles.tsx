import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { mockRoles } from '@/lib/mock-data';
import type { Role } from '@/types';

interface RolesContextValue {
  roles: Role[];
  addRole: (data: Omit<Role, 'id' | 'createdAt'>) => Role;
  updateRole: (id: string, data: Partial<Role>) => void;
  getRoleById: (id: string) => Role | undefined;
  hasPermission: (userRoleCodes: string[], permissionCode: string) => boolean;
}

const RolesContext = createContext<RolesContextValue | null>(null);

export function RolesProvider({ children }: { children: React.ReactNode }) {
  const [roles, setRoles] = useState<Role[]>(mockRoles);

  const addRole = useCallback((data: Omit<Role, 'id' | 'createdAt'>) => {
    const newRole: Role = {
      ...data,
      id: `role-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setRoles(prev => [...prev, newRole]);
    return newRole;
  }, []);

  const updateRole = useCallback((id: string, data: Partial<Role>) => {
    setRoles(prev => prev.map(r => (r.id === id ? { ...r, ...data } : r)));
  }, []);

  const getRoleById = useCallback((id: string) => {
    return roles.find(r => r.id === id);
  }, [roles]);

  const hasPermission = useCallback((userRoleCodes: string[], permissionCode: string) => {
    return roles
      .filter(r => userRoleCodes.includes(r.code))
      .some(r => r.permissions.includes(permissionCode) || r.dataPermissions.includes(permissionCode));
  }, [roles]);

  const value = useMemo(() => ({
    roles,
    addRole,
    updateRole,
    getRoleById,
    hasPermission,
  }), [roles, addRole, updateRole, getRoleById, hasPermission]);

  return (
    <RolesContext.Provider value={value}>
      {children}
    </RolesContext.Provider>
  );
}

export function useRoles() {
  const ctx = useContext(RolesContext);
  if (!ctx) throw new Error('useRoles must be used within RolesProvider');
  return ctx;
}
