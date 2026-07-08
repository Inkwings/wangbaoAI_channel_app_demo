import { useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ScanLine, Plus, Smartphone, Package, Briefcase, Flag,
  Bell, ChevronRight, Wallet, FileText, Wrench, Clock, ShieldAlert, CreditCard,
  UserCheck, GripVertical, Settings2, X, Target, ChevronUp, ChevronDown, ClipboardCheck, ShoppingBag
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useDashboard } from '@/hooks/useDashboard'
import { useMessages } from '@/hooks/useMessages'
import { useTodos } from '@/hooks/useTodos'
import { useToast } from '@/components/ui/toast'
import { useTeam } from '@/hooks/useTeam'
import { useMerchantContext } from '@/hooks/useMerchants'
import { useWorkbenchConfig } from '@/hooks/useWorkbenchConfig'
import { cn } from '@/lib/utils'
import type { TimeRange, TodoType, MessageType, WorkbenchModuleKey, WorkbenchModuleConfig } from '@/types'
import { ALL_WORKBENCH_MODULES, WORKBENCH_MODULE_LABELS } from '@/types'

const MODULE_DEFAULTS: WorkbenchModuleConfig = {
  earning: true, business: true, essential: true, todo: true, message: true, quick: true, performance: true,
}

import type { LucideProps } from 'lucide-react'

const timeTabs: { label: string; value: TimeRange }[] = [
  { label: '今日', value: 'today' },
  { label: '本月', value: 'month' },
]

const todoMeta: { type: TodoType; label: string; icon: React.ComponentType<LucideProps>; color: string }[] = [
  { type: 'provider_audit', label: '服务商审批', icon: UserCheck, color: 'text-green-600 bg-green-50' },
  { type: 'merchant_reject', label: '入网驳回', icon: FileText, color: 'text-orange-600 bg-orange-50' },
  { type: 'risk_control', label: '风控工单', icon: ShieldAlert, color: 'text-red-600 bg-red-50' },
  { type: 'device_repair', label: '售后维修', icon: Wrench, color: 'text-blue-600 bg-blue-50' },
  { type: 'certificate_expire', label: '证件临期', icon: Clock, color: 'text-purple-600 bg-purple-50' },
]

const messageTypeMeta: Record<MessageType, { label: string; color: string }> = {
  feature: { label: '新功能', color: 'bg-green-100 text-green-700' },
  risk: { label: '风控', color: 'bg-red-100 text-red-700' },
  platform: { label: '平台', color: 'bg-blue-100 text-blue-700' },
  ai_expire: { label: '到期', color: 'bg-amber-100 text-amber-700' },
}

const quickActionsAdmin = [
  { label: '审批中心', icon: ClipboardCheck, color: 'bg-rose-500', route: '/app/approval-center' },
  { label: '业务中心', icon: Briefcase, color: 'bg-cyan-500', route: '/app/business' },
  { label: '设备管理', icon: Smartphone, color: 'bg-purple-500', route: '/app/devices' },
  { label: '设备采购', icon: Package, color: 'bg-indigo-500', route: '/app/business' },
  { label: '硬件商城', icon: ShoppingBag, color: 'bg-amber-500', route: '/app/business' },
  { label: '活动报名', icon: Flag, color: 'bg-teal-500', route: '', action: 'activity' },
]

const quickActionsStaff = [
  { label: '业务中心', icon: Briefcase, color: 'bg-cyan-500', route: '/app/business' },
  { label: '设备管理', icon: Smartphone, color: 'bg-purple-500', route: '/app/devices' },
  { label: '设备采购', icon: Package, color: 'bg-indigo-500', route: '/app/business' },
  { label: '硬件商城', icon: ShoppingBag, color: 'bg-amber-500', route: '/app/business' },
  { label: '活动报名', icon: Flag, color: 'bg-teal-500', route: '', action: 'activity' },
]

function formatAmount(cents: number) {
  return `¥${(cents / 100).toFixed(2)}`
}

function formatCount(n: number) {
  return n.toLocaleString()
}

type PreviewRole = 'admin' | 'staff' | null

export default function Workbench() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { businessOverview, earningOverview } = useDashboard()
  const { unreadCount, messages } = useMessages()
  const { typeCounts } = useTodos()
  const { info, success } = useToast()
  const { teamMembers, updateTeamMember, getSubProviders } = useTeam()
  const { visibleModules, moduleVisible, blockedByAdmin } = useWorkbenchConfig()
  const { merchants, subscriptionOrders, devices } = useMerchantContext()

  const subProviders = useMemo(() => getSubProviders(), [getSubProviders])

  const [businessRange, setBusinessRange] = useState<TimeRange>('today')
  const [earningRange, setEarningRange] = useState<TimeRange>('today')
  const [businessTab, setBusinessTab] = useState<'payment' | 'ai'>('payment')
  const [previewRole, setPreviewRole] = useState<PreviewRole>(null)
  const [showCustomize, setShowCustomize] = useState(false)
  // 自定义弹窗中的本地可见性（每次打开弹窗时从 moduleVisible 初始化）
  const [customVisible, setCustomVisible] = useState<WorkbenchModuleConfig>(MODULE_DEFAULTS)

  // 拖拽中的排序状态
  const member = teamMembers.find(m => m.id === user?.id)
  const savedOrder = member?.workbenchOrder || user?.workbenchOrder
  const [dragOrder, setDragOrder] = useState<WorkbenchModuleKey[]>(() => savedOrder && savedOrder.length > 0 ? savedOrder : ALL_WORKBENCH_MODULES)
  const [dragIdx, setDragIdx] = useState<number | null>(null)

  // 打开自定义弹窗时重置本地状态
  const openCustomize = useCallback(() => {
    // 用用户自己保存的 workbenchModules 作为勾选基准，而不是三层 AND 计算结果
    const userModules = member?.workbenchModules
    const base = userModules
      ? { ...MODULE_DEFAULTS, ...userModules }
      : { ...MODULE_DEFAULTS }
    setCustomVisible(base)

    // 排序始终展示全部模块（被上层阻止的也显示，但 checkbox 禁用）
    if (savedOrder && savedOrder.length > 0) {
      // 确保 savedOrder 包含所有模块（可能用户之前保存的排序缺了新增模块）
      const merged = [...savedOrder]
      ALL_WORKBENCH_MODULES.forEach(k => { if (!merged.includes(k)) merged.push(k) })
      setDragOrder(merged)
    } else {
      setDragOrder([...ALL_WORKBENCH_MODULES])
    }
    setShowCustomize(true)
  }, [member?.workbenchModules, savedOrder])

  const isAdmin =
    (user?.roles.includes('super_admin') && previewRole !== 'staff') || previewRole === 'admin'
  const quickActions = isAdmin ? quickActionsAdmin : quickActionsStaff

  const businessData = businessOverview(businessRange)
  const earningData = earningOverview(earningRange)

  const latestMessage = messages[0]

  const handleQuickAction = (route: string, action?: string) => {
    if (action === 'activity') {
      info('功能开发中')
      return
    }
    navigate(route)
  }

  const togglePreviewRole = () => {
    setPreviewRole(prev => {
      if (prev === 'admin') return 'staff'
      if (prev === 'staff') return null
      const real = user?.roles.includes('super_admin') ? 'admin' : 'staff'
      return real === 'admin' ? 'staff' : 'admin'
    })
  }

  const previewLabel = previewRole === 'admin' ? '超管' : previewRole === 'staff' ? '业务员' : null

  // ========== 模块渲染 ==========

  const earningModule = (
    <section key="earning" data-module="earning" className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 rounded-2xl p-4 shadow-sm border border-amber-100">
      <div className="absolute -top-8 -right-8 w-32 h-32 bg-amber-200/30 rounded-full blur-2xl" />
      <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-orange-200/30 rounded-full blur-2xl" />

      <div className="relative flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-amber-600" />
          </div>
          <h3 className="font-semibold text-gray-900">我的收益</h3>
        </div>
        <div className="flex bg-white/60 rounded-lg p-0.5">
          {timeTabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => setEarningRange(tab.value)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-md transition-colors',
                earningRange === tab.value ? 'bg-white text-amber-700 shadow-sm' : 'text-gray-500'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mb-4">
        <div className="text-xs text-gray-500 mb-1">预计收益</div>
        <div className="text-3xl font-bold text-gray-900">{formatAmount(earningData.totalAmount)}</div>
      </div>

      <div className="relative grid grid-cols-3 gap-3">
        <div className="bg-white/70 rounded-xl p-3">
          <div className="text-xs text-gray-500 mb-1">交易分佣</div>
          <div className="text-base font-semibold text-gray-900">{formatAmount(earningData.transactionCommission)}</div>
        </div>
        <div className="bg-white/70 rounded-xl p-3">
          <div className="text-xs text-gray-500 mb-1">AI 订阅分佣</div>
          <div className="text-base font-semibold text-gray-900">{formatAmount(earningData.aiSubscriptionCommission)}</div>
        </div>
        <div className="bg-white/70 rounded-xl p-3">
          <div className="text-xs text-gray-500 mb-1">硬件激励</div>
          <div className="text-base font-semibold text-gray-900">{formatAmount(earningData.hardwareIncentive)}</div>
        </div>
      </div>
    </section>
  )

  const businessModule = (
    <section key="business" data-module="business" className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">核心业务数据概览</h3>
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {timeTabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => setBusinessRange(tab.value)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-md transition-colors',
                businessRange === tab.value ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex bg-gray-100 rounded-lg p-0.5 mb-4">
        <button
          onClick={() => setBusinessTab('payment')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md transition-colors',
            businessTab === 'payment' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'
          )}
        >
          <CreditCard className="w-3.5 h-3.5" />
          商户支付
        </button>
        <button
          onClick={() => setBusinessTab('ai')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md transition-colors',
            businessTab === 'ai' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'
          )}
        >
          <Smartphone className="w-3.5 h-3.5" />
          旺宝精灵
        </button>
      </div>

      {businessTab === 'payment' ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-blue-50/70 rounded-xl p-3">
            <div className="text-xs text-gray-500 mb-1">交易金额</div>
            <div className="text-lg font-bold text-gray-900">{formatAmount(businessData.paymentAmount)}</div>
          </div>
          <div className="bg-blue-50/70 rounded-xl p-3">
            <div className="text-xs text-gray-500 mb-1">交易笔数</div>
            <div className="text-lg font-bold text-gray-900">{formatCount(businessData.paymentCount)}</div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-indigo-50/70 rounded-xl p-3">
            <div className="text-xs text-gray-500 mb-1">商户试用</div>
            <div className="text-lg font-bold text-gray-900">{formatCount(businessData.trialMerchantCount)}</div>
          </div>
          <div className="bg-indigo-50/70 rounded-xl p-3">
            <div className="text-xs text-gray-500 mb-1">商户订阅</div>
            <div className="text-lg font-bold text-gray-900">{formatCount(businessData.subscriptionMerchantCount)}</div>
          </div>
          <div className="bg-indigo-50/70 rounded-xl p-3">
            <div className="text-xs text-gray-500 mb-1">商户续费</div>
            <div className="text-lg font-bold text-gray-900">{formatCount(businessData.renewalMerchantCount)}</div>
          </div>
          <div className="bg-indigo-50/70 rounded-xl p-3">
            <div className="text-xs text-gray-500 mb-1">新增门店</div>
            <div className="text-lg font-bold text-gray-900">{formatCount(businessData.newBoundStoreCount)}</div>
          </div>
        </div>
      )}

      <button
        onClick={() => navigate('/app/data-center')}
        className="w-full mt-4 flex items-center justify-center gap-1 py-2.5 rounded-xl bg-gray-50 text-primary-600 text-sm font-medium active:bg-gray-100 transition-colors"
      >
        查看完整数据 <ChevronRight className="w-4 h-4" />
      </button>
    </section>
  )

  const todoModule = (
    <section key="todo" data-module="todo" className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">待办事项</h3>
        <button
          onClick={() => navigate('/app/todos')}
          className="flex items-center text-xs text-primary-600"
        >
          查看全部 <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {todoMeta.map(item => {
          const count = typeCounts[item.type] ?? 0
          return (
            <button
              key={item.type}
              onClick={() => navigate('/app/todos')}
              className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 active:bg-gray-50 text-left"
            >
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', item.color)}>
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg font-bold text-gray-900">{count}</div>
                <div className="text-xs text-gray-500">{item.label}</div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )

  const messageModule = (
    <section key="message" data-module="message" className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">重点消息</h3>
        <button
          onClick={() => navigate('/app/messages')}
          className="flex items-center text-xs text-primary-600"
        >
          查看全部 <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      {latestMessage ? (
        <button
          onClick={() => navigate('/app/messages')}
          className="w-full text-left p-3 rounded-xl bg-gray-50 active:bg-gray-100"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', messageTypeMeta[latestMessage.type].color)}>
              {messageTypeMeta[latestMessage.type].label}
            </span>
            {!latestMessage.isRead && (
              <span className="w-2 h-2 bg-red-500 rounded-full" />
            )}
            <span className="text-xs text-gray-400 ml-auto">{latestMessage.createdAt.slice(0, 10)}</span>
          </div>
          <div className="text-sm font-medium text-gray-900 mb-1">{latestMessage.title}</div>
          <div className="text-xs text-gray-500 line-clamp-2">{latestMessage.summary}</div>
        </button>
      ) : (
        <div className="text-center py-6 text-sm text-gray-400">暂无消息</div>
      )}
    </section>
  )

  const quickModule = (
    <section key="quick" data-module="quick" className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">常用功能</h3>
        <button
          onClick={() => navigate('/app/features')}
          className="text-xs text-primary-600 font-medium"
        >
          查看全部
        </button>
      </div>
      <div className="grid grid-cols-4 gap-4">
        {quickActions.map(action => (
          <button
            key={action.label}
            onClick={() => handleQuickAction(action.route, action.action)}
            className="flex flex-col items-center gap-2 active:opacity-80"
          >
            <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-sm', action.color)}>
              <action.icon className="w-6 h-6" />
            </div>
            <span className="text-xs text-gray-700 text-center leading-tight">{action.label}</span>
          </button>
        ))}
      </div>
    </section>
  )

  // ──── 展业必备模块 ────
  const essentialQuickActions = [
    { label: '新增商户', icon: Plus, color: 'bg-green-500', route: '/app/merchants/register' },
    { label: '扫码激活', icon: ScanLine, color: 'bg-blue-500', route: '/app/scan' },
  ]

  const essentialModule = (
    <section className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-4 h-4 text-orange-500" />
        <h3 className="font-semibold text-gray-900">展业必备</h3>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {essentialQuickActions.map(action => (
          <button
            key={action.label}
            onClick={() => handleQuickAction(action.route, '')}
            className="flex flex-col items-center gap-3 p-4 bg-gray-50 rounded-2xl active:bg-gray-100"
          >
            <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-sm', action.color)}>
              <action.icon className="w-6 h-6" />
            </div>
            <span className="text-xs text-gray-700 font-medium">{action.label}</span>
          </button>
        ))}
      </div>
    </section>
  )

  // ========== 下级服务商作业概览模块 ==========

  type PerfSortField = 'merchants' | 'subscriptions' | 'devices'

  const [perfTime, setPerfTime] = useState<TimeRange>('today')
  const [perfSort, setPerfSort] = useState<PerfSortField>('merchants')
  const [perfSortDir, setPerfSortDir] = useState<'desc' | 'asc'>('desc')

  // 下级服务商数据
  const subPerfData = useMemo(() => {
    const now = new Date()
    const todayStr = now.toISOString().slice(0, 10)
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`

    return subProviders.map(sp => {
      const spMerchants = merchants.filter(m => m.serviceProviderId === sp.id)
      const spMerchantIds = spMerchants.map(m => m.id)

      // 新增商户
      const newMerchants = spMerchants.filter(m => {
        const d = m.createdAt.slice(0, 10)
        return perfTime === 'today' ? d === todayStr : d >= monthStart
      }).length

      // 新增订阅 AI
      const newSubs = subscriptionOrders.filter(o => {
        const d = o.createdAt.slice(0, 10)
        const inRange = perfTime === 'today' ? d === todayStr : d >= monthStart
        return inRange && spMerchantIds.includes(o.merchantId)
      }).length

      // 新增已激活设备
      const spStoreIds = spMerchants.flatMap(m => (m.stores || []).map(s => s.id))
      const newDevices = devices.filter(d => {
        if (!d.isActivated || !d.storeId || !spStoreIds.includes(d.storeId)) return false
        const ad = d.boundAt?.slice(0, 10) || ''
        return perfTime === 'today' ? ad === todayStr : ad >= monthStart
      }).length

      return { id: sp.id, name: sp.name, merchants: newMerchants, subscriptions: newSubs, devices: newDevices }
    })
  }, [subProviders, teamMembers, merchants, subscriptionOrders, devices, perfTime])

  // 排序
  const sortedSub = useMemo(() => {
    const data = [...subPerfData]
    data.sort((a, b) => {
      const diff = perfSortDir === 'desc' ? b[perfSort] - a[perfSort] : a[perfSort] - b[perfSort]
      return diff
    })
    return data
  }, [subPerfData, perfSort, perfSortDir])

  const handleSortClick = (field: PerfSortField) => {
    if (perfSort === field) {
      setPerfSortDir(d => d === 'desc' ? 'asc' : 'desc')
    } else {
      setPerfSort(field)
      setPerfSortDir('desc')
    }
  }

  const sortIndicator = (field: PerfSortField) => {
    if (perfSort !== field) return null
    return <span className="ml-1 text-[10px]">{perfSortDir === 'desc' ? '↓' : '↑'}</span>
  }

  const colHeaders = (
    <div className="flex items-center text-[10px] text-gray-400 px-1 mb-1">
      <span className="flex-1">名称</span>
      <button onClick={() => handleSortClick('merchants')} className="w-12 text-right shrink-0">新增商户{sortIndicator('merchants')}</button>
      <button onClick={() => handleSortClick('subscriptions')} className="w-12 text-right shrink-0">订阅AI{sortIndicator('subscriptions')}</button>
      <button onClick={() => handleSortClick('devices')} className="w-12 text-right shrink-0">激活设备{sortIndicator('devices')}</button>
    </div>
  )

  const dataList = sortedSub

  const performanceModule = (
    <section key="performance" className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">下级服务商作业概览</h3>
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {timeTabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => setPerfTime(tab.value)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-md transition-colors',
                perfTime === tab.value ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'
              )}
            >{tab.label}</button>
          ))}
        </div>
      </div>

      {colHeaders}

      <div className="space-y-1">
        {dataList.map((row, idx) => (
          <div key={row.id} className={cn('flex items-center px-2 py-2 rounded-lg text-sm', idx % 2 === 0 ? 'bg-gray-50' : 'bg-white')}>
            <span className="flex-1 truncate mr-2">{row.name}</span>
            <span className="w-12 text-right font-medium text-gray-900">{row.merchants}</span>
            <span className="w-12 text-right font-medium text-gray-900">{row.subscriptions}</span>
            <span className="w-12 text-right font-medium text-gray-900">{row.devices}</span>
          </div>
        ))}
        {dataList.length === 0 && <div className="text-center py-6 text-sm text-gray-400">暂无数据</div>}
      </div>
    </section>
  )

  const moduleMap: Record<WorkbenchModuleKey, React.ReactNode> = {
    earning: earningModule,
    business: businessModule,
    essential: essentialModule,
    todo: todoModule,
    message: messageModule,
    quick: quickModule,
    performance: performanceModule,
  }

  // ========== 拖拽处理（桌面端）+ 排序按钮 ==========

  const handleDragStart = useCallback((idx: number) => {
    setDragIdx(idx)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent, idx: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragIdx === null || dragIdx === idx) return
    setDragOrder(prev => {
      const next = [...prev]
      const from = dragIdx
      const [item] = next.splice(from, 1)
      next.splice(idx, 0, item)
      return next
    })
    setDragIdx(idx)
  }, [dragIdx])

  const handleDragEnd = useCallback(() => {
    setDragIdx(null)
  }, [])

  // ========== 排序按钮：上移 / 下移 ==========

  const handleMoveUp = useCallback((idx: number) => {
    if (idx === 0) return
    setDragOrder(prev => {
      const next = [...prev]
      ;[next[idx - 1], next[idx]] = [next[idx], next[idx - 1]]
      return next
    })
  }, [])

  const handleMoveDown = useCallback((idx: number) => {
    setDragOrder(prev => {
      if (idx >= prev.length - 1) return prev
      const next = [...prev]
      ;[next[idx], next[idx + 1]] = [next[idx + 1], next[idx]]
      return next
    })
  }, [])

  // ========== 个人自定义：保存可见性 + 排序 ==========

  const handleSaveCustomize = useCallback(() => {
    if (!user?.id) return
    const member = teamMembers.find(m => m.id === user.id)
    if (!member) return
    const orderedVisible = dragOrder.filter(k => customVisible[k] !== false)
    // 使用 updateTeamMember 持久化个人偏好
    updateTeamMember(user.id, {
      ...member,
      workbenchModules: { ...customVisible },
      workbenchOrder: orderedVisible,
    })
    // 先弹 toast，再关闭弹窗
    success('工作台配置已保存')
    setShowCustomize(false)
  }, [user, teamMembers, dragOrder, customVisible, updateTeamMember, success])

  return (
    <div className="p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">欢迎回来，{user?.realName}</p>
          <h2 className="text-lg font-bold text-gray-900">{user?.serviceProviderName}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openCustomize}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-full bg-white text-gray-500 shadow-sm border border-gray-200 active:bg-gray-50"
          >
            <Settings2 className="w-3.5 h-3.5" />
            自定义
          </button>
          <button
            onClick={togglePreviewRole}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-full bg-white text-primary-600 shadow-sm border border-primary-100 active:bg-primary-50"
          >
            {previewLabel ? `切:${previewLabel}` : '切换角色'}
          </button>
          <button
            onClick={() => navigate('/app/messages')}
            className="relative p-2 rounded-full bg-white text-gray-600 shadow-sm active:bg-gray-50"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 模块列表（按排序顺序 + 可见性过滤）*/}
      {dragOrder
        .filter(k => moduleVisible[k])
        .map((key, idx) => (
          <div
            key={key}
            draggable
            onDragStart={() => handleDragStart(idx)}
            onDragOver={e => handleDragOver(e, idx)}
            onDragEnd={handleDragEnd}
            className={cn(
              'relative group',
              dragIdx === idx && 'opacity-50'
            )}
          >
            {/* 拖拽手柄（悬浮显示）*/}
            <div className="absolute -left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10">
              <GripVertical className="w-4 h-4 text-gray-300" />
            </div>
            {moduleMap[key]}
          </div>
        ))}
      {visibleModules.length === 0 && (
        <div className="text-center py-12 text-sm text-gray-400">
          暂无可见模块，请点击右上角「自定义」调整
        </div>
      )}

      {/* ========== 工作台自定义弹窗 ========== */}
      {showCustomize && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">自定义工作台</h3>
              <button onClick={() => setShowCustomize(false)} className="p-1 text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto">
              <p className="text-xs text-gray-500 mb-4">拖拽调整模块排序，勾选控制模块可见。仅影响您个人的工作台展示。</p>

              <div className="space-y-2">
                {dragOrder.map((key, idx) => {
                  const blocked = blockedByAdmin[key]
                  const isFirst = idx === 0
                  const isLast = idx === dragOrder.length - 1
                  return (
                  <div
                    key={key}
                    data-drag-item
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    onDragOver={e => handleDragOver(e, idx)}
                    onDragEnd={handleDragEnd}
                      className={cn(
                        'flex items-center gap-2 p-3 rounded-xl border transition-colors',
                        blocked ? 'bg-gray-100 border-gray-200' : customVisible[key] ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-100 opacity-60',
                        dragIdx === idx && 'border-primary-300 bg-primary-50'
                      )}
                    >
                      <GripVertical className="w-4 h-4 text-gray-300 cursor-grab active:cursor-grabbing shrink-0 hidden sm:block" />
                      <button
                        onClick={() => {
                          if (blocked) return
                          setCustomVisible(prev => ({ ...prev, [key]: !prev[key] }))
                        }}
                        disabled={blocked}
                        className={cn(
                          'w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors',
                          blocked
                            ? 'border-gray-200 bg-gray-100 cursor-not-allowed'
                            : customVisible[key]
                              ? 'bg-primary-600 border-primary-600 text-white'
                              : 'border-gray-300 bg-white'
                        )}
                      >
                      {(customVisible[key] || blocked) && (
                        <svg className={cn('w-3 h-3', blocked && 'text-gray-300')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                    <span className={cn('flex-1 text-sm', blocked ? 'text-gray-400' : 'text-gray-700')}>{WORKBENCH_MODULE_LABELS[key]}</span>
                    {blocked && <span className="text-xs text-gray-400 shrink-0">管理员已禁用</span>}
                    {/* 排序按钮 */}
                    <div className="flex items-center gap-0 shrink-0">
                      <button
                        onClick={() => handleMoveUp(idx)}
                        disabled={isFirst}
                        className={cn(
                          'w-5 h-5 flex items-center justify-center rounded transition-colors focus:outline-none',
                          isFirst ? 'text-gray-200 cursor-not-allowed' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                        )}
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveDown(idx)}
                        disabled={isLast}
                        className={cn(
                          'w-5 h-5 flex items-center justify-center rounded transition-colors focus:outline-none',
                          isLast ? 'text-gray-200 cursor-not-allowed' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                        )}
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )})}
              </div>
            </div>

            <div className="p-4 border-t border-gray-100 flex gap-3">
              <button
                onClick={() => setShowCustomize(false)}
                className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 text-sm font-medium active:bg-gray-200"
              >
                取消
              </button>
              <button
                onClick={handleSaveCustomize}
                className="flex-1 py-3 rounded-xl bg-primary-600 text-white text-sm font-medium active:bg-primary-700"
              >
                保存配置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
