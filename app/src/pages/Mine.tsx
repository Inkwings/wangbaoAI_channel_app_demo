import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Settings, Bell, Users, Shield, FileText, Wallet,
  Receipt, BookOpen, HeadphonesIcon, QrCode, ChevronRight, Building2,
  User, Landmark, ClipboardCheck
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useRoles } from '@/hooks/useRoles'
import { useMessages } from '@/hooks/useMessages'
import { useTeam } from '@/hooks/useTeam'
import { cn } from '@/lib/utils'

export default function Mine() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { roles, hasPermission } = useRoles()
  const { unreadCount } = useMessages()
  const { currentProviderLevel } = useTeam()

  const roleNames = useMemo(() => {
    if (!user) return []
    return user.roles
      .map(code => roles.find(r => r.code === code)?.name || code)
      .filter(Boolean)
  }, [user, roles])

  const canView = (code: string) => user ? hasPermission(user.roles, code) : false
  // L3 服务商没有下级服务商
  const canViewSubProviders = canView('sub_provider:view') && currentProviderLevel < 3

  const coreMenu = [
    { label: '消息中心', icon: Bell, route: '/app/messages', badge: unreadCount > 0 ? unreadCount : undefined, require: 'message:view' },
    { label: '审批中心', icon: ClipboardCheck, route: '/app/approval-center', require: 'approval:view' },
    { label: '下级服务商', icon: Building2, route: '/app/sub-providers', require: 'sub_provider:view', visible: canViewSubProviders },
    { label: '人员账号', icon: Users, route: '/app/team', require: 'team:view' },
    { label: '角色权限', icon: Shield, route: '/app/roles', require: 'role:view' },
    { label: '日志管理', icon: FileText, route: '/app/logs', require: 'log:view' },
    { label: '财务结算', icon: Wallet, route: '/app/finance', require: 'finance:view' },
    { label: '对账中心', icon: Receipt, route: '/app/reconciliation', require: 'reconciliation:view' },
  ]

  const toolMenu = [
    { label: '教练培训学院', icon: BookOpen, route: '/app/training', require: 'training:view' },
    { label: '联系客服', icon: HeadphonesIcon, route: '/app/customer-service', require: 'customer_service:view' },
    { label: '下载商户端 App', icon: QrCode, route: '/app/download-merchant', require: 'download_merchant_app:view' },
  ]

  const visibleCore = coreMenu.filter(item => {
    if (item.visible === false) return false
    return canView(item.require)
  })
  const visibleTool = toolMenu.filter(item => canView(item.require))

  if (!user) return null

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center justify-between px-4">
          <h1 className="text-base font-semibold">我的</h1>
          <button onClick={() => navigate('/app/settings')} className="p-2 -mr-2 text-gray-600 active:opacity-70">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* 个人信息卡 */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-5 text-white shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold shrink-0">
              {user.realName.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="text-lg font-bold truncate">{user.realName}</div>
                {roleNames.map(name => (
                  <span key={name} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/20">
                    {name}
                  </span>
                ))}
              </div>
              <div className="text-sm text-white/80 mt-0.5 truncate">{user.serviceProviderName}</div>
              <div className="text-xs text-white/70 mt-1">ID：{user.id} · {user.phone}</div>
            </div>
          </div>
        </div>

        {/* 核心功能 */}
        {visibleCore.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">核心功能</div>
            {visibleCore.map((item, idx) => (
              <button
                key={item.label}
                onClick={() => navigate(item.route)}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50',
                  idx !== visibleCore.length - 1 && 'border-b border-gray-100'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-gray-800">{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-500 text-white">{item.badge}</span>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            ))}
          </div>
        )}

        {/* 工具与服务 */}
        {visibleTool.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">工具与服务</div>
            {visibleTool.map((item, idx) => (
              <button
                key={item.label}
                onClick={() => navigate(item.route)}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50',
                  idx !== visibleTool.length - 1 && 'border-b border-gray-100'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-gray-800">{item.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            ))}
          </div>
        )}

        {/* 账号信息 */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="text-sm font-semibold text-gray-900 mb-3">账号信息</div>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" />
              账号ID：{user.id}
            </div>
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-gray-400" />
              所属服务商：{user.serviceProviderName}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
