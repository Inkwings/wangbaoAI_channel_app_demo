import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from 'react';
import type { User, TeamMember, ServiceProvider } from '@/types';
import { recordAgreementAcceptance } from '@/lib/audit-log';
import { useTeam } from '@/hooks/useTeam';

// ───────── 协议版本管理 ─────────
export const CURRENT_AGREEMENT_VERSION = '1.0';
const AGREEMENT_VERSION_KEY_PREFIX = 'xiaozhan_agreement_version_';

function getAgreedVersion(phone: string): string {
  try {
    return localStorage.getItem(AGREEMENT_VERSION_KEY_PREFIX + phone) || '';
  } catch {
    return '';
  }
}

function setAgreedVersion(phone: string, version: string): void {
  try {
    localStorage.setItem(AGREEMENT_VERSION_KEY_PREFIX + phone, version);
  } catch { /* ignore */ }
}

function isAgreementUpdateNeeded(phone: string): boolean {
  const agreed = getAgreedVersion(phone);
  return !!agreed && agreed !== CURRENT_AGREEMENT_VERSION;
}

// ───────── 登录态持久化 ─────────
const SESSION_KEY = 'xiaozhan_session';
const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;
const FIRST_LOGIN_KEY_PREFIX = 'xiaozhan_first_login_done_';

function isPhoneFirstLogin(phone: string): boolean {
  try {
    return localStorage.getItem(FIRST_LOGIN_KEY_PREFIX + phone) !== '1';
  } catch {
    return true;
  }
}

function markPhoneFirstLoginDone(phone: string): void {
  try {
    localStorage.setItem(FIRST_LOGIN_KEY_PREFIX + phone, '1');
  } catch { /* ignore */ }
}

interface StoredSession {
  userId: string;
  realName: string;
  phone: string;
  roles: string[];
  serviceProviderId: string;
  serviceProviderName: string;
  serviceProviderLevel: number;
  status: string;
  lastLoginAt: string;
  createdAt: string;
  lastAccessAt: string;
}

function saveSession(user: User): void {
  const data: StoredSession = {
    userId: user.id,
    realName: user.realName,
    phone: user.phone,
    roles: user.roles,
    serviceProviderId: user.serviceProviderId,
    serviceProviderName: user.serviceProviderName,
    serviceProviderLevel: user.serviceProviderLevel,
    status: user.status,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    lastAccessAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch { /* ignore */ }
}

function tryRestoreSession(): { user: User | null } {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return { user: null };
    const data: StoredSession = JSON.parse(raw);
    const elapsed = Date.now() - new Date(data.lastAccessAt).getTime();
    if (elapsed > SESSION_TTL) {
      clearSession();
      return { user: null };
    }
    const refreshed: StoredSession = { ...data, lastAccessAt: new Date().toISOString() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(refreshed));
    const user: User = {
      id: data.userId,
      phone: data.phone,
      realName: data.realName,
      roles: data.roles,
      serviceProviderId: data.serviceProviderId,
      serviceProviderName: data.serviceProviderName,
      serviceProviderLevel: data.serviceProviderLevel as 1 | 2 | 3,
      status: data.status as User['status'],
      lastLoginAt: data.lastLoginAt,
      createdAt: data.createdAt,
    };
    return { user };
  } catch {
    clearSession();
    return { user: null };
  }
}

export interface AuthCandidate extends User {
  rawRoles: string[];
}

interface LoginResult {
  success: boolean;
  message?: string;
  isFirstLogin?: boolean;
  isAgreementUpdate?: boolean;
  candidates?: AuthCandidate[];
}

// ───────── 手机号维度统一密码 ─────────
const PHONE_PASSWORD_KEY = 'xiaozhan_password';

function getPhonePassword(phone: string): string | undefined {
  try {
    const passwords = JSON.parse(localStorage.getItem(PHONE_PASSWORD_KEY) || '{}');
    return passwords[phone];
  } catch {
    return undefined;
  }
}

function clearPhonePassword(phone: string): void {
  try {
    const passwords = JSON.parse(localStorage.getItem(PHONE_PASSWORD_KEY) || '{}');
    delete passwords[phone];
    localStorage.setItem(PHONE_PASSWORD_KEY, JSON.stringify(passwords));
  } catch { /* ignore */ }
}

export interface ChangePhoneResult {
  success: boolean;
  message?: string;
  isNewPhoneRegistered?: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isFirstLogin: boolean;
  loginCandidates: AuthCandidate[] | null;
  login: (phone: string, password: string) => Promise<LoginResult>;
  smsLogin: (phone: string, code: string) => Promise<LoginResult>;
  sendSmsCode: (phone: string) => Promise<{ success: boolean; message?: string }>;
  selectAccount: (candidate: AuthCandidate) => void;
  clearCandidates: () => void;
  getSwitchCandidates: () => AuthCandidate[];
  switchAccount: (candidate: AuthCandidate) => void;
  resetPassword: (phone: string, code: string, newPassword: string) => Promise<{ success: boolean; message?: string }>;
  acceptAgreement: () => void;
  completeFirstLogin: () => void;
  logout: () => void;
  checkPhoneChange: (oldPhone: string, newPhone: string, code: string) => Promise<ChangePhoneResult>;
  executePhoneMigration: (oldPhone: string, newPhone: string, isNewRegistered: boolean) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const init = useState(tryRestoreSession)[0];
  const [user, setUser] = useState<User | null>(init.user);
  const [isAuthenticated, setIsAuthenticated] = useState(!!init.user);
  const [isFirstLogin, setIsFirstLogin] = useState(false);
  const [loginCandidates, setLoginCandidates] = useState<AuthCandidate[] | null>(null);

  const { teamMembers, serviceProviders } = useTeam();
  const { migratePhoneData } = useTeam();

  const buildTeamMemberCandidate = useCallback((member: TeamMember): AuthCandidate => {
    const provider = serviceProviders.find(p => p.id === member.serviceProviderId);
    return {
      id: member.id,
      phone: member.phone,
      realName: member.realName,
      roles: member.roles,
      serviceProviderId: member.serviceProviderId,
      serviceProviderName: provider?.name || '',
      serviceProviderLevel: provider?.level || 1,
      status: member.status,
      lastLoginAt: member.lastLoginAt,
      createdAt: member.createdAt,
      rawRoles: member.roles,
    };
  }, [serviceProviders]);

  const buildProviderCandidate = useCallback((provider: ServiceProvider): AuthCandidate => {
    return {
      id: provider.id,
      phone: provider.contactPhone,
      realName: provider.contactPerson,
      roles: ['super_admin'],
      serviceProviderId: provider.id,
      serviceProviderName: provider.name,
      serviceProviderLevel: provider.level,
      status: provider.status === 'active' ? 'active' : 'disabled',
      lastLoginAt: '-',
      createdAt: provider.createdAt,
      rawRoles: ['super_admin'],
    };
  }, []);

  const setLoggedInUser = useCallback((candidate: AuthCandidate) => {
    const { rawRoles, ...rest } = candidate;
    setUser(rest);
    setIsAuthenticated(true);
    setLoginCandidates(null);
    saveSession(rest);
  }, []);

  const login = useCallback(async (phone: string, password: string): Promise<LoginResult> => {
    await new Promise(r => setTimeout(r, 500));
    const phoneFirstLogin = isPhoneFirstLogin(phone);
    if (phoneFirstLogin) clearPhonePassword(phone);

    const candidates: AuthCandidate[] = [];
    const phonePassword = getPhonePassword(phone);

    teamMembers.forEach(m => {
      const expectedPassword = phonePassword || m.password;
      if (m.phone === phone && expectedPassword === password && m.status === 'active') {
        candidates.push(buildTeamMemberCandidate(m));
      }
    });

    serviceProviders.forEach(p => {
      const expectedPassword = phonePassword || p.superAdminPassword;
      if (p.contactPhone === phone && expectedPassword === password && p.status === 'active') {
        candidates.push(buildProviderCandidate(p));
      }
    });

    if (candidates.length === 0) {
      const hasAnyAccount =
        teamMembers.some(m => m.phone === phone) ||
        serviceProviders.some(p => p.contactPhone === phone);
      const hasActiveAccount =
        teamMembers.some(m => m.phone === phone && m.status === 'active') ||
        serviceProviders.some(p => p.contactPhone === phone && p.status === 'active');
      if (hasAnyAccount && !hasActiveAccount) {
        return { success: false, message: '该手机号关联的所有账号均已被关停，请联系管理员' };
      }
      return { success: false, message: '手机号或密码错误' };
    }

    if (phoneFirstLogin) {
      return { success: true, isFirstLogin: true, candidates };
    }

    if (isAgreementUpdateNeeded(phone)) {
      return { success: true, isAgreementUpdate: true, candidates };
    }

    if (candidates.length === 1) {
      setLoggedInUser(candidates[0]);
      return { success: true };
    }

    setLoginCandidates(candidates);
    return { success: true, candidates };
  }, [teamMembers, serviceProviders, buildTeamMemberCandidate, buildProviderCandidate, setLoggedInUser]);

  const smsLogin = useCallback(async (phone: string, code: string): Promise<LoginResult> => {
    await new Promise(r => setTimeout(r, 800));
    if (code !== '123456') return { success: false, message: '验证码错误，请重新输入' };

    const candidates: AuthCandidate[] = [];
    teamMembers.forEach(m => {
      if (m.phone === phone && m.status === 'active') candidates.push(buildTeamMemberCandidate(m));
    });
    serviceProviders.forEach(p => {
      if (p.contactPhone === phone && p.status === 'active') candidates.push(buildProviderCandidate(p));
    });

    const dedup = Array.from(new Map(candidates.map(c => [c.id, c])).values());
    if (dedup.length === 0) {
      const hasAnyAccount =
        teamMembers.some(m => m.phone === phone) ||
        serviceProviders.some(p => p.contactPhone === phone);
      const hasActiveAccount =
        teamMembers.some(m => m.phone === phone && m.status === 'active') ||
        serviceProviders.some(p => p.contactPhone === phone && p.status === 'active');
      if (hasAnyAccount && !hasActiveAccount) {
        return { success: false, message: '该手机号关联的所有账号均已被关停，请联系管理员' };
      }
      return { success: false, message: '手机号未注册' };
    }

    if (isPhoneFirstLogin(phone)) {
      return { success: true, isFirstLogin: true, candidates: dedup };
    }

    if (isAgreementUpdateNeeded(phone)) {
      return { success: true, isAgreementUpdate: true, candidates: dedup };
    }

    if (dedup.length === 1) {
      setLoggedInUser(dedup[0]);
      return { success: true };
    }

    setLoginCandidates(dedup);
    return { success: true, candidates: dedup };
  }, [teamMembers, serviceProviders, buildTeamMemberCandidate, buildProviderCandidate, setLoggedInUser]);

  const sendSmsCode = useCallback(async (_phone: string) => {
    await new Promise(r => setTimeout(r, 500));
    return { success: true, message: '验证码已发送：123456' };
  }, []);

  const selectAccount = useCallback((candidate: AuthCandidate) => {
    setLoggedInUser(candidate);
  }, [setLoggedInUser]);

  const clearCandidates = useCallback(() => {
    setLoginCandidates(null);
  }, []);

  const getSwitchCandidates = useCallback((): AuthCandidate[] => {
    if (!user) return [];
    const candidates: AuthCandidate[] = [];
    teamMembers.forEach(m => {
      if (m.phone === user.phone && m.status === 'active' && m.id !== user.id) {
        candidates.push(buildTeamMemberCandidate(m));
      }
    });
    serviceProviders.forEach(p => {
      if (p.contactPhone === user.phone && p.status === 'active' && p.id !== user.id) {
        candidates.push(buildProviderCandidate(p));
      }
    });
    return candidates;
  }, [user, teamMembers, serviceProviders, buildTeamMemberCandidate, buildProviderCandidate]);

  const switchAccount = useCallback((candidate: AuthCandidate) => {
    setLoggedInUser(candidate);
  }, [setLoggedInUser]);

  const resetPassword = useCallback(async (phone: string, code: string, newPassword: string) => {
    await new Promise(r => setTimeout(r, 500));
    if (code !== '123456') return { success: false, message: '验证码错误，请重新输入' };
    const member = teamMembers.find(m => m.phone === phone && m.status === 'active');
    const provider = serviceProviders.find(p => p.contactPhone === phone && p.status === 'active');
    const account = member || provider;
    if (!account) {
      return { success: false, message: '该手机号未绑定任何账号' };
    }
    const currentPassword = getPhonePassword(phone)
      || ('password' in account ? account.password : account.superAdminPassword);
    if (newPassword === currentPassword) {
      return { success: false, message: '新密码不能与旧密码相同' };
    }
    const passwords = JSON.parse(localStorage.getItem(PHONE_PASSWORD_KEY) || '{}');
    passwords[phone] = newPassword;
    localStorage.setItem(PHONE_PASSWORD_KEY, JSON.stringify(passwords));
    return { success: true, message: '密码重置成功' };
  }, [teamMembers, serviceProviders]);

  const acceptAgreement = useCallback(() => {
    if (user) {
      setAgreedVersion(user.phone, CURRENT_AGREEMENT_VERSION);
      recordAgreementAcceptance(user);
    }
  }, [user]);

  const completeFirstLogin = useCallback(() => {
    setUser(prev => {
      if (prev) markPhoneFirstLoginDone(prev.phone);
      return prev;
    });
    setIsFirstLogin(false);
  }, []);

  /** 步骤1：向原手机号发验证码，验证身份并检测新号状态 */
  const checkPhoneChange = useCallback(async (oldPhone: string, newPhone: string, code: string): Promise<ChangePhoneResult> => {
    await new Promise(r => setTimeout(r, 500));
    if (code !== '123456') return { success: false, message: '验证码错误，请重新输入' };
    if (newPhone === oldPhone) return { success: false, message: '新手机号不能与原手机号相同' };
    const isRegistered = teamMembers.some(m => m.phone === newPhone) || serviceProviders.some(p => p.contactPhone === newPhone);
    return { success: true, isNewPhoneRegistered: isRegistered };
  }, [teamMembers, serviceProviders]);

  /** 步骤2：用户确认后执行数据迁移 */
  const executePhoneMigration = useCallback((oldPhone: string, newPhone: string, isNewRegistered: boolean) => {
    migratePhoneData(oldPhone, newPhone);

    const phonePassword = getPhonePassword(oldPhone);
    if (phonePassword && !isNewRegistered) {
      const passwords = JSON.parse(localStorage.getItem(PHONE_PASSWORD_KEY) || '{}');
      passwords[newPhone] = phonePassword;
      localStorage.setItem(PHONE_PASSWORD_KEY, JSON.stringify(passwords));
    }
    clearPhonePassword(oldPhone);

    try {
      if (localStorage.getItem(FIRST_LOGIN_KEY_PREFIX + oldPhone) === '1' && !isNewRegistered) {
        localStorage.setItem(FIRST_LOGIN_KEY_PREFIX + newPhone, '1');
      }
      localStorage.removeItem(FIRST_LOGIN_KEY_PREFIX + oldPhone);
    } catch { /* ignore */ }

    try {
      const ver = localStorage.getItem(AGREEMENT_VERSION_KEY_PREFIX + oldPhone);
      if (ver && !isNewRegistered) {
        localStorage.setItem(AGREEMENT_VERSION_KEY_PREFIX + newPhone, ver);
      }
      localStorage.removeItem(AGREEMENT_VERSION_KEY_PREFIX + oldPhone);
    } catch { /* ignore */ }
  }, [migratePhoneData]);

  const logout = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
    setIsFirstLogin(false);
    setLoginCandidates(null);
    clearSession();
  }, []);

  const value = useMemo(() => ({
    user, isAuthenticated, isFirstLogin, loginCandidates,
    login, smsLogin, sendSmsCode, selectAccount, clearCandidates,
    getSwitchCandidates, switchAccount, resetPassword,
    acceptAgreement, completeFirstLogin, logout,
    checkPhoneChange, executePhoneMigration,
  }), [user, isAuthenticated, isFirstLogin, loginCandidates, login, smsLogin, sendSmsCode, selectAccount, clearCandidates, getSwitchCandidates, switchAccount, resetPassword, acceptAgreement, completeFirstLogin, logout, checkPhoneChange, executePhoneMigration]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
