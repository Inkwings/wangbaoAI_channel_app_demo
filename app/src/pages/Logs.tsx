import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Search, X, LogIn, Store, ShoppingBag, Smartphone, Building2, Users, Shield, ClipboardCheck, Clock, MapPin, Monitor, SmartphoneIcon, Info } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useRoles } from '@/hooks/useRoles'
import { mockOperationLogs } from '@/lib/mock-data'
import type { OperationLog, OperationLogType } from '@/types'
import { OPERATION_LOG_CATEGORIES } from '@/types'
import { cn } from '@/lib/utils'

// ---- icon & color mappings ----
const typeMeta: Record<OperationLogType, { icon: typeof LogIn; color: string; bg: string }> = {
  login: { icon: LogIn, color: 'text-blue-600', bg: 'bg-blue-50' },
  merchant: { icon: Store, color: 'text-green-600', bg: 'bg-green-50' },
  store: { icon: ShoppingBag, color: 'text-amber-600', bg: 'bg-amber-50' },
  device: { icon: Smartphone, color: 'text-purple-600', bg: 'bg-purple-50' },
  sub_provider: { icon: Building2, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  team: { icon: Users, color: 'text-pink-600', bg: 'bg-pink-50' },
  role: { icon: Shield, color: 'text-cyan-600', bg: 'bg-cyan-50' },
  approval: { icon: ClipboardCheck, color: 'text-rose-600', bg: 'bg-rose-50' },
}

export default function Logs() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { hasPermission } = useRoles()
  const [categoryFilter, setCategoryFilter] = useState<OperationLogType | 'all'>('all')
  const [search, setSearch] = useState('')
  const [detailLog, setDetailLog] = useState<OperationLog | null>(null)

  const canViewAll = user ? hasPermission(user.roles, 'log:view_all') : false

  // ---- filter & search ----
  const logs = useMemo(() => {
    return mockOperationLogs.filter(log => {
      // data scope: own logs only (unless super_admin with log:view_all)
      if (!canViewAll && log.userId !== user?.id) return false
      // category filter
      if (categoryFilter !== 'all' && log.type !== categoryFilter) return false
      // search
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        return (
          log.action.toLowerCase().includes(q) ||
          log.targetName?.toLowerCase().includes(q) ||
          log.userName.toLowerCase().includes(q) ||
          log.detail?.toLowerCase().includes(q) ||
          false
        )
      }
      return true
    })
  }, [categoryFilter, search, canViewAll, user])

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700"><ChevronLeft className="w-5 h-5" /></button>
          <h1 className="text-base font-semibold">日志管理</h1>
        </div>
      </header>

      <div className="p-4 space-y-3">
        {/* search */}
        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="搜索操作内容、对象名称、操作人"
            className="flex-1 bg-transparent text-sm outline-none"
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-gray-400">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* category filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setCategoryFilter('all')}
            className={cn(
              'shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
              categoryFilter === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 active:bg-gray-50'
            )}
          >
            全部
          </button>
          {OPERATION_LOG_CATEGORIES.map(cat => (
            <button
              key={cat.type}
              onClick={() => setCategoryFilter(cat.type)}
              className={cn(
                'shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
                categoryFilter === cat.type
                  ? 'bg-primary-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 active:bg-gray-50'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* count */}
        <p className="text-xs text-gray-500">
          共 {logs.length} 条操作记录
          {!canViewAll && <span className="text-gray-300">（仅显示本人）</span>}
        </p>

        {/* log list */}
        {logs.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">暂无操作记录</div>
        ) : (
          <div className="space-y-3">
            {logs.map(log => {
              const meta = typeMeta[log.type]
              return (
                <button
                  key={log.id}
                  onClick={() => setDetailLog(log)}
                  className="w-full bg-white rounded-xl p-4 border border-gray-100 text-left active:bg-gray-50"
                >
                  <div className="flex items-start gap-3">
                    <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center shrink-0', meta.bg)}>
                      <meta.icon className={cn('w-5 h-5', meta.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium text-gray-900">{log.action}</span>
                        <span className={cn(
                          'text-xs px-1.5 py-0.5 rounded-full',
                          log.result === 'success'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        )}>
                          {log.result === 'success' ? '成功' : '失败'}
                        </span>
                      </div>
                      {log.targetName && (
                        <div className="text-xs text-gray-500">{log.targetType}：{log.targetName}</div>
                      )}
                      {log.detail && (
                        <div className="text-xs text-gray-400 mt-0.5 line-clamp-1">{log.detail}</div>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {log.createdAt}
                        </span>
                        {canViewAll && (
                          <span className="flex items-center gap-1">
                            <Info className="w-3 h-3" />
                            {log.userName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* ---- detail modal ---- */}
      {detailLog && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setDetailLog(null)}>
          <div className="absolute inset-0 bg-black/40" />
          <div
            className="relative w-full max-w-[430px] bg-white rounded-t-2xl overflow-hidden animate-slide-up"
            onClick={e => e.stopPropagation()}
          >
            {/* handle bar */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 rounded-full bg-gray-300" />
            </div>

            {/* header */}
            <div className="px-4 pb-2 flex items-center justify-between">
              <h2 className="text-base font-semibold">操作详情</h2>
              <button onClick={() => setDetailLog(null)} className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* content */}
            <div className="px-4 pb-6 space-y-4">
              {/* result banner */}
              <div className={cn(
                'rounded-lg px-3 py-2 text-sm',
                detailLog.result === 'success'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-700'
              )}>
                {detailLog.result === 'success' ? '操作成功' : '操作失败'}
              </div>

              {/* basic fields */}
              <DetailSection title="操作信息">
                <DetailRow label="操作类型" value={OPERATION_LOG_CATEGORIES.find(c => c.type === detailLog.type)?.label || detailLog.type} />
                <DetailRow label="操作动作" value={detailLog.action} />
                <DetailRow label="操作对象" value={detailLog.targetName ? `${detailLog.targetType} · ${detailLog.targetName}` : detailLog.targetType} />
                {detailLog.detail && <DetailRow label="失败原因" value={detailLog.detail} highlight="text-red-600" />}
                {detailLog.type === 'login' && detailLog.loginMethod && <DetailRow label="登录方式" value={detailLog.loginMethod === 'password' ? '密码登录' : '短信验证码登录'} />}
                {detailLog.type === 'login' && detailLog.agreementVersion && <DetailRow label="协议版本" value={`v${detailLog.agreementVersion}`} />}
                <DetailRow label="操作结果" value={detailLog.result === 'success' ? '成功' : '失败'} highlight={detailLog.result === 'success' ? 'text-green-600' : 'text-red-600'} />
              </DetailSection>

              {/* operator info */}
              <DetailSection title="操作人信息">
                <DetailRow label="姓名" value={detailLog.userName} />
                <DetailRow label="手机号" value={detailLog.phone} />
                {detailLog.serviceProviderId && <DetailRow label="服务商 ID" value={detailLog.serviceProviderId} />}
              </DetailSection>

              {/* session */}
              {detailLog.type === 'login' && detailLog.sessionId && (
                <DetailSection title="登录会话">
                  <DetailRow label="会话 ID" value={detailLog.sessionId} />
                </DetailSection>
              )}

              {/* device & network */}
              <DetailSection title="设备与网络">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Monitor className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>{detailLog.device}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <SmartphoneIcon className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>IP：{detailLog.ip}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>{detailLog.location}</span>
                </div>
              </DetailSection>

              {/* time */}
              <DetailSection title="时间">
                <DetailRow label="操作时间" value={detailLog.createdAt} />
              </DetailSection>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">{title}</div>
      <div className="bg-gray-50 rounded-lg px-3 py-2.5 space-y-1.5">
        {children}
      </div>
    </div>
  )
}

function DetailRow({ label, value, highlight }: { label: string; value: string; highlight?: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-400">{label}</span>
      <span className={highlight || 'text-gray-700'}>{value}</span>
    </div>
  )
}
