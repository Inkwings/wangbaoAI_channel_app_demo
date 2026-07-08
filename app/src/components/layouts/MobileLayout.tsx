import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Store, User, Sparkles, BarChart3 } from 'lucide-react'
import { cn } from '@/lib/utils'

const tabs = [
  { path: '/app/ai', label: '小展 AI', icon: Sparkles, isPrimary: true },
  { path: '/app/workbench', label: '工作台', icon: LayoutDashboard },
  { path: '/app/merchants', label: '商户', icon: Store },
  { path: '/app/data-center', label: '数据', icon: BarChart3 },
  { path: '/app/mine', label: '我的', icon: User },
]

function getTitle(pathname: string) {
  if (pathname.startsWith('/app/ai')) return '小展 AI'
  if (pathname.startsWith('/app/devices')) return '设备管理'
  if (pathname.startsWith('/app/merchants')) return '商户管理'
  if (pathname.startsWith('/app/data-center')) return '数据中心'
  if (pathname.startsWith('/app/messages')) return '消息中心'
  if (pathname.startsWith('/app/todos')) return '待办事项'
  if (pathname.startsWith('/app/team')) return '团队与账号'
  if (pathname.startsWith('/app/roles')) return '角色权限'
  if (pathname.startsWith('/app/approval-center')) return '审批中心'
  if (pathname === '/app/mine') return '我的'
  return '工作台'
}

const HIDE_HEADER_PATHS = ['/app/ai', '/app/data-center', '/app/approval-center', '/app/training']

export default function MobileLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const title = getTitle(location.pathname)

  const isTabActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/')
  const hideHeader = HIDE_HEADER_PATHS.some(p => location.pathname.startsWith(p))
    // RoleDetail 自带返回箭头 + 标题，不需要 MobileLayout 的 header（但 /app/roles 列表页保留）
    || (location.pathname.startsWith('/app/roles/'))

  return (
    <div className="flex flex-col h-full min-h-screen pb-[calc(64px+var(--safe-bottom))]">
      {!hideHeader && (
        <header className="sticky top-0 z-20 bg-white border-b border-gray-100">
          <div className="h-12 flex items-center justify-center px-4">
            <h1 className="text-base font-semibold text-gray-900">{title}</h1>
          </div>
        </header>
      )}

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      <nav
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-gray-100 flex items-center justify-around z-30 pb-[var(--safe-bottom)]"
        style={{ height: 'calc(64px + var(--safe-bottom))' }}
      >
        {tabs.map(tab => {
          const active = isTabActive(tab.path)
          if (tab.isPrimary) {
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className="flex-1 flex flex-col items-center justify-center h-12 gap-0.5 relative"
              >
                <div
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center transition-all -mt-3 shadow-lg',
                    active
                      ? 'bg-gradient-to-br from-primary-500 to-blue-500 shadow-primary-200'
                      : 'bg-gradient-to-br from-primary-500 to-blue-500',
                  )}
                >
                  <tab.icon className="w-5 h-5 text-white" />
                </div>
                <span className={cn('text-[10px] font-medium', active ? 'text-primary-600' : 'text-gray-400')}>
                  {tab.label}
                </span>
              </button>
            )
          }
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={cn(
                'flex flex-col items-center justify-center flex-1 h-12 gap-0.5 transition-colors',
                active ? 'text-primary-600' : 'text-gray-400'
              )}
            >
              <tab.icon className={cn('w-5 h-5', active && 'stroke-[2.5px]')} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
