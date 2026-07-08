import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Store, Plus, Smartphone, ScanLine, Package, Briefcase, Flag, ClipboardCheck, ShoppingBag } from 'lucide-react'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/useAuth'
import { useRoles } from '@/hooks/useRoles'

interface FeatureItem {
  label: string
  icon: typeof Store
  color: string
  route: string
  action?: string
  require?: string
}

const categories: { title: string; items: FeatureItem[] }[] = [
  {
    title: '商户管理',
    items: [
      { label: '新增商户', icon: Plus, color: 'bg-green-500', route: '/app/merchants/register', require: 'merchant:create' },
    ],
  },
  {
    title: '设备管理',
    items: [
      { label: '设备管理', icon: Smartphone, color: 'bg-purple-500', route: '/app/devices', require: 'device:view' },
      { label: '扫码激活', icon: ScanLine, color: 'bg-blue-500', route: '/app/scan', require: 'device:bind' },
      { label: '设备采购', icon: Package, color: 'bg-indigo-500', route: '/app/business', require: 'business:view' },
    ],
  },
  {
    title: '业务运营',
    items: [
      { label: '审批中心', icon: ClipboardCheck, color: 'bg-rose-500', route: '/app/approval-center', require: 'approval:view' },
      { label: '业务中心', icon: Briefcase, color: 'bg-cyan-500', route: '/app/business', require: 'business:view' },
      { label: '硬件商城', icon: ShoppingBag, color: 'bg-amber-500', route: '/app/business', require: 'business:view' },
      { label: '活动报名', icon: Flag, color: 'bg-teal-500', route: '', action: 'activity' },
    ],
  },
]

export default function FeatureMenu() {
  const navigate = useNavigate()
  const { info } = useToast()
  const { user } = useAuth()
  const { hasPermission } = useRoles()

  const canView = (code?: string) => !code || (user ? hasPermission(user.roles, code) : false)

  const filtered = categories.map(cat => ({
    ...cat,
    items: cat.items.filter(item => canView(item.require)),
  })).filter(cat => cat.items.length > 0)

  const handleAction = (item: FeatureItem) => {
    if (item.action === 'activity') {
      info('功能开发中')
      return
    }
    navigate(item.route)
  }

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">全部功能</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {filtered.map(cat => (
          <div key={cat.title}>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{cat.title}</h3>
            <div className="grid grid-cols-3 gap-2">
              {cat.items.map(item => (
                <button
                  key={item.label}
                  onClick={() => handleAction(item)}
                  className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl border border-gray-100 active:bg-gray-50"
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white ${item.color}`}>
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-gray-700 text-center">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">暂无可用的功能</div>
        )}
      </div>
    </div>
  )
}
