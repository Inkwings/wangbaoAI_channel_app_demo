import { createContext, useContext, useState, useCallback } from 'react';
import { mockTeamMembers, mockServiceProviders, mockSubProviders, mockCurrentUser } from '@/lib/mock-data';
import type { TeamMember, TeamMemberStatus, ServiceProvider } from '@/types';

export interface CreateSubProviderForm {
  name: string;
  contactPerson: string;
  contactPhone: string;
  email: string;
  province?: string;
  city?: string;
  district?: string;
  remark: string;
  workbenchModules?: import('@/types').WorkbenchModuleConfig;
  devicePermissions?: import('@/types').DevicePermissionsConfig;
}

export interface CreateTeamMemberForm {
  realName: string;
  password: string;
  phone: string;
  roles: string[];
}

interface TeamContextValue {
  teamMembers: TeamMember[];
  serviceProviders: ServiceProvider[];
  currentProviderId: string;
  currentProviderLevel: number;
  addSubProvider: (form: CreateSubProviderForm) => ServiceProvider | null;
  updateServiceProvider: (id: string, data: Partial<ServiceProvider>) => void;
  getServiceProviderById: (id: string) => ServiceProvider | null;
  getSubProviders: () => ServiceProvider[];
  getTeamMemberById: (id: string) => TeamMember | null;
  getTeamMembersByProviderId: (providerId: string) => TeamMember[];
  addTeamMember: (form: CreateTeamMemberForm) => TeamMember;
  updateTeamMember: (id: string, data: Partial<TeamMember>) => void;
  toggleTeamMemberStatus: (id: string, nextStatus: TeamMemberStatus) => void;
  migratePhoneData: (oldPhone: string, newPhone: string) => void;
}

const TeamContext = createContext<TeamContextValue | null>(null);

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(mockTeamMembers);
  const [serviceProviders, setServiceProviders] = useState<ServiceProvider[]>([...mockServiceProviders, ...mockSubProviders]);

  const currentProviderId = mockCurrentUser.serviceProviderId;
  const currentProviderLevel = mockCurrentUser.serviceProviderLevel;

  const addSubProvider = useCallback((form: CreateSubProviderForm) => {
    // 同上级服务商下服务商名称唯一性校验
    const existingNames = serviceProviders
      .filter(p => p.parentId === currentProviderId)
      .map(p => p.name);
    if (existingNames.includes(form.name)) {
      return null; // 重复名称，调用方负责 toast 提示
    }

    const newLevel = Math.min(currentProviderLevel + 1, 3) as 2 | 3;
    const newProviderId = `sp-${Date.now()}`;
    const newProvider: ServiceProvider = {
      id: newProviderId,
      name: form.name,
      level: newLevel,
      parentId: currentProviderId,
      contactPerson: form.contactPerson,
      contactPhone: form.contactPhone,
      superAdminPassword: form.contactPhone.slice(-6),
      accountExpiredAt: null,
      email: form.email,
      province: form.province || '',
      city: form.city || '',
      district: form.district || '',
      relatedFubeiAgentId: '',
      relatedFubeiAgentName: '',
      remark: form.remark,
      status: 'auditing',
      deviceCount: 0,
      merchantCount: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      workbenchModules: form.workbenchModules,
      devicePermissions: form.devicePermissions,
    };
    setServiceProviders(prev => [...prev, newProvider]);
    return newProvider;
  }, [currentProviderId, currentProviderLevel, serviceProviders]);

  const getServiceProviderById = useCallback((id: string) => {
    return serviceProviders.find(p => p.id === id) || null;
  }, [serviceProviders]);

  const getSubProviders = useCallback(() => {
    return serviceProviders.filter(p => p.parentId === currentProviderId);
  }, [serviceProviders, currentProviderId]);

  const getTeamMemberById = useCallback((id: string) => {
    return teamMembers.find(m => m.id === id) || null;
  }, [teamMembers]);

  const getTeamMembersByProviderId = useCallback((providerId: string) => {
    return teamMembers.filter(m => m.serviceProviderId === providerId);
  }, [teamMembers]);

  const addTeamMember = useCallback((form: CreateTeamMemberForm) => {
    const newMemberId = `tm-${Date.now()}`;
    const newMember: TeamMember = {
      id: newMemberId,
      realName: form.realName,
      password: form.password,
      phone: form.phone,
      roles: form.roles,
      serviceProviderId: currentProviderId,
      status: 'active',
      lastLoginAt: '-',
      createdAt: new Date().toISOString().slice(0, 10),
      realNameAuthStatus: 'unverified',
    };
    setTeamMembers(prev => [...prev, newMember]);
    return newMember;
  }, [currentProviderId]);

  const updateTeamMember = useCallback((id: string, data: Partial<TeamMember>) => {
    setTeamMembers(prev => prev.map(m => (m.id === id ? { ...m, ...data } : m)));
  }, []);

  const toggleTeamMemberStatus = useCallback((id: string, nextStatus: TeamMemberStatus) => {
    setTeamMembers(prev => prev.map(m => (m.id === id ? { ...m, status: nextStatus } : m)));
  }, []);

  const updateServiceProvider = useCallback((id: string, data: Partial<ServiceProvider>) => {
    setServiceProviders(prev => prev.map(p => (p.id === id ? { ...p, ...data } : p)));
  }, []);

  const migratePhoneData = useCallback((oldPhone: string, newPhone: string) => {
    setTeamMembers(prev => prev.map(m => (m.phone === oldPhone ? { ...m, phone: newPhone } : m)));
    setServiceProviders(prev => prev.map(p => (p.contactPhone === oldPhone ? { ...p, contactPhone: newPhone } : p)));
  }, []);

  return (
    <TeamContext.Provider value={{
      teamMembers,
      serviceProviders,
      currentProviderId,
      currentProviderLevel,
      addSubProvider,
      updateServiceProvider,
      getServiceProviderById,
      getSubProviders,
      getTeamMemberById,
      getTeamMembersByProviderId,
      addTeamMember,
      updateTeamMember,
      toggleTeamMemberStatus,
      migratePhoneData,
    }}>
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error('useTeam must be used within TeamProvider');
  return ctx;
}
