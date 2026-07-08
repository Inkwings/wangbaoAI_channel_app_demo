import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Shield } from 'lucide-react'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

interface PermissionItem {
  key: string
  label: string
  description: string
  enabled: boolean
}

const mockPermissions: PermissionItem[] = [
  { key: 'settlement_d0', label: 'D0 结算', description: '启用 D0（当日）结算，商户 T+0 到账', enabled: true },
  { key: 'settlement_t1', label: 'T1 结算', description: '启用 T+1（次日）结算，商户次日到账', enabled: true },
  { key: 'credit_card', label: '信用卡收款', description: '允许商户通过信用卡渠道收款', enabled: true },
  { key: 'debit_card', label: '借记卡收款', description: '允许商户通过借记卡渠道收款', enabled: true },
  { key: 'wechat_pay', label: '微信支付', description: '允许商户使用微信支付收款', enabled: true },
  { key: 'alipay', label: '支付宝支付', description: '允许商户使用支付宝收款', enabled: true },
  { key: 'refund_auto', label: '自动退款', description: '商户可在 App 内自助发起退款', enabled: false },
  { key: 'sub_merchant', label: '子商户管理', description: '允许商户创建和管理子商户', enabled: false },
  { key: 'api_access', label: 'API 接口', description: '允许商户通过 API 接口对接自有系统', enabled: false },
  { key: 'report_export', label: '报表导出', description: '允许商户导出交易流水和结算报表', enabled: true },
]

export default function MerchantPermissions() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { success } = useToast()
  const [permissions, setPermissions] = useState(mockPermissions)

  const toggle = (key: string) => {
    setPermissions(prev =>
      prev.map(p => (p.key === key ? { ...p, enabled: !p.enabled } : p))
    )
  }

  const handleSave = () => {
    success('商户权限已保存')
  }

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">商户权限管理</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-4 h-4 text-primary-600" />
            <span className="text-sm font-semibold text-gray-900">
              商户权限配置
            </span>
          </div>
          <p className="text-xs text-gray-500 mb-4">
            商户 ID：{id} · 以下权限仅影响当前商户
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">结算权限</h3>
          </div>
          {permissions.filter(p => p.key.startsWith('settlement_') || p.key === 'refund_auto').map(p => (
            <PermissionRow key={p.key} item={p} onToggle={toggle} />
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">支付渠道</h3>
          </div>
          {permissions.filter(p => ['credit_card', 'debit_card', 'wechat_pay', 'alipay'].includes(p.key)).map(p => (
            <PermissionRow key={p.key} item={p} onToggle={toggle} />
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">高级功能</h3>
          </div>
          {permissions.filter(p => ['sub_merchant', 'api_access', 'report_export'].includes(p.key)).map(p => (
            <PermissionRow key={p.key} item={p} onToggle={toggle} />
          ))}
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
        >
          保存权限
        </button>
      </div>
    </div>
  )
}

function PermissionRow({ item, onToggle }: { item: PermissionItem; onToggle: (key: string) => void }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50 last:border-0">
      <div className="flex-1 mr-3">
        <div className="text-sm text-gray-900">{item.label}</div>
        <div className="text-xs text-gray-400 mt-0.5">{item.description}</div>
      </div>
      <button
        onClick={() => onToggle(item.key)}
        className={cn(
          'w-11 h-6 rounded-full relative transition-colors',
          item.enabled ? 'bg-primary-600' : 'bg-gray-300'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform',
            item.enabled ? 'left-[22px]' : 'left-0.5'
          )}
        />
      </button>
    </div>
  )
}
