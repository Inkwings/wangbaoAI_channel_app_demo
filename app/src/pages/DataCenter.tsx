import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ArrowUpRight, ArrowDownRight, Calendar, TrendingUp, TrendingDown, Users, Store, ShoppingBag, Play, Ticket, BarChart3, Target, Activity, Package, ChevronDown, ChevronUp, AlertTriangle, Clock } from 'lucide-react'
import { useDashboard } from '@/hooks/useDashboard'
import { useAuth } from '@/hooks/useAuth'
import { useMerchantContext } from '@/hooks/useMerchants'
import {
  mockRefundTransactions,
  mockLostStores,
  mockTeamRankings,
  mockStaffRankings,
  mockAiPlaybackData,
  mockCouponData,
  mockConversionData,
  mockActiveMerchantIds,
  mockTodayNewMerchantCount,
  mockTodayNewStoreCount,
  mockMerchantAuditFailed,
  mockMerchantNetworkSuccess,
  mockDevices,
  mockAiAlertCount,
  mockAiAlerts,
  mockExpiringMerchantCount,
  mockExpiringMerchants,
  mockMonthlySubscriptionRevenue,
  mockDeviceRevenue,
  mockMonthlyRevenueData,
  mockTotalMerchantCount,
  mockActiveMerchantCount,
  mockDeviceActivatedCount,
  mockTrialToPaidRate,
  mockRenewalRate,
  mockLostStoreCount,
  mockDeviceActivationTrend,
  mockTrialMerchantTrend,
  mockSubscriptionTrend,
  mockRenewalTrend,
  mockNewStoreTrend,
  mockMerchantDeviceTrend,
  mockTotalMerchantTrend,
  mockActiveMerchantTrend,
  mockTotalRevenueTrend,
  mockMonthlySubRevenueTrend,
  mockDeviceRevenueTrend,
  mockDeviceActivatedTrend_val,
  mockTrialToPaidTrend,
  mockRenewalRateTrend,
  mockLostStoreTrend,
  mockCoreDataDailyTrend,
  mockCoreDataPeriods,
} from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import type { TimeRange, CustomTimeRange } from '@/types'

type DataTab = 'payment' | 'ai'

function formatAmount(cents: number) {
  if (cents >= 10000) return '¥' + (cents / 10000).toFixed(1) + '万'
  return '¥' + (cents / 100).toFixed(2)
}

function formatCount(n: number) {
  if (n >= 10000) return (n / 10000).toFixed(1) + '万'
  return n.toLocaleString()
}

function formatDateInput(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function parseDate(s: string): Date {
  return new Date(s + 'T00:00:00')
}

function isWithinDays(d: Date, days: number) {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const target = new Date(now)
  target.setDate(target.getDate() - days + 1)
  return d >= target
}

function MetricCard({ label, value, suffix, trend, icon: Icon, color }: {
  label: string; value: string; suffix?: string; trend?: string; icon?: React.ComponentType<{ className?: string }>; color?: string;
}) {
  return (
    <div className="bg-white rounded-xl p-4 border border-gray-50">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500">{label}</span>
        {Icon && <Icon className={cn('w-4 h-4', color || 'text-primary-500')} />}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-bold text-gray-900">{value}</span>
        {suffix && <span className="text-xs text-gray-400">{suffix}</span>}
      </div>
      {trend && (
        <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
          <ArrowUpRight className="w-3 h-3" />
          {trend}
        </div>
      )}
    </div>
  )
}

function SectionHeader({ title, icon: Icon }: { title: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon className="w-4 h-4 text-primary-600" />
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
    </div>
  )
}

function TrendBadge({ value, good, inverse }: { value: string; good?: boolean; inverse?: boolean }) {
  const isGood = inverse ? !good : good
  return (
    <div className={cn(
      'flex items-center gap-0.5 mt-1 text-[10px] font-medium',
      isGood ? 'text-green-600' : 'text-red-500'
    )}>
      {isGood ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
      环比 {value}
    </div>
  )
}

function MetricCardTrend({ label, value, suffix, trend, good, inverse, icon: Icon, color }: {
  label: string; value: string; suffix?: string; trend?: string; good?: boolean; inverse?: boolean; icon?: React.ComponentType<{ className?: string }>; color?: string;
}) {
  return (
    <div className="bg-white rounded-xl p-4 border border-gray-50">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-500">{label}</span>
        {Icon && <Icon className={cn('w-4 h-4', color || 'text-primary-500')} />}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-bold text-gray-900">{value}</span>
        {suffix && <span className="text-xs text-gray-400">{suffix}</span>}
      </div>
      {trend && <TrendBadge value={trend} good={good} inverse={inverse} />}
    </div>
  )
}

function PlaceholderCard({ title }: { title: string }) {
  return (
    <div className="bg-white rounded-xl p-4 border border-gray-50 mb-3">
      <div className="flex items-center gap-2 mb-3">
        <BarChart3 className="w-4 h-4 text-gray-400" />
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="h-24 bg-gray-50 rounded-lg flex items-center justify-center text-xs text-gray-400">
        图表区域 — 数据接入中
      </div>
    </div>
  )
}

export default function DataCenter() {
  const navigate = useNavigate()
  const { businessOverview } = useDashboard()
  const { user } = useAuth()
  const { merchants } = useMerchantContext()

  const [dataTab, setDataTab] = useState<DataTab>('payment')
  const [timeRange, setTimeRange] = useState<TimeRange>('today')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [showCustomPicker, setShowCustomPicker] = useState(false)
  const [showAlerts, setShowAlerts] = useState(false)
  const [showExpiring, setShowExpiring] = useState(false)
  const [showRevenueChart, setShowRevenueChart] = useState(false)
  const [showDeviceTrend, setShowDeviceTrend] = useState(false)
  const [coreDetailKey, setCoreDetailKey] = useState<'trial' | 'subscription' | 'renewal' | 'newStore' | null>(null)

  const customTimeRange: CustomTimeRange | undefined = useMemo(() => {
    if (timeRange !== 'custom' || !customStart || !customEnd) return undefined
    return { start: customStart, end: customEnd }
  }, [timeRange, customStart, customEnd])

  const overview = useMemo(
    () => businessOverview(timeRange, customTimeRange),
    [businessOverview, timeRange, customTimeRange]
  )

  // 退款
  const refundTotal = useMemo(() => {
    let total = 0
    for (const t of mockRefundTransactions) {
      let inRange = false
      if (timeRange === 'today') inRange = t.createdAt === formatDateInput(new Date())
      else if (timeRange === 'week') inRange = isWithinDays(parseDate(t.createdAt), 7)
      else if (timeRange === 'month') {
        const now = new Date()
        inRange = parseDate(t.createdAt).getMonth() === now.getMonth() &&
          parseDate(t.createdAt).getFullYear() === now.getFullYear()
      } else if (customTimeRange) {
        inRange = t.createdAt >= customTimeRange.start && t.createdAt <= customTimeRange.end
      }
      if (inRange) total += t.count
    }
    return total
  }, [timeRange, customTimeRange])

  const refundAmount = useMemo(() => {
    let total = 0
    for (const t of mockRefundTransactions) {
      let inRange = false
      if (timeRange === 'today') inRange = t.createdAt === formatDateInput(new Date())
      else if (timeRange === 'week') inRange = isWithinDays(parseDate(t.createdAt), 7)
      else if (timeRange === 'month') {
        const now = new Date()
        inRange = parseDate(t.createdAt).getMonth() === now.getMonth() &&
          parseDate(t.createdAt).getFullYear() === now.getFullYear()
      } else if (customTimeRange) {
        inRange = t.createdAt >= customTimeRange.start && t.createdAt <= customTimeRange.end
      }
      if (inRange) total += t.amount
    }
    return total
  }, [timeRange, customTimeRange])

  const lostStoreCount = mockLostStores.length

  // AI 数据
  const scopedDevices = useMemo(
    () => mockDevices.filter(d => d.serviceProviderId === user?.serviceProviderId),
    [user]
  )
  const totalDevices = scopedDevices.length
  const activeDevices = scopedDevices.filter(d => d.isActivated).length
  const onlineDevices = scopedDevices.filter(d => d.onlineStatus === 'online').length

  const scopedMerchants = useMemo(
    () => merchants.filter(m => m.serviceProviderId === user?.serviceProviderId),
    [merchants, user]
  )
  const subscriptionCount = scopedMerchants.filter(m => {
    // merchants with active subscriptions
    return m.networkStatus === 'approved'
  }).length

  const todayVoiceCount = scopedDevices.reduce((sum, d) => sum + d.dailyVoiceCount, 0)

  const applyCustom = () => {
    if (!customStart || !customEnd) return
    const start = parseDate(customStart)
    const end = parseDate(customEnd)
    const diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    if (diff < 0) return
    if (diff > 90) return
    setShowCustomPicker(false)
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="h-12 flex items-center px-4 gap-2">
          <button onClick={() => navigate('/app/workbench')} className="p-1 -ml-1">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-base font-semibold text-gray-900">数据中心</h1>
        </div>

        {/* Time filter */}
        <div className="px-4 pb-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {[
              { key: 'today', label: '今日' },
              { key: 'week', label: '本周' },
              { key: 'month', label: '本月' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => { setTimeRange(t.key as TimeRange); setShowCustomPicker(false) }}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors',
                  timeRange === t.key && !showCustomPicker
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600'
                )}
              >
                {t.label}
              </button>
            ))}
            <button
              onClick={() => { setTimeRange('custom'); setShowCustomPicker(!showCustomPicker) }}
              className={cn(
                'flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors',
                timeRange === 'custom'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600'
              )}
            >
              <Calendar className="w-3 h-3" />
              自定义
            </button>
          </div>

          {showCustomPicker && (
            <div className="mt-2 flex items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={e => setCustomStart(e.target.value)}
                max={customEnd || undefined}
                className="flex-1 text-xs bg-gray-50 rounded-lg px-3 py-2 border border-gray-100"
              />
              <span className="text-xs text-gray-400">至</span>
              <input
                type="date"
                value={customEnd}
                onChange={e => setCustomEnd(e.target.value)}
                min={customStart || undefined}
                max={customStart ? formatDateInput(new Date(parseDate(customStart).getTime() + 90 * 24 * 60 * 60 * 1000)) : undefined}
                className="flex-1 text-xs bg-gray-50 rounded-lg px-3 py-2 border border-gray-100"
              />
              <button
                onClick={applyCustom}
                className="px-3 py-2 rounded-lg bg-primary-600 text-white text-xs font-medium"
              >
                确定
              </button>
            </div>
          )}
        </div>

        {/* Tab switch */}
        <div className="px-4 pb-2 flex border-b border-gray-100">
          <button
            onClick={() => setDataTab('payment')}
            className={cn(
              'flex-1 pb-2 text-sm font-medium text-center border-b-2 transition-colors',
              dataTab === 'payment' ? 'text-primary-600 border-primary-600' : 'text-gray-500 border-transparent'
            )}
          >
            支付
          </button>
          <button
            onClick={() => setDataTab('ai')}
            className={cn(
              'flex-1 pb-2 text-sm font-medium text-center border-b-2 transition-colors',
              dataTab === 'ai' ? 'text-primary-600 border-primary-600' : 'text-gray-500 border-transparent'
            )}
          >
            旺宝精灵
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {dataTab === 'payment' && (
          <>
            {/* 1. 今日新增 */}
            <section>
              <SectionHeader title="今日新增" icon={Store} />
              <div className="grid grid-cols-3 gap-3">
                <MetricCard label="新增商户" value={String(mockTodayNewMerchantCount)} suffix="家" icon={Store} color="text-blue-500" />
                <MetricCard label="新增门店" value={String(mockTodayNewStoreCount)} suffix="家" icon={Store} color="text-green-500" />
                <MetricCard label="活跃商户" value={String(mockActiveMerchantIds.size)} suffix="家" trend="近3个月有交易" icon={Activity} color="text-orange-500" />
              </div>
            </section>

            {/* 2. 商户概览 */}
            <section>
              <SectionHeader title="商户概览" icon={Users} />
              <div className="grid grid-cols-2 gap-3">
                <MetricCard label="审核失败" value={String(mockMerchantAuditFailed)} suffix="户" icon={TrendingDown} color="text-red-500" />
                <MetricCard label="入网成功" value={String(mockMerchantNetworkSuccess)} suffix="户" icon={TrendingUp} color="text-green-500" />
              </div>
            </section>

            {/* 3. 流失门店概览 */}
            <section>
              <SectionHeader title="流失门店概览" icon={TrendingDown} />
              <div className="bg-white rounded-xl p-4 border border-gray-50">
                <div className="flex items-center gap-4 mb-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{lostStoreCount}</div>
                    <div className="text-xs text-gray-500 mt-1">流失门店</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-gray-500">流失率</div>
                    <div className="text-sm font-medium text-amber-600">
                      {scopedMerchants.length > 0
                        ? ((lostStoreCount / scopedMerchants.length) * 100).toFixed(1)
                        : '0'}%
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {mockLostStores.slice(0, 3).map(s => (
                    <div key={s.id} className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-gray-800">{s.name}</span>
                        <span className="text-gray-400 ml-2">{s.merchantName}</span>
                      </div>
                      <span className="text-gray-400">{s.lostAt}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. 交易概览 */}
            <section>
              <SectionHeader title="交易概览" icon={ShoppingBag} />
              <div className="grid grid-cols-2 gap-3">
                <MetricCard label="交易笔数" value={formatCount(overview.paymentCount)} suffix="笔" />
                <MetricCard label="交易金额" value={formatAmount(overview.paymentAmount)} />
                <MetricCard
                  label="笔均金额"
                  value={overview.paymentCount > 0
                    ? '¥' + (overview.paymentAmount / overview.paymentCount / 100).toFixed(2)
                    : '¥0.00'}
                />
                <div>
                  <MetricCard label="退款笔数" value={String(refundTotal)} suffix="笔" />
                  <div className="text-xs text-gray-400 mt-1 ml-1">
                    退款金额 {formatAmount(refundAmount)}
                  </div>
                </div>
              </div>
            </section>

            {/* 5. 团队作业概览 */}
            <section>
              <SectionHeader title="团队作业概览" icon={Target} />
              <div className="bg-white rounded-xl p-4 border border-gray-50">
                <div className="grid grid-cols-3 gap-2 mb-3 text-xs text-gray-500">
                  <span></span>
                  <span className="text-right">新增商户</span>
                  <span className="text-right">活跃商户</span>
                </div>
                <div className="space-y-2">
                  {mockTeamRankings.map((t, i) => (
                    <div key={t.id} className="flex items-center gap-2 text-sm">
                      <span className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold',
                        i === 0 ? 'bg-amber-100 text-amber-700' :
                        i === 1 ? 'bg-gray-100 text-gray-500' :
                        i === 2 ? 'bg-orange-50 text-orange-600' :
                        'bg-gray-50 text-gray-400'
                      )}>{i + 1}</span>
                      <span className="flex-1 text-gray-800 truncate">{t.name}</span>
                      <span className="w-12 text-right text-gray-600">{t.newMerchants}</span>
                      <span className="w-12 text-right text-gray-600">{t.activeMerchants}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 6. 人员作业概览 */}
            <section>
              <SectionHeader title="人员作业概览" icon={Users} />
              <div className="bg-white rounded-xl p-4 border border-gray-50">
                <div className="grid grid-cols-4 gap-2 mb-3 text-xs text-gray-500">
                  <span></span>
                  <span className="text-right">新增商户</span>
                  <span className="text-right">活跃商户</span>
                  <span className="text-right">新增设备</span>
                </div>
                <div className="space-y-2">
                  {mockStaffRankings.map((t, i) => (
                    <div key={t.id} className="flex items-center gap-2 text-sm">
                      <span className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold',
                        i === 0 ? 'bg-amber-100 text-amber-700' :
                        i === 1 ? 'bg-gray-100 text-gray-500' :
                        i === 2 ? 'bg-orange-50 text-orange-600' :
                        'bg-gray-50 text-gray-400'
                      )}>{i + 1}</span>
                      <span className="flex-1 text-gray-800 truncate">{t.name}</span>
                      <span className="w-10 text-right text-gray-600">{t.newMerchants}</span>
                      <span className="w-10 text-right text-gray-600">{t.activeMerchants}</span>
                      <span className="w-10 text-right text-gray-600">{t.newDevices}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {dataTab === 'ai' && (
          <>
            {/* 1. 核心数据 */}
            <section>
              <SectionHeader title="核心数据" icon={Activity} />
              <div className="grid grid-cols-2 gap-3 mb-3">
                {([
                  { key: 'trial' as const, label: '商户试用', value: overview.trialMerchantCount, trend: mockTrialMerchantTrend, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200', fill: '#3b82f6' },
                  { key: 'subscription' as const, label: '商户订阅', value: overview.subscriptionMerchantCount, trend: mockSubscriptionTrend, icon: ShoppingBag, color: 'text-purple-500', bg: 'bg-purple-50', border: 'border-purple-200', fill: '#8b5cf6' },
                  { key: 'renewal' as const, label: '商户续费', value: overview.renewalMerchantCount, trend: mockRenewalTrend, icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50', border: 'border-green-200', fill: '#22c55e' },
                  { key: 'newStore' as const, label: '新增门店', value: overview.newBoundStoreCount, trend: mockNewStoreTrend, icon: Store, color: 'text-indigo-500', bg: 'bg-indigo-50', border: 'border-indigo-200', fill: '#6366f1' },
                ]).map(m => {
                  const isActive = coreDetailKey === m.key
                  return (
                    <div
                      key={m.key}
                      onClick={() => setCoreDetailKey(isActive ? null : m.key)}
                      className={cn(
                        'rounded-xl p-4 border cursor-pointer transition-all active:scale-[0.98]',
                        isActive ? `${m.bg} ${m.border}` : 'bg-white border-gray-50'
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-500">{m.label}</span>
                        <m.icon className={cn('w-4 h-4', m.color)} />
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-bold text-gray-900">{m.value}</span>
                        <span className="text-xs text-gray-400">家</span>
                      </div>
                      <TrendBadge value={m.trend} good />
                    </div>
                  )
                })}
              </div>

              {/* 展开详情面板 */}
              {coreDetailKey && (
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-in">
                  {/* 周期对比 */}
                  <div className="px-4 pt-3 pb-2 border-b border-gray-50">
                    <div className="text-xs font-medium text-gray-700 mb-2">周期对比</div>
                    {mockCoreDataPeriods.map((period, pi) => {
                      const getValue = (k: typeof coreDetailKey): [number, number] => {
                        switch (k) {
                          case 'trial': return [period.trialCurrent, period.trialCompare]
                          case 'subscription': return [period.subscriptionCurrent, period.subscriptionCompare]
                          case 'renewal': return [period.renewalCurrent, period.renewalCompare]
                          case 'newStore': return [period.newStoreCurrent, period.newStoreCompare]
                        }
                      }
                      const [curr, prev] = getValue(coreDetailKey)
                      const diff = curr - prev
                      const pct = prev > 0 ? ((diff / prev) * 100).toFixed(1) : '0'
                      const isUp = diff >= 0
                      return (
                        <div key={pi} className={cn('flex items-center justify-between py-1.5', pi < mockCoreDataPeriods.length - 1 && 'border-b border-gray-50')}>
                          <span className="text-xs text-gray-500">{period.label}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-800">{curr}</span>
                            <span className={cn('text-[10px] font-medium', isUp ? 'text-green-600' : 'text-red-500')}>
                              {isUp ? '+' : ''}{diff} ({isUp ? '+' : ''}{pct}%)
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* 近7日趋势 */}
                  <div className="px-4 py-3">
                    <div className="text-xs font-medium text-gray-700 mb-2">近7日趋势</div>
                    <div className="flex items-end gap-1.5 h-28">
                      {mockCoreDataDailyTrend.map((item) => {
                        const allMax = Math.max(...mockCoreDataDailyTrend.map(d => {
                          switch (coreDetailKey) {
                            case 'trial': return d.trialCount
                            case 'subscription': return d.subscriptionCount
                            case 'renewal': return d.renewalCount
                            case 'newStore': return d.newStoreCount
                          }
                        }))
                        const val = (() => {
                          switch (coreDetailKey) {
                            case 'trial': return item.trialCount
                            case 'subscription': return item.subscriptionCount
                            case 'renewal': return item.renewalCount
                            case 'newStore': return item.newStoreCount
                          }
                        })()
                        const heightPct = allMax > 0 ? (val / allMax) * 100 : 0
                        const colors = { trial: '#3b82f6', subscription: '#8b5cf6', renewal: '#22c55e', newStore: '#6366f1' }
                        return (
                          <div key={item.date} className="flex-1 flex flex-col items-center gap-1">
                            <span className="text-[9px] text-gray-500 font-medium">{val}</span>
                            <div className="w-full rounded-t-sm" style={{ height: `${heightPct}%`, minHeight: 4, backgroundColor: colors[coreDetailKey] }} />
                            <span className="text-[9px] text-gray-400">{item.date.slice(8)}日</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* 2. 异常概览 */}
            <section>
              <SectionHeader title="异常概览" icon={AlertTriangle} />
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white rounded-xl p-4 border border-gray-50 cursor-pointer" onClick={() => setShowAlerts(!showAlerts)}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500">异常提醒</span>
                    <div className="flex items-center gap-0.5">
                      <span className="text-lg font-bold text-red-500">{mockAiAlertCount}</span>
                      <span className="text-xs text-gray-400">条</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-400">点击查看详情</span>
                    {showAlerts ? <ChevronUp className="w-3 h-3 text-gray-400" /> : <ChevronDown className="w-3 h-3 text-gray-400" />}
                  </div>
                </div>
                <MetricCardTrend label="离线设备" value={String(scopedDevices.filter(d => d.onlineStatus === 'offline').length)} suffix="台" color="text-amber-500" />
                <div className="bg-white rounded-xl p-4 border border-gray-50 cursor-pointer" onClick={() => setShowExpiring(!showExpiring)}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500">到期商户</span>
                    <div className="flex items-center gap-0.5">
                      <span className="text-lg font-bold text-amber-500">{mockExpiringMerchantCount}</span>
                      <span className="text-xs text-gray-400">家</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-400">点击查看详情</span>
                    {showExpiring ? <ChevronUp className="w-3 h-3 text-gray-400" /> : <ChevronDown className="w-3 h-3 text-gray-400" />}
                  </div>
                </div>
              </div>

              {/* 异常提醒明细 */}
              {showAlerts && (
                <div className="mt-2 bg-white rounded-xl border border-red-50 overflow-hidden">
                  {mockAiAlerts.map((a, i) => (
                    <div key={a.id} className={cn('px-4 py-2.5 flex items-start gap-2.5', i < mockAiAlerts.length - 1 && 'border-b border-gray-50')}>
                      <div className={cn(
                        'w-1.5 h-1.5 rounded-full mt-1.5 shrink-0',
                        a.level === 'high' ? 'bg-red-500' : a.level === 'medium' ? 'bg-amber-500' : 'bg-blue-400'
                      )} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-gray-800 truncate">{a.merchantName}</span>
                          <span className={cn(
                            'text-[10px] px-1 py-0.5 rounded',
                            a.level === 'high' ? 'bg-red-50 text-red-600' : a.level === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                          )}>
                            {a.level === 'high' ? '高危' : a.level === 'medium' ? '中危' : '低危'}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5">{a.description}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">{a.createdAt}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 到期商户明细 */}
              {showExpiring && (
                <div className="mt-2 bg-white rounded-xl border border-amber-50 overflow-hidden">
                  {mockExpiringMerchants.map((m, i) => (
                    <div key={m.id} className={cn('px-4 py-2.5 flex items-center justify-between', i < mockExpiringMerchants.length - 1 && 'border-b border-gray-50')}>
                      <div className="flex items-center gap-2 min-w-0">
                        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="text-xs text-gray-800 truncate">{m.merchantName}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-50 text-gray-500 shrink-0">
                          {m.expireType === 'subscription' ? '订阅到期' : '证件到期'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={cn('text-xs font-medium', m.daysLeft <= 7 ? 'text-red-500' : m.daysLeft <= 15 ? 'text-amber-500' : 'text-gray-500')}>
                          剩{m.daysLeft}天
                        </span>
                        <span className="text-[10px] text-gray-400">{m.expireDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 3. 经营概览 */}
            <section>
              <SectionHeader title="经营概览" icon={Store} />
              <div className="space-y-3">
                <div className="bg-white rounded-xl p-4 border border-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500">商户设备数据</span>
                    <TrendBadge value={mockMerchantDeviceTrend} good />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center flex-1">
                      <div className="text-xl font-bold text-blue-600">{formatCount(scopedMerchants.length)}</div>
                      <div className="text-[10px] text-gray-400 mt-1">商户</div>
                    </div>
                    <div className="w-px h-8 bg-gray-100" />
                    <div className="text-center flex-1">
                      <div className="text-xl font-bold text-purple-600">{formatCount(scopedDevices.length)}</div>
                      <div className="text-[10px] text-gray-400 mt-1">设备</div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <MetricCardTrend label="总商户数" value={String(mockTotalMerchantCount)} suffix="家" trend={mockTotalMerchantTrend} good />
                  <MetricCardTrend label="活跃商户数" value={String(mockActiveMerchantCount)} suffix="家" trend={mockActiveMerchantTrend} good icon={TrendingUp} color="text-green-500" />
                </div>
              </div>
            </section>

            {/* 4. 收入概览 */}
            <section>
              <SectionHeader title="收入概览" icon={ShoppingBag} />
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white rounded-xl p-4 border border-gray-50">
                  <div className="text-xs text-gray-500 mb-1">收入统计</div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-bold text-gray-900">{formatAmount(mockMonthlySubscriptionRevenue + mockDeviceRevenue)}</span>
                  </div>
                  <TrendBadge value={mockTotalRevenueTrend} good />
                </div>
                <MetricCardTrend label="月费收入" value={formatAmount(mockMonthlySubscriptionRevenue)} trend={mockMonthlySubRevenueTrend} good color="text-indigo-500" />
                <MetricCardTrend label="设备收入" value={formatAmount(mockDeviceRevenue)} trend={mockDeviceRevenueTrend} good color="text-blue-500" />
              </div>

              {/* 月度收入趋势 */}
              <div className="mt-2 bg-white rounded-xl border border-gray-50 overflow-hidden">
                <button
                  onClick={() => setShowRevenueChart(!showRevenueChart)}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  <span>📊 月度收入趋势</span>
                  {showRevenueChart ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {showRevenueChart && (
                  <div className="px-4 pb-4">
                    <div className="flex items-end gap-1.5 h-28">
                      {mockMonthlyRevenueData.map((item) => {
                        const total = item.subscriptionRevenue + item.deviceRevenue
                        const maxVal = Math.max(...mockMonthlyRevenueData.map(d => d.subscriptionRevenue + d.deviceRevenue))
                        const heightPct = (total / maxVal) * 100
                        const subPct = (item.subscriptionRevenue / total) * 100
                        return (
                          <div key={item.month} className="flex-1 flex flex-col items-center gap-1">
                            <div className="w-full flex flex-col justify-end" style={{ height: '100px' }}>
                              <div className="w-full rounded-t-sm" style={{ height: `${heightPct}%`, background: `linear-gradient(to top, #6366f1 ${subPct}%, #3b82f6 ${subPct}%)` }} />
                            </div>
                            <span className="text-[9px] text-gray-400">{item.month.slice(5)}月</span>
                          </div>
                        )
                      })}
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400 justify-center">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-indigo-500" />月费收入</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-500" />设备收入</span>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 5. 设备概览 */}
            <section>
              <SectionHeader title="设备概览" icon={Package} />
              <div className="grid grid-cols-3 gap-3">
                <MetricCardTrend label="设备激活数" value={String(mockDeviceActivatedCount)} suffix="台" trend={mockDeviceActivatedTrend_val} good color="text-blue-500" />
                <div className="bg-white rounded-xl p-4 border border-gray-50">
                  <div className="text-xs text-gray-500 mb-1">试用转付费率</div>
                  <div className="text-xl font-bold text-primary-600">{mockTrialToPaidRate}%</div>
                  <TrendBadge value={mockTrialToPaidTrend} good />
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-50">
                  <div className="text-xs text-gray-500 mb-1">续费率</div>
                  <div className="text-xl font-bold text-green-600">{mockRenewalRate}%</div>
                  <TrendBadge value={mockRenewalRateTrend} good />
                </div>
              </div>

              {/* 月度激活趋势 */}
              <div className="mt-2 bg-white rounded-xl border border-gray-50 overflow-hidden">
                <button
                  onClick={() => setShowDeviceTrend(!showDeviceTrend)}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  <span>📈 月度激活趋势</span>
                  {showDeviceTrend ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {showDeviceTrend && (
                  <div className="px-4 pb-4">
                    <div className="flex items-end gap-1.5 h-24">
                      {mockDeviceActivationTrend.map((item) => {
                        const maxVal = Math.max(...mockDeviceActivationTrend.map(d => d.newActivated))
                        const heightPct = (item.newActivated / maxVal) * 100
                        return (
                          <div key={item.month} className="flex-1 flex flex-col items-center gap-1">
                            <span className="text-[9px] text-gray-500 font-medium">{item.newActivated}</span>
                            <div className="w-full rounded-t-sm bg-blue-400" style={{ height: `${heightPct}%`, minHeight: 4 }} />
                            <span className="text-[9px] text-gray-400">{item.month.slice(5)}月</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 6. 流失门店概览 */}
            <section>
              <SectionHeader title="流失门店概览" icon={TrendingDown} />
              <div className="bg-white rounded-xl p-4 border border-gray-50">
                <div className="flex items-center gap-4 mb-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{mockLostStoreCount}</div>
                    <div className="text-xs text-gray-500 mt-1">流失门店</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-gray-500">流失率</div>
                    <div className="text-sm font-medium text-amber-600">
                      {((mockLostStoreCount / mockTotalMerchantCount) * 100).toFixed(1)}%
                    </div>
                  </div>
                  <TrendBadge value={mockLostStoreTrend} good inverse />
                </div>
                <div className="space-y-2">
                  {mockLostStores.slice(0, 3).map(s => (
                    <div key={s.id} className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-gray-800">{s.name}</span>
                        <span className="text-gray-400 ml-2">{s.merchantName}</span>
                      </div>
                      <span className="text-gray-400">{s.lostAt}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 7. 团队作业概览 */}
            <section>
              <SectionHeader title="团队作业概览" icon={Target} />
              <div className="bg-white rounded-xl p-4 border border-gray-50">
                <div className="grid grid-cols-3 gap-2 mb-3 text-xs text-gray-500">
                  <span></span>
                  <span className="text-right">新增商户</span>
                  <span className="text-right">活跃商户</span>
                </div>
                <div className="space-y-2">
                  {mockTeamRankings.map((t, i) => (
                    <div key={t.id} className="flex items-center gap-2 text-sm">
                      <span className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold',
                        i === 0 ? 'bg-amber-100 text-amber-700' :
                        i === 1 ? 'bg-gray-100 text-gray-500' :
                        i === 2 ? 'bg-orange-50 text-orange-600' :
                        'bg-gray-50 text-gray-400'
                      )}>{i + 1}</span>
                      <span className="flex-1 text-gray-800 truncate">{t.name}</span>
                      <span className="w-12 text-right text-gray-600">{t.newMerchants}</span>
                      <span className="w-12 text-right text-gray-600">{t.activeMerchants}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 8. 个人作业概览 */}
            <section>
              <SectionHeader title="个人作业概览" icon={Users} />
              <div className="bg-white rounded-xl p-4 border border-gray-50">
                <div className="grid grid-cols-4 gap-2 mb-3 text-xs text-gray-500">
                  <span></span>
                  <span className="text-right">新增商户</span>
                  <span className="text-right">活跃商户</span>
                  <span className="text-right">新增设备</span>
                </div>
                <div className="space-y-2">
                  {mockStaffRankings.map((t, i) => (
                    <div key={t.id} className="flex items-center gap-2 text-sm">
                      <span className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold',
                        i === 0 ? 'bg-amber-100 text-amber-700' :
                        i === 1 ? 'bg-gray-100 text-gray-500' :
                        i === 2 ? 'bg-orange-50 text-orange-600' :
                        'bg-gray-50 text-gray-400'
                      )}>{i + 1}</span>
                      <span className="flex-1 text-gray-800 truncate">{t.name}</span>
                      <span className="w-10 text-right text-gray-600">{t.newMerchants}</span>
                      <span className="w-10 text-right text-gray-600">{t.activeMerchants}</span>
                      <span className="w-10 text-right text-gray-600">{t.newDevices}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 9. 播放数据 */}
            <section>
              <SectionHeader title="播放数据" icon={Play} />
              <div className="bg-white rounded-xl p-4 border border-gray-50">
                <div className="grid grid-cols-3 gap-3 mb-3">
                  <div className="text-center">
                    <div className="text-xl font-bold text-primary-600">{formatCount(todayVoiceCount)}</div>
                    <div className="text-xs text-gray-500 mt-1">今日播放</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900">
                      {formatCount(Object.values(mockAiPlaybackData).reduce((s, v) => s + v.voiceCount, 0))}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">近7日播放</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900">{mockAiPlaybackData['2026-07-02']?.merchantCount || 0}</div>
                    <div className="text-xs text-gray-500 mt-1">播放商户</div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {Object.entries(mockAiPlaybackData).slice(0, 5).map(([date, data]) => (
                    <div key={date} className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">{date.slice(5)}</span>
                      <div className="flex-1 mx-3 h-2 bg-gray-50 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-400 rounded-full"
                          style={{ width: `${(data.voiceCount / 1600) * 100}%` }}
                        />
                      </div>
                      <span className="text-gray-700 font-medium">{formatCount(data.voiceCount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            <div className="h-4" />
          </>
        )}
      </div>
    </div>
  )
}
