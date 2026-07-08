import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, UserCheck, Package, Search, ShieldAlert } from 'lucide-react'
import { useTeam } from '@/hooks/useTeam'
import { useAuth } from '@/hooks/useAuth'
import { useRoles } from '@/hooks/useRoles'
import { mockProcurementApprovals } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

// ---- approval item type ----
type ApprovalType = 'provider_audit' | 'procurement'

interface ApprovalItem {
  id: string
  type: ApprovalType
  title: string
  description: string
  applicant: string
  amount?: number
  priority: 'high' | 'medium' | 'low'
  spId: string
  spName?: string
  createdAt: string
}

const priorityMap = {
  high: { label: '高', color: 'bg-red-100 text-red-600' },
  medium: { label: '中', color: 'bg-amber-100 text-amber-600' },
  low: { label: '低', color: 'bg-gray-100 text-gray-500' },
}

const typeMap: Record<ApprovalType, { label: string; icon: typeof UserCheck; color: string }> = {
  provider_audit: { label: '服务商入驻', icon: UserCheck, color: 'text-green-600 bg-green-50' },
  procurement: { label: '采购审批', icon: Package, color: 'text-blue-600 bg-blue-50' },
}

const filterOptions = [
  { value: 'all' as const, label: '全部' },
  { value: 'provider_audit' as const, label: '服务商入驻' },
  { value: 'procurement' as const, label: '采购审批' },
]

export default function ApprovalCenter() {
  const navigate = useNavigate()
  const { getSubProviders } = useTeam()
  const { user } = useAuth()
  const { hasPermission } = useRoles()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<ApprovalType | 'all'>('all')

  // ---- RBAC guard ----
  const canAccess = user && hasPermission(user.roles, 'approval:view')

  if (!canAccess) {
    return (
      <div className="min-h-full bg-gray-50">
        <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
          <div className="h-12 flex items-center px-4 gap-3">
            <button onClick={() => navigate(-1)} className="text-gray-700">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-semibold">审批中心</h1>
          </div>
        </header>
        <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 leading-relaxed">
          功能与页面仅做 demo 演示参考，本期 v1.0 版本不做
        </div>
        <div className="flex flex-col items-center justify-center py-20">
          <ShieldAlert className="w-10 h-10 text-gray-300 mb-2" />
          <div className="text-sm text-gray-400">您没有权限访问审批中心</div>
          <div className="text-xs text-gray-300 mt-1">需要「审批中心」功能权限</div>
        </div>
      </div>
    )
  }

  // ---- sub-provider audit items (from existing service provider data) ----
  const providerAuditItems: ApprovalItem[] = useMemo(() => {
    return getSubProviders()
      .filter(p => p.status === 'auditing')
      .map(p => ({
        id: `audit-provider-${p.id}`,
        type: 'provider_audit' as const,
        title: `${p.name} 申请入驻`,
        description: `${p.name} 提交 L${p.level} 服务商入驻申请`,
        applicant: `${p.contactPerson} (${p.contactPhone})`,
        priority: 'high' as const,
        spId: p.id,
        spName: p.name,
        createdAt: p.createdAt,
      }))
  }, [getSubProviders])

  // ---- procurement approval mock items ----
  const procurementItems: ApprovalItem[] = useMemo(() =>
    mockProcurementApprovals.map(p => ({
      id: p.id,
      type: 'procurement' as const,
      title: p.title,
      description: p.description,
      applicant: `${p.applicant} (${p.applicantPhone})`,
      amount: p.amount,
      priority: p.priority,
      spId: p.spId,
      spName: p.spName,
      createdAt: p.createdAt,
    })), [])

  // ---- merge and filter ----
  const allItems = useMemo(() => [...providerAuditItems, ...procurementItems], [providerAuditItems, procurementItems])

  const filtered = useMemo(() => {
    let items = allItems
    if (typeFilter !== 'all') {
      items = items.filter(i => i.type === typeFilter)
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      items = items.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.applicant.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q)
      )
    }
    return items
  }, [allItems, typeFilter, search])

  return (
    <div className="min-h-full bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">审批中心</h1>
        </div>
      </header>

      {/* Demo 提示 */}
      <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 leading-relaxed">
        功能与页面仅做 demo 演示参考，本期 v1.0 版本不做
      </div>

      <div className="p-4 space-y-3 pb-20">
        {/* search */}
        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="搜索审批事项"
            className="flex-1 bg-transparent text-sm outline-none"
          />
        </div>

        {/* type filter tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filterOptions.map(o => (
            <button
              key={o.value}
              onClick={() => setTypeFilter(o.value)}
              className={cn(
                'shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
                typeFilter === o.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 active:bg-gray-50'
              )}
            >
              {o.label}
            </button>
          ))}
        </div>

        {/* count */}
        <p className="text-xs text-gray-500">共 {filtered.length} 条待审批</p>

        {/* list */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">暂无待审批事项</div>
        ) : (
          <div className="space-y-3">
            {filtered.map(item => {
              const meta = typeMap[item.type]
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(`/app/approval-center/${item.id}`, { state: { item } })}
                  className="w-full bg-white rounded-xl p-4 border border-gray-100 text-left active:bg-gray-50"
                >
                  <div className="flex items-start gap-3">
                    <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center shrink-0', meta.color)}>
                      <meta.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                          {meta.label}
                        </span>
                        <span className={cn('text-xs px-1.5 py-0.5 rounded-full', priorityMap[item.priority].color)}>
                          {priorityMap[item.priority].label}优先级
                        </span>
                      </div>
                      <div className="font-medium text-gray-900 text-sm">{item.title}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{item.description}</div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-400">{item.applicant}</span>
                        {item.amount != null && (
                          <span className="text-sm font-semibold text-gray-900">¥{(item.amount / 100).toLocaleString()}</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-300 mt-1">{item.createdAt}</div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
