import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useMerchantContext } from '@/hooks/useMerchants'
import {
  mockTransactions,
  mockEarnings,
  mockDevices,
} from '@/lib/mock-data'
import type { TimeRange, BusinessOverview, EarningOverview, User, CustomTimeRange } from '@/types'

function isAdmin(user?: User | null) {
  return user?.roles.some(r => r === 'admin' || r === 'super_admin') ?? false
}

function formatDate(d: Date) {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(d.setDate(diff))
}

function isInRange(dateStr: string, range: TimeRange, custom?: CustomTimeRange) {
  const today = new Date()
  const todayStr = formatDate(today)
  const d = new Date(dateStr)

  if (range === 'today') {
    return dateStr === todayStr
  }

  if (range === 'week') {
    const weekStart = getWeekStart(today)
    weekStart.setHours(0, 0, 0, 0)
    const weekEnd = new Date(today)
    weekEnd.setHours(23, 59, 59, 999)
    d.setHours(12, 0, 0, 0)
    return d >= weekStart && d <= weekEnd
  }

  if (range === 'custom' && custom) {
    return dateStr >= custom.start && dateStr <= custom.end
  }

  // month: 年、月相同
  const [year, month] = dateStr.split('-').map(Number)
  return year === today.getFullYear() && month === today.getMonth() + 1
}

export function useDashboard() {
  const { user } = useAuth()
  const { merchants, subscriptionOrders } = useMerchantContext()

  const admin = isAdmin(user)

  const scopedMerchants = useMemo(() => {
    if (!user) return []
    return merchants.filter(m => m.serviceProviderId === user.serviceProviderId)
  }, [merchants, user])

  const scopedDevices = useMemo(() => {
    if (!user) return []
    return mockDevices.filter(d => d.serviceProviderId === user.serviceProviderId)
  }, [user])

  const scopedTransactions = useMemo(() => {
    if (!user) return []
    return mockTransactions
      .filter(t => t.serviceProviderId === user.serviceProviderId)
      .filter(t => (admin ? true : t.creatorId === user.id))
  }, [user, admin])

  const scopedEarnings = useMemo(() => {
    if (!user) return []
    return mockEarnings
      .filter(e => e.serviceProviderId === user.serviceProviderId)
      .filter(e => (admin ? true : e.creatorId === user.id))
  }, [user, admin])

  const scopedSubscriptions = useMemo(() => {
    if (!user) return []
    return subscriptionOrders.filter(o => {
      const merchant = scopedMerchants.find(m => m.id === o.merchantId)
      return !!merchant
    })
  }, [subscriptionOrders, scopedMerchants, user])

  const businessOverview = (range: TimeRange, custom?: CustomTimeRange): BusinessOverview => {
    const rangeTxns = scopedTransactions.filter(t => isInRange(t.createdAt, range, custom))
    const paymentAmount = rangeTxns.reduce((sum, t) => sum + t.amount, 0)
    const paymentCount = rangeTxns.reduce((sum, t) => sum + t.count, 0)

    const newMerchantCount = scopedMerchants.filter(m => isInRange(m.createdAt, range, custom)).length

    const allStores = scopedMerchants.flatMap(m => m.stores || [])
    const newStoreCount = allStores.filter(s => isInRange(s.createdAt, range, custom)).length

    // 试用商户：设备已激活，但无有效 AI 订阅
    const activeSubscribedMerchantIds = new Set(
      scopedSubscriptions.filter(o => o.status === 'active').map(o => o.merchantId)
    )
    const activatedMerchantIds = new Set(
      scopedDevices.filter(d => d.isActivated && d.merchantId).map(d => d.merchantId!)
    )
    const trialMerchantIds = [...activatedMerchantIds].filter(id => !activeSubscribedMerchantIds.has(id))
    const trialMerchantCount = trialMerchantIds.length

    // 订阅商户：有有效 AI 订阅
    const subscriptionMerchantCount = activeSubscribedMerchantIds.size

    // 续费商户：有 renewal 订单
    const renewalMerchantCount = new Set(
      scopedSubscriptions.filter(o => o.orderType === 'renewal').map(o => o.merchantId)
    ).size

    // 新增设备绑定门店：device.boundAt 在范围内且 storeId 有效
    const boundStoreIds = new Set(
      scopedDevices
        .filter(d => d.boundAt && d.storeId && isInRange(d.boundAt, range, custom))
        .map(d => d.storeId!)
    )
    const newBoundStoreCount = boundStoreIds.size

    return {
      paymentAmount,
      paymentCount,
      newMerchantCount,
      newStoreCount,
      trialMerchantCount,
      subscriptionMerchantCount,
      renewalMerchantCount,
      newBoundStoreCount,
    }
  }

  const earningOverview = (range: TimeRange, custom?: CustomTimeRange): EarningOverview => {
    const rangeEarnings = scopedEarnings.filter(e => isInRange(e.createdAt, range, custom))
    const transactionCommission = rangeEarnings
      .filter(e => e.type === 'transaction_commission')
      .reduce((sum, e) => sum + e.amount, 0)
    const aiSubscriptionCommission = rangeEarnings
      .filter(e => e.type === 'ai_subscription_commission')
      .reduce((sum, e) => sum + e.amount, 0)
    const hardwareIncentive = rangeEarnings
      .filter(e => e.type === 'hardware_incentive')
      .reduce((sum, e) => sum + e.amount, 0)

    return {
      totalAmount: transactionCommission + aiSubscriptionCommission + hardwareIncentive,
      transactionCommission,
      aiSubscriptionCommission,
      hardwareIncentive,
    }
  }

  return {
    user,
    isAdmin: admin,
    businessOverview,
    earningOverview,
  }
}
