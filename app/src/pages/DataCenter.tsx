import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ArrowUpRight, Calendar, TrendingUp, TrendingDown, Users, Store, ShoppingBag, Play, Ticket, BarChart3, Target, Activity, Package } from 'lucide-react'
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
            小展 AI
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
            {/* 1. 核心数据展示 */}
            <section>
              <SectionHeader title="核心数据展示" icon={Activity} />
              <div className="grid grid-cols-2 gap-3">
                <MetricCard label="总设备数" value={String(totalDevices)} suffix="台" icon={Package} color="text-blue-500" />
                <MetricCard label="活跃设备数" value={String(activeDevices)} suffix="台" icon={TrendingUp} color="text-green-500" />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <MetricCard label="AI 套餐订购" value={String(subscriptionCount)} suffix="户" icon={ShoppingBag} color="text-purple-500" />
                <MetricCard label="在线设备" value={String(onlineDevices)} suffix="台" icon={Activity} color="text-cyan-500" />
              </div>
            </section>

            {/* 2. 支付商户数据 */}
            <PlaceholderCard title="支付商户数据" />

            {/* 3. 播放数据 */}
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

            {/* 4. 活动分析 */}
            <PlaceholderCard title="活动分析" />

            {/* 5. 支付转化分析 */}
            <PlaceholderCard title="支付转化分析" />

            {/* 6. 领券核销 */}
            <section>
              <SectionHeader title="领券核销" icon={Ticket} />
              <div className="bg-white rounded-xl p-4 border border-gray-50">
                <div className="grid grid-cols-2 gap-3">
                  <MetricCard label="发券数" value={formatCount(mockCouponData.issuedCount)} suffix="张" />
                  <MetricCard label="核销数" value={formatCount(mockCouponData.redeemedCount)} suffix="张" />
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div className="text-center py-2 bg-primary-50 rounded-lg">
                    <div className="text-lg font-bold text-primary-600">{mockCouponData.redemptionRate}%</div>
                    <div className="text-xs text-gray-500">核销率</div>
                  </div>
                  <div className="text-center py-2 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-600">{formatAmount(mockCouponData.redeemedAmount)}</div>
                    <div className="text-xs text-gray-500">核销金额</div>
                  </div>
                </div>
              </div>
            </section>

            {/* 7. 商品数据 */}
            <PlaceholderCard title="商品数据" />

            {/* 8. 平台报表 */}
            <PlaceholderCard title="平台报表" />

            {/* 9. AI 套餐转化分析 */}
            <section>
              <SectionHeader title="AI 套餐转化分析" icon={Target} />
              <div className="bg-white rounded-xl p-4 border border-gray-50">
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="text-center py-3 bg-gradient-to-br from-primary-50 to-blue-50 rounded-xl">
                    <div className="text-2xl font-bold text-primary-600">{mockConversionData.trialToPaidRate}%</div>
                    <div className="text-xs text-gray-500 mt-1">试用→付费转化率</div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      试用 {mockConversionData.trialCount} → 付费 {mockConversionData.paidCount}
                    </div>
                  </div>
                  <div className="text-center py-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                    <div className="text-2xl font-bold text-green-600">{mockConversionData.renewalRate}%</div>
                    <div className="text-xs text-gray-500 mt-1">续费率</div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      续费 {mockConversionData.renewalCount} 户
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 10. 运营看板 */}
            <PlaceholderCard title="运营看板" />
            <div className="h-4" />
          </>
        )}
      </div>
    </div>
  )
}
