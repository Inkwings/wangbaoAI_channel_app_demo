import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Plus, X } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useTeam } from '@/hooks/useTeam'
import { useToast } from '@/components/ui/toast'
import { mockCommissionRecords, mockInvoices } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import type { CommissionRecord } from '@/types'

type Tab = 'commission' | 'invoice';

const typeMap = {
  transaction: { label: '交易分佣', color: 'bg-blue-100 text-blue-700' },
  ai_subscription: { label: 'AI 订阅分佣', color: 'bg-purple-100 text-purple-700' },
  hardware: { label: '硬件激励', color: 'bg-orange-100 text-orange-700' },
}

const statusMap = {
  pending: { label: '待结算', color: 'bg-amber-100 text-amber-700' },
  settled: { label: '已结算', color: 'bg-green-100 text-green-700' },
}

const invoiceStatusMap = {
  pending: { label: '待开票', color: 'bg-amber-100 text-amber-700' },
  issued: { label: '已开票', color: 'bg-green-100 text-green-700' },
  rejected: { label: '已驳回', color: 'bg-red-100 text-red-700' },
}

export default function Finance() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { getTeamMemberById } = useTeam()
  const { success, error, info } = useToast()
  const [activeTab, setActiveTab] = useState<Tab>('commission')
  const [commissions, setCommissions] = useState(mockCommissionRecords)
  const [showSettleModal, setShowSettleModal] = useState(false)
  const [settleForm, setSettleForm] = useState({ amount: '', type: 'transaction' as CommissionRecord['type'], remark: '' })

  const currentMember = user ? getTeamMemberById(user.id) : null

  const handleSettleRequest = () => {
    if (!currentMember || currentMember.realNameAuthStatus !== 'verified') {
      info('请先完成实名认证后再发起结算申请')
      return
    }
    const amount = parseFloat(settleForm.amount)
    if (!amount || amount <= 0) {
      error('请输入有效金额')
      return
    }
    const newRecord: CommissionRecord = {
      id: `comm-${Date.now()}`,
      orderNo: `COMM${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(commissions.length + 1).padStart(3, '0')}`,
      type: settleForm.type,
      merchantName: '-',
      amount: Math.round(amount * 100),
      status: 'pending',
      serviceProviderId: user?.serviceProviderId || 'sp-001',
      createdAt: new Date().toISOString().slice(0, 10),
      settledAt: null,
    }
    setCommissions(prev => [newRecord, ...prev])
    setShowSettleModal(false)
    setSettleForm({ amount: '', type: 'transaction', remark: '' })
    success('结算申请已提交')
  }

  const scopedCommissions = useMemo(
    () => commissions.filter(c => c.serviceProviderId === user?.serviceProviderId),
    [commissions, user]
  )
  const scopedInvoices = useMemo(
    () => mockInvoices.filter(i => i.serviceProviderId === user?.serviceProviderId),
    [user]
  )

  const total = useMemo(() => scopedCommissions.reduce((sum, c) => sum + c.amount, 0), [scopedCommissions])

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700"><ChevronLeft className="w-5 h-5" /></button>
          <h1 className="text-base font-semibold">财务结算</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-5 text-white shadow-lg">
          <div className="text-sm text-white/80">累计佣金（元）</div>
          <div className="text-2xl font-bold mt-1">¥{(total / 100).toFixed(2)}</div>
        </div>

        <button
          onClick={() => setShowSettleModal(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white border border-dashed border-primary-300 text-primary-600 font-medium active:bg-primary-50"
        >
          <Plus className="w-5 h-5" />
          申请结算
        </button>

        <div className="flex bg-white rounded-xl p-1 border border-gray-100">
          <button onClick={() => setActiveTab('commission')} className={cn('flex-1 py-2 text-xs font-medium rounded-lg', activeTab === 'commission' ? 'bg-primary-600 text-white' : 'text-gray-500')}>佣金明细</button>
          <button onClick={() => setActiveTab('invoice')} className={cn('flex-1 py-2 text-xs font-medium rounded-lg', activeTab === 'invoice' ? 'bg-primary-600 text-white' : 'text-gray-500')}>发票管理</button>
        </div>

        {activeTab === 'commission' && (
          <div className="space-y-3">
            {scopedCommissions.map(c => (
              <div key={c.id} className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">{c.orderNo}</span>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', statusMap[c.status].color)}>{statusMap[c.status].label}</span>
                </div>
                <div className="text-xs text-gray-500 mb-1">{c.merchantName}</div>
                <div className="flex items-center justify-between">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', typeMap[c.type].color)}>{typeMap[c.type].label}</span>
                  <span className="text-sm font-semibold text-gray-900">¥{(c.amount / 100).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'invoice' && (
          <div className="space-y-3">
            {scopedInvoices.map(inv => (
              <div key={inv.id} className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">{inv.invoiceNo}</span>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', invoiceStatusMap[inv.status].color)}>{invoiceStatusMap[inv.status].label}</span>
                </div>
                <div className="text-xs text-gray-500 mb-1">{inv.title}</div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{inv.createdAt}</span>
                  <span className="text-sm font-semibold text-gray-900">¥{(inv.amount / 100).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 申请结算弹窗 */}
      {showSettleModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowSettleModal(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">申请结算</h3>
              <button onClick={() => setShowSettleModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">结算金额（元）<span className="text-red-500">*</span></label>
                <input
                  type="number"
                  value={settleForm.amount}
                  onChange={e => setSettleForm(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="请输入结算金额"
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">结算类型</label>
                <div className="flex gap-2">
                  {(['transaction', 'ai_subscription', 'hardware'] as CommissionRecord['type'][]).map(t => (
                    <button
                      key={t}
                      onClick={() => setSettleForm(prev => ({ ...prev, type: t }))}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-xs border',
                        settleForm.type === t ? 'bg-primary-50 border-primary-600 text-primary-600' : 'bg-white border-gray-200 text-gray-600'
                      )}
                    >
                      {t === 'transaction' ? '交易分佣' : t === 'ai_subscription' ? 'AI 订阅' : '硬件激励'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">备注</label>
                <textarea
                  value={settleForm.remark}
                  onChange={e => setSettleForm(prev => ({ ...prev, remark: e.target.value }))}
                  placeholder="选填"
                  rows={3}
                  className="w-full bg-gray-50 rounded-xl p-3 text-sm resize-none"
                />
              </div>
              <button
                onClick={handleSettleRequest}
                className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
              >
                提交申请
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
