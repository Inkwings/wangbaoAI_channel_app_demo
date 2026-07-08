import { agreementConfig } from '@/config/agreement';

export interface AgreementAuditLog {
  id: string;
  userId: string;
  realName: string;
  phone?: string;
  action: 'AGREEMENT_ACCEPTED';
  agreementVersion: string;
  agreementTitle: string;
  timestamp: string;
  userAgent: string;
  platform: string;
  language: string;
  screenResolution: string;
}

const STORAGE_KEY = 'xiaozhan_agreement_audit_logs';

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function recordAgreementAcceptance(user: {
  id: string;
  realName: string;
  phone?: string;
}): AgreementAuditLog {
  const log: AgreementAuditLog = {
    id: generateId(),
    userId: user.id,
    realName: user.realName,
    phone: user.phone,
    action: 'AGREEMENT_ACCEPTED',
    agreementVersion: agreementConfig.version,
    agreementTitle: agreementConfig.title,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    screenResolution: `${window.screen.width}x${window.screen.height}`,
  };

  // Persist to localStorage as demo evidence store
  const existing = getAgreementAuditLogs();
  const updated = [log, ...existing];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('[AuditLog] Failed to persist agreement log:', e);
  }

  // Also emit to console for dev visibility
  console.log('[AuditLog] AGREEMENT_ACCEPTED', log);

  return log;
}

export function getAgreementAuditLogs(): AgreementAuditLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AgreementAuditLog[]) : [];
  } catch (e) {
    console.error('[AuditLog] Failed to read agreement logs:', e);
    return [];
  }
}

export function exportAgreementAuditLogs(): string {
  return JSON.stringify(getAgreementAuditLogs(), null, 2);
}

export function downloadAgreementAuditLogs(): void {
  const blob = new Blob([exportAgreementAuditLogs()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `agreement-audit-logs-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
