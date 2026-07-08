import { useMemo, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { ChevronLeft, UserCheck, Package, Check, X, Clock, Building2, FileText } from 'lucide-react'
import { useTeam } from '@/hooks/useTeam'
import { mockProcurementApprovals } from '@/lib/mock-data'
import type { ProcurementApproval } from '@/lib/mock-data'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

// ---- approval item type ----
type ApprovalType = 'provider_audit' | 'procurement'

interface ApprovalItemData {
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

export default function ApprovalDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const { getSubProviders, updateServiceProvider } = useTeam()
  const { success, error: toastError } = useToast()

  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<'approved' | 'rejected' | null>(null)

  // ---- resolve approval item from nav state or fallback lookup ----
  const item = useMemo<ApprovalItemData | null>(() => {
    // try navigation state first
    if ((location.state as any)?.item) {
      return (location.state as any).item as ApprovalItemData
    }

    // fallback: provider audit lookup
    if (id?.startsWith('audit-provider-')) {
      const spId = id.replace('audit-provider-', '')
      const provider = getSubProviders().find(p => p.id === spId)
      if (provider && provider.status === 'auditing') {
        return {
          id: `audit-provider-${provider.id}`,
          type: 'provider_audit',
          title: `${provider.name} 申请入驻`,
          description: `${provider.name} 提交 L${provider.level} 服务商入驻申请`,
          applicant: `${provider.contactPerson} (${provider.contactPhone})`,
          priority: 'high',
          spId: provider.id,
          spName: provider.name,
          createdAt: provider.createdAt,
        }
      }
    }

    // fallback: procurement lookup
    const proc = mockProcurementApprovals.find(p => p.id === id)
    if (proc) {
      return {
        id: proc.id,
        type: 'procurement',
        title: proc.title,
        description: proc.description,
        applicant: `${proc.applicant} (${proc.applicantPhone})`,
        amount: proc.amount,
        priority: proc.priority,
        spId: proc.spId,
        spName: proc.spName,
        createdAt: proc.createdAt,
      }
    }

    return null
  }, [id, location.state, getSubProviders])

  // ---- procurement detail (for procurement type) ----
  const procurementDetail = useMemo<ProcurementApproval | null>(() => {
    if (item?.type !== 'procurement') return null
    return mockProcurementApprovals.find(p => p.id === id) ?? null
  }, [item, id])

  // ---- provider info for audit type ----
  const providerInfo = useMemo(() => {
    if (item?.type !== 'provider_audit') return null
    return getSubProviders().find(p => p.id === item.spId) ?? null
  }, [item, getSubProviders])

  // ---- handle approve / reject ----
  const handleApprove = () => {
    if (!item) return
    setSubmitting(true)

    if (item.type === 'provider_audit') {
      updateServiceProvider(item.spId, { status: 'active' })
    }
    // procurement: mock only, just show success
    setTimeout(() => {
      setSubmitting(false)
      setResult('approved')
      success('审批已通过')
    }, 500)
  }

  const handleReject = () => {
    if (!item) return
    setSubmitting(true)

    if (item.type === 'provider_audit') {
      updateServiceProvider(item.spId, { status: 'rejected' })
    }
    setTimeout(() => {
      setSubmitting(false)
      setResult('rejected')
      toastError('审批已驳回')
    }, 500)
  }

  // ---- not found ----
  if (!item) {
    return (
      <div className="min-h-full bg-gray-50">
        <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
          <div className="h-12 flex items-center px-4 gap-3">
            <button onClick={() => navigate(-1)} className="text-gray-700">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-semibold">审批详情</h1>
          </div>
        </header>
        <div className="flex items-center justify-center py-20 text-gray-400 text-sm">审批单不存在或已被处理</div>
      </div>
    )
  }

  const meta = typeMap[item.type]

  return (
    <div className="min-h-full bg-gray-50 pb-32">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">审批详情</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* ---- approval result banner ---- */}
        {result && (
          <div className={cn(
            'rounded-xl p-4 flex items-center gap-3',
            result === 'approved' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          )}>
            {result === 'approved' ? (
              <Check className="w-6 h-6 text-green-600 shrink-0" />
            ) : (
              <X className="w-6 h-6 text-red-600 shrink-0" />
            )}
            <div>
              <div className={cn('text-sm font-medium', result === 'approved' ? 'text-green-700' : 'text-red-700')}>
                {result === 'approved' ? '已通过' : '已驳回'}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                {result === 'approved' ? '该审批已通过，相关权限已生效' : '该审批已被驳回'}
              </div>
            </div>
          </div>
        )}

        {/* ---- basic info card ---- */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 flex items-center gap-3 border-b border-gray-50">
            <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', meta.color)}>
              <meta.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">{meta.label}</span>
                <span className={cn('text-xs px-1.5 py-0.5 rounded-full', priorityMap[item.priority].color)}>
                  {priorityMap[item.priority].label}优先级
                </span>
              </div>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <div>
              <div className="text-sm font-medium text-gray-900">{item.title}</div>
              <div className="text-xs text-gray-500 mt-1">{item.description}</div>
            </div>

            <div className="space-y-2 pt-2 border-t border-gray-50">
              {item.spName && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Building2 className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>{item.spName}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <UserCheck className="w-4 h-4 text-gray-400 shrink-0" />
                <span>申请人：{item.applicant}</span>
              </div>
              {item.amount != null && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>申请金额：</span>
                  <span className="font-semibold text-gray-900">
                    ¥{(item.amount / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Clock className="w-4 h-4 shrink-0" />
                <span>提交时间：{item.createdAt}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ---- provider audit: provider info ---- */}
        {item.type === 'provider_audit' && providerInfo && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 text-sm font-medium text-gray-900">服务商信息</div>
            <div className="p-4 space-y-2">
              <InfoRow label="服务商名称" value={providerInfo.name} />
              <InfoRow label="服务商等级" value={`L${providerInfo.level}`} />
              <InfoRow label="联系人" value={providerInfo.contactPerson} />
              <InfoRow label="联系电话" value={providerInfo.contactPhone} />
              {providerInfo.email && <InfoRow label="邮箱" value={providerInfo.email} />}
              {providerInfo.remark && <InfoRow label="备注" value={providerInfo.remark} />}
            </div>
          </div>
        )}

        {/* ---- procurement: product detail ---- */}
        {item.type === 'procurement' && procurementDetail && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 text-sm font-medium text-gray-900">采购明细</div>
            <div className="p-4 space-y-2">
              <InfoRow label="商品名称" value={procurementDetail.detail.productName} />
              <InfoRow label="规格型号" value={procurementDetail.detail.model} />
              <InfoRow label="采购数量" value={`${procurementDetail.detail.quantity} 台`} />
              <InfoRow label="单价" value={`¥${(procurementDetail.detail.unitPrice / 100).toLocaleString()}`} />
              <InfoRow label="总金额" value={`¥${(procurementDetail.detail.totalAmount / 100).toLocaleString()}`} valueClass="font-semibold text-gray-900" />
              <div className="pt-2 border-t border-gray-50">
                <div className="text-xs text-gray-400 mb-1">采购原因</div>
                <div className="text-sm text-gray-700">{procurementDetail.detail.reason}</div>
              </div>
            </div>
          </div>
        )}

        {/* ---- approval timeline ---- */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 text-sm font-medium text-gray-900">审批流程</div>
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center shrink-0">
                <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-xs', result === 'approved' ? 'bg-green-500 text-white' : result === 'rejected' ? 'bg-red-500 text-white' : 'bg-primary-600 text-white')}>
                  {result === 'approved' ? <Check className="w-3 h-3" /> : result === 'rejected' ? <X className="w-3 h-3" /> : '1'}
                </div>
                {!result && <div className="w-0.5 h-8 bg-gray-200" />}
              </div>
              <div className="flex-1 pb-4">
                <div className="text-sm font-medium text-gray-900">
                  {result === 'approved' ? '已通过' : result === 'rejected' ? '已驳回' : '待审批'}
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  {result ? '刚刚' : `提交于 ${item.createdAt}`}
                </div>
              </div>
            </div>
            {result && (
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center shrink-0">
                  <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-xs text-white">2</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">{result === 'approved' ? '审批结束' : '审批结束'}</div>
                  <div className="text-xs text-gray-400 mt-0.5">流程已完成</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---- bottom action bar ---- */}
      {!result && (
        <div className="fixed left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex gap-3 z-40 max-w-[430px] mx-auto" style={{ bottom: 'calc(64px + var(--safe-bottom, 0px))' }}>
          <button
            onClick={handleReject}
            disabled={submitting}
            className="flex-1 py-3 rounded-xl border border-red-200 text-red-600 font-medium text-sm active:bg-red-50 disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <X className="w-4 h-4" />
            驳回
          </button>
          <button
            onClick={handleApprove}
            disabled={submitting}
            className="flex-[2] py-3 rounded-xl bg-primary-600 text-white font-medium text-sm active:bg-primary-700 disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            {submitting ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            通过
          </button>
        </div>
      )}
    </div>
  )
}

function InfoRow({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-400">{label}</span>
      <span className={valueClass || 'text-gray-700'}>{value}</span>
    </div>
  )
}
