import type { AuthCandidate } from '@/hooks/useAuth'
import { Building2, User } from 'lucide-react'

const ROLE_LABELS: Record<string, string> = {
  super_admin: '超级管理员',
  operator: '业务员',
  finance: '财务',
  admin: '管理员',
}

function getRoleLabels(roleCodes: string[]): string {
  return roleCodes.map(c => ROLE_LABELS[c] || c).join('、')
}

export default function AccountSheet({
  candidates,
  open,
  onSelect,
  onClose,
}: {
  candidates: AuthCandidate[]
  open: boolean
  onSelect: (c: AuthCandidate) => void
  onClose: () => void
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40 animate-fade-in" onClick={onClose}>
      <div
        className="bg-white rounded-t-2xl max-h-[70%] flex flex-col animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <span className="text-base font-semibold">选择登录账号</span>
          <button onClick={onClose} className="text-gray-500 text-sm">关闭</button>
        </div>
        <div className="overflow-y-auto p-4 space-y-3">
          {candidates.map(c => (
            <button
              key={c.id}
              onClick={() => onSelect(c)}
              className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-white active:bg-gray-50 text-left"
            >
              <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                {c.rawRoles.includes('super_admin') ? <Building2 className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 truncate">{c.realName}</span>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded ${
                      c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {c.status === 'active' ? '启用' : '关停'}
                  </span>
                </div>
                <div className="text-xs text-primary-600 mt-0.5">{getRoleLabels(c.rawRoles)}</div>
                <div className="text-xs text-gray-500 truncate">{c.serviceProviderName}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
