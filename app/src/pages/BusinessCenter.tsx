import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, FileText, BookOpen, Repeat, AlertCircle, Phone } from 'lucide-react'
import {
  mockSubscriptionOrders, mockFollowUpRecords, mockTeamMembers
} from '@/lib/mock-data'
import { cn } from '@/lib/utils'

type Tab = 'orders' | 'renewal' | 'material'
type OrderFilter = 'all' | 'new' | 'renewal'
type RenewalSub = 'expiring' | 'followUp'

function today() {
  return new Date()
}

function daysUntil(dateStr: string) {
  const end = new Date(dateStr)
  const now = today()
  const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  return diff
}

function getStaffName(id: string) {
  return mockTeamMembers.find(m => m.id === id)?.realName || id
}

export default function BusinessCenter() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('orders')
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all')
  const [renewalSub, setRenewalSub] = useState<RenewalSub>('expiring')

  // 套餐订单
  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return mockSubscriptionOrders
    return mockSubscriptionOrders.filter(o => o.orderType === orderFilter)
  }, [orderFilter])

  // 续费管理
  const expiringOrders = useMemo(
    () => mockSubscriptionOrders.filter(o => o.status === 'active' && daysUntil(o.endDate) <= 30 && daysUntil(o.endDate) >= -7),
    []
  )
  const renewalFollowUps = useMemo(
    () => mockFollowUpRecords.filter(r => r.followType === 'renewal'),
    []
  )

  return (
    <div className="p-4 space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/app/workbench')}
          className="p-2 rounded-full bg-white text-gray-600 shadow-sm active:bg-gray-50"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold text-gray-900">业务中心</h2>
      </div>

      {/* Tab 切换 */}
      <div className="flex bg-gray-100 rounded-lg p-0.5">
        {[
          { key: 'orders', label: '套餐订单' },
          { key: 'renewal', label: '续费管理' },
          { key: 'material', label: '素材中心' },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as Tab)}
            className={cn(
              'flex-1 py-2 text-xs font-medium rounded-md transition-colors',
              activeTab === t.key ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 套餐订单 */}
      {activeTab === 'orders' && (
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {[
              { key: 'all', label: '全部' },
              { key: 'new', label: '新购订单' },
              { key: 'renewal', label: '续费订单' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setOrderFilter(t.key as OrderFilter)}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
                  orderFilter === t.key ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-100'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {filteredOrders.map(o => (
            <div key={o.id} className="bg-white rounded-xl p-4 border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold text-gray-900">{o.orderNo}</div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full',
                    o.orderType === 'new' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  )}>
                    {o.orderType === 'new' ? '新购' : '续费'}
                  </span>
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full',
                    o.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  )}>
                    {o.status === 'active' ? '生效中' : '已过期'}
                  </span>
                </div>
              </div>
              <div className="text-sm text-gray-600">{o.merchantName}</div>
              <div className="text-xs text-gray-400 mt-0.5">{o.startDate} ~ {o.endDate}</div>
              <div className="mt-2 text-base font-bold text-gray-900">¥{o.amount.toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}

      {/* 续费管理 */}
      {activeTab === 'renewal' && (
        <div className="space-y-3">
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setRenewalSub('expiring')}
              className={cn(
                'flex-1 py-2 text-xs font-medium rounded-md transition-colors',
                renewalSub === 'expiring' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'
              )}
            >
              到期提醒
            </button>
            <button
              onClick={() => setRenewalSub('followUp')}
              className={cn(
                'flex-1 py-2 text-xs font-medium rounded-md transition-colors',
                renewalSub === 'followUp' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'
              )}
            >
              续费跟进
            </button>
          </div>

          {renewalSub === 'expiring' && (
            <div className="space-y-3">
              {expiringOrders.length === 0 && (
                <div className="text-center py-8 text-sm text-gray-400">暂无即将到期订单</div>
              )}
              {expiringOrders.map(o => {
                const days = daysUntil(o.endDate)
                return (
                  <div key={o.id} className="bg-white rounded-xl p-4 border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold text-gray-900">{o.merchantName}</div>
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full',
                        days <= 7 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      )}>
                        {days < 0 ? '已过期' : `${days} 天后到期`}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">{o.orderNo}</div>
                    <div className="text-xs text-gray-400 mt-0.5">到期日：{o.endDate}</div>
                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <Phone className="w-4 h-4" />
                      负责人：{getStaffName(o.creatorId)}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {renewalSub === 'followUp' && (
            <div className="space-y-3">
              {renewalFollowUps.length === 0 && (
                <div className="text-center py-8 text-sm text-gray-400">暂无跟进记录</div>
              )}
              {renewalFollowUps.map(r => (
                <div key={r.id} className="bg-white rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-semibold text-gray-900">{getStaffName(r.staffId)}</div>
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded-full',
                      r.result === 'agreed' ? 'bg-green-100 text-green-700' :
                        r.result === 'refused' ? 'bg-gray-100 text-gray-600' :
                          'bg-amber-100 text-amber-700'
                    )}>
                      {r.result === 'agreed' ? '已同意' : r.result === 'refused' ? '已拒绝' : '跟进中'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">{r.content}</div>
                  {r.nextFollowAt && (
                    <div className="text-xs text-gray-400 mt-1">下次跟进：{r.nextFollowAt.slice(0, 10)}</div>
                  )}
                  <div className="text-xs text-gray-400 mt-1">跟进时间：{r.createdAt.slice(0, 10)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 素材中心 */}
      {activeTab === 'material' && (
        <div className="space-y-4">
          <section>
            <h3 className="font-semibold text-gray-900 mb-3">产品资料</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-3">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="font-medium text-gray-900 mb-1">产品介绍</div>
                <div className="text-xs text-gray-500">小展 AI 音箱产品手册</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center mb-3">
                  <BookOpen className="w-5 h-5 text-green-600" />
                </div>
                <div className="font-medium text-gray-900 mb-1">销售话术</div>
                <div className="text-xs text-gray-500">商户沟通话术与 FAQ</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center mb-3">
                  <AlertCircle className="w-5 h-5 text-purple-600" />
                </div>
                <div className="font-medium text-gray-900 mb-1">操作手册</div>
                <div className="text-xs text-gray-500">设备激活与使用指南</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center mb-3">
                  <Repeat className="w-5 h-5 text-orange-600" />
                </div>
                <div className="font-medium text-gray-900 mb-1">资料下载</div>
                <div className="text-xs text-gray-500">海报、PPT 等物料</div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900 mb-3">行业案例</h3>
            <div className="space-y-3">
              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium text-gray-900">水果店案例</div>
                  <span className="text-xs text-gray-500">生鲜水果</span>
                </div>
                <div className="text-xs text-gray-500">通过小展 AI 音箱提升顾客互动，日均使用频次提升 30%</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium text-gray-900">餐饮店案例</div>
                  <span className="text-xs text-gray-500">餐饮小吃</span>
                </div>
                <div className="text-xs text-gray-500">AI 语音播报助力出餐叫号，提升门店效率</div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
