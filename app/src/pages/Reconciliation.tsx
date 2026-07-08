import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, FileDown } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { mockReconciliationBills } from '@/lib/mock-data'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

export default function Reconciliation() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { info } = useToast()
  const [period, setPeriod] = useState('')

  const scopedBills = useMemo(
    () => mockReconciliationBills.filter(b => b.serviceProviderId === user?.serviceProviderId),
    [user]
  )

  const filtered = scopedBills.filter(b => !period || b.period === period)

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700"><ChevronLeft className="w-5 h-5" /></button>
          <h1 className="text-base font-semibold">对账中心</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        <div className="flex gap-2">
          <input
            type="month"
            value={period}
            onChange={e => setPeriod(e.target.value)}
            className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm"
          />
          <button
            onClick={() => setPeriod('')}
            className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm text-gray-600 active:bg-gray-50"
          >
            重置
          </button>
        </div>

        <div className="space-y-3">
          {filtered.map(bill => (
            <div key={bill.id} className="bg-white rounded-xl p-4 border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-base font-bold text-gray-900">{bill.period} 账单</span>
                <span className={cn('text-xs px-2 py-0.5 rounded-full', bill.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700')}>
                  {bill.status === 'confirmed' ? '已确认' : '待确认'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <Stat label="交易总额" value={`¥${(bill.totalAmount / 100).toFixed(2)}`} />
                <Stat label="佣金金额" value={`¥${(bill.commissionAmount / 100).toFixed(2)}`} />
                <Stat label="开票金额" value={`¥${(bill.invoiceAmount / 100).toFixed(2)}`} />
              </div>
              <button
                onClick={() => info('导出功能开发中')}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-gray-50 text-gray-700 text-sm font-medium active:bg-gray-100"
              >
                <FileDown className="w-4 h-4" /> 导出账单
              </button>
            </div>
          ))}
          {filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">暂无账单</div>}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-lg p-2 text-center">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-sm font-semibold text-gray-900">{value}</div>
    </div>
  )
}
