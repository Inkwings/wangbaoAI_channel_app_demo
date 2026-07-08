import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { IndustryType } from '@/types'
import {
  ChevronLeft, Store, Phone, Calendar, Plus, Edit3,
  CreditCard, TrendingUp, Shield, Sparkles, Lock,
  X, Camera
} from 'lucide-react'
import { useMerchantContext } from '@/hooks/useMerchants'
import { useAuth } from '@/hooks/useAuth'
import { useTeam } from '@/hooks/useTeam'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import type { FollowUpRecord } from '@/types'

type TabKey = 'basic' | 'settlement' | 'ai' | 'store' | 'follow'

export default function MerchantDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const {
    getMerchantById, getSubscriptionOrdersByMerchantId, getFollowUpRecordsByMerchantId,
    addFollowUpRecord, addStore, getDeviceCountByStore,
    getVoiceCountByStore, getQrScanCountByStore,
    addSubscriptionOrder,
  } = useMerchantContext()
  const { getTeamMemberById } = useTeam()
  const { success, error, info } = useToast()

  const merchant = useMemo(() => (id ? getMerchantById(id) : null), [id, getMerchantById])
  const orders = useMemo(() => (id ? getSubscriptionOrdersByMerchantId(id) : []), [id, getSubscriptionOrdersByMerchantId])
  const records = useMemo(() => (id ? getFollowUpRecordsByMerchantId(id) : []), [id, getFollowUpRecordsByMerchantId])

  const [activeTab, setActiveTab] = useState<TabKey>('basic')
  const [showFollowModal, setShowFollowModal] = useState(false)
  const [followContent, setFollowContent] = useState('')
  const [followResult, setFollowResult] = useState<FollowUpRecord['result']>('pending')
  const [showStoreModal, setShowStoreModal] = useState(false)
  const [storeForm, setStoreForm] = useState({ name: '', industry: '其他' as IndustryType, businessStart: '09:00', businessEnd: '22:00', address: '', phone: '', photos: [] as string[] })
  const [showAiModal, setShowAiModal] = useState(false)
  const [aiForm, setAiForm] = useState({ period: '3' as string, amount: '299' })
  const [showEditSheet, setShowEditSheet] = useState(false)

  if (!merchant || !id) {
    return (
      <div className="p-4 text-center text-gray-500">
        <div>商户不存在</div>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary-600">返回</button>
      </div>
    )
  }

  const activeOrder = orders.find(o => o.status === 'active')

  const handleAddFollow = () => {
    if (!followContent.trim()) {
      error('请输入跟进内容')
      return
    }
    addFollowUpRecord({
      merchantId: merchant.id,
      staffId: user?.id || 'tm-001',
      followType: 'renewal',
      content: followContent,
      result: followResult,
      createdAt: new Date().toISOString(),
    })
    success('跟进记录已保存')
    setShowFollowModal(false)
    setFollowContent('')
  }

  const handleAddStore = () => {
    if (!storeForm.name.trim()) {
      error('请输入门店名称')
      return
    }
    if (!storeForm.industry) {
      error('请选择所属行业')
      return
    }
    if (!storeForm.businessStart || !storeForm.businessEnd) {
      error('请选择营业时间')
      return
    }
    if (!storeForm.address.trim()) {
      error('请输入门店地址')
      return
    }
    if (!storeForm.phone.trim()) {
      error('请输入门店电话')
      return
    }
    addStore(merchant.id, {
      storeName: storeForm.name,
      storeIndustry: storeForm.industry,
      businessStart: storeForm.businessStart,
      businessEnd: storeForm.businessEnd,
      storeAddress: storeForm.address,
      storePhone: storeForm.phone,
      storePhotos: storeForm.photos,
    })
    success('门店新增成功')
    setShowStoreModal(false)
    setStoreForm({ name: '', industry: '其他', businessStart: '09:00', businessEnd: '22:00', address: '', phone: '', photos: [] })
  }

  const handleAddStorePhoto = () => {
    if (storeForm.photos.length >= 6) {
      error('最多上传 6 张照片')
      return
    }
    const url = `https://placehold.co/120x120/e5e7eb/9ca3af?text=照片${storeForm.photos.length + 1}`
    setStoreForm(prev => ({ ...prev, photos: [...prev.photos, url] }))
  }

  const handleRemoveStorePhoto = (index: number) => {
    setStoreForm(prev => ({ ...prev, photos: prev.photos.filter((_, i) => i !== index) }))
  }

  const handleAddAiSubscription = () => {
    const months = parseInt(aiForm.period, 10)
    const amount = parseFloat(aiForm.amount)
    const periodMap: Record<string, '1m' | '3m' | '6m' | '1y'> = { '1': '1m', '3': '3m', '6': '6m', '12': '1y' }
    const now = new Date()
    const endDate = new Date(now)
    endDate.setMonth(endDate.getMonth() + months)
    addSubscriptionOrder({
      merchantId: merchant.id,
      merchantName: merchant.name,
      subscriptionPeriod: periodMap[aiForm.period] || '3m',
      orderType: activeOrder ? 'renewal' : 'new',
      amount,
      startDate: now.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
      status: 'active',
      creatorId: user?.id || 'tm-001',
      createdAt: now.toISOString(),
    })
    setShowAiModal(false)
    setAiForm({ period: '3', amount: '299' })
    success('AI 套餐开通成功')
  }

  const quickActions = [
    { label: '修改信息', icon: Edit3, action: () => setShowEditSheet(true) },
    { label: '修改费率', icon: TrendingUp, action: () => info('功能开发中') },
    { label: '换绑结算卡', icon: Shield, action: () => info('功能开发中') },
    { label: '权限管理', icon: Lock, action: () => navigate(`/app/merchants/${merchant.id}/permissions`) },
  ]

  const tabs = [
    { key: 'basic', label: '基础信息' },
    { key: 'settlement', label: '结算信息' },
    { key: 'ai', label: 'AI 套餐' },
    { key: 'store', label: `门店(${merchant.stores.length})` },
    { key: 'follow', label: '跟进' },
  ] as const

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">商户详情</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* 核心信息卡片 */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="text-lg font-bold text-gray-900">{merchant.name}</div>
              <div className="text-sm text-gray-500">{merchant.id}</div>
            </div>
            <span
              className={cn(
                'text-xs px-2 py-0.5 rounded-full',
                merchant.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
              )}
            >
              {merchant.status === 'active' ? '启用' : '停用'}
            </span>
          </div>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              {merchant.contactPerson} {merchant.contactPhone}
            </div>
            {activeOrder && (
              <div className="flex items-center gap-2 text-amber-600">
                <Calendar className="w-4 h-4" />
                AI 套餐到期：{activeOrder.endDate}
              </div>
            )}
          </div>
        </div>

        {/* 常用操作 */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">常用操作</h3>
          <div className="grid grid-cols-4 gap-3">
            {quickActions.map(action => (
              <button
                key={action.label}
                onClick={action.action}
                className="flex flex-col items-center gap-2 active:opacity-80"
              >
                <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="text-xs text-gray-700 text-center leading-tight">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab 切换 */}
        <div className="flex bg-white rounded-xl p-1 border border-gray-100 overflow-x-auto no-scrollbar">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={cn(
                'flex-1 py-2 text-xs font-medium whitespace-nowrap rounded-lg transition-colors px-2',
                activeTab === t.key ? 'bg-primary-600 text-white' : 'text-gray-500'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 基础信息 */}
        {activeTab === 'basic' && (
          <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-3">
            <InfoRow label="商户名称" value={merchant.name} />
            <InfoRow label="联系人" value={merchant.contactPerson} />
            <InfoRow label="联系电话" value={merchant.contactPhone} />
            <InfoRow label="创建人员" value={merchant.creatorName || '-'} />
            <InfoRow label="创建时间" value={merchant.createdAt} />
            {merchant.remark && (
              <div className="pt-2">
                <div className="text-xs text-gray-500 mb-1">备注</div>
                <div className="text-sm text-gray-700">{merchant.remark}</div>
              </div>
            )}
          </div>
        )}

        {/* 结算信息 */}
        {activeTab === 'settlement' && (
          <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-3">
            <InfoRow label="结算类型" value={merchant.settlementType || '-'} />
            <InfoRow label="结算银行" value={merchant.settlementBank || '-'} />
            <InfoRow label="结算卡号" value={merchant.settlementCardNo || '-'} />
            <InfoRow label="持卡人" value={merchant.settlementCardHolder || '-'} />
            <div className="pt-2">
              <div className="text-sm font-semibold text-gray-900 mb-3">支付方式费率</div>
              <div className="grid grid-cols-3 gap-3">
                <RateCard label="微信" value={merchant.wechatRate} />
                <RateCard label="支付宝" value={merchant.alipayRate} />
                <RateCard label="银联" value={merchant.unionpayRate} />
              </div>
            </div>
          </div>
        )}

        {/* AI 套餐 */}
        {activeTab === 'ai' && (
          <div className="space-y-4">
            {activeOrder && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-gray-900">当前订阅</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">生效中</span>
                </div>
                <div className="text-sm space-y-2 text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>{activeOrder.startDate} 至 {activeOrder.endDate}</span>
                  </div>
                  <div>套餐周期：{activeOrder.subscriptionPeriod}</div>
                  <div>订单金额：¥{activeOrder.amount}</div>
                  <div>订单号：{activeOrder.orderNo}</div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">订阅历史</h3>
              {orders.length === 0 && <div className="text-sm text-gray-400">暂无订阅记录</div>}
              <div className="space-y-3">
                {orders.map(o => (
                  <div key={o.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl text-sm">
                    <div>
                      <div className="font-medium">{o.orderNo}</div>
                      <div className="text-xs text-gray-500">{o.startDate} ~ {o.endDate}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">¥{o.amount}</div>
                      <span className={cn('text-xs px-1.5 py-0.5 rounded', o.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}>
                        {o.status === 'active' ? '生效中' : '已过期'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowAiModal(true)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white border border-dashed border-purple-300 text-purple-600 font-medium active:bg-purple-50"
            >
              <Sparkles className="w-5 h-5" />
              {activeOrder ? '续费 AI 套餐' : '开通 AI 套餐'}
            </button>
          </div>
        )}

        {/* 门店 */}
        {activeTab === 'store' && (
          <div className="space-y-3">
            <button
              onClick={() => setShowStoreModal(true)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white border border-dashed border-primary-300 text-primary-600 font-medium active:bg-primary-50"
            >
              <Plus className="w-5 h-5" /> 新增门店
            </button>
            {merchant.stores.map(store => (
              <div
                key={store.id}
                onClick={() => navigate(`/app/stores/${store.id}`)}
                className="bg-white rounded-2xl p-4 border border-gray-100 active:bg-gray-50"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Store className="w-5 h-5 text-gray-400" />
                    <span className="font-medium text-gray-900">{store.name}</span>
                  </div>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', store.status === 'operating' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}>
                    {store.status === 'operating' ? '营业中' : '已关停'}
                  </span>
                </div>
                <div className="text-xs text-gray-500 space-y-0.5 mb-3">
                  <div>{merchant.industry} · {store.address}</div>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>设备：{getDeviceCountByStore(store.id)} 台</span>
                  <span>播放：{getVoiceCountByStore(store.id)} 次</span>
                  <span>扫码：{getQrScanCountByStore(store.id)} 次</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 跟进 */}
        {activeTab === 'follow' && (
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">跟进记录</h3>
              <button
                onClick={() => setShowFollowModal(true)}
                className="flex items-center gap-1 text-xs text-primary-600 font-medium"
              >
                <Plus className="w-3.5 h-3.5" /> 写跟进
              </button>
            </div>
            <div className="space-y-3">
              {records.length === 0 && <div className="text-sm text-gray-400">暂无跟进记录</div>}
              {records.map(r => (
                <div key={r.id} className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-500">{getTeamMemberById(r.staffId)?.realName || r.staffId}</span>
                    <span className="text-xs text-gray-400">{r.createdAt.slice(0, 10)}</span>
                  </div>
                  <div className="text-sm text-gray-800">{r.content}</div>
                  {r.result && (
                    <div className="mt-1 text-xs">
                      结果：{r.result === 'pending' ? '待跟进' : r.result === 'contacted' ? '已联系' : r.result === 'agreed' ? '已同意' : '已拒绝'}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* 新增门店弹窗 */}
      {showStoreModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowStoreModal(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">新增门店</h3>
              <button onClick={() => setShowStoreModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
              <Field label="门店名称" required>
                <input
                  value={storeForm.name}
                  onChange={e => setStoreForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="请输入门店名称"
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
              </Field>
              <Field label="所属行业" required>
                <select
                  value={storeForm.industry}
                  onChange={e => setStoreForm(prev => ({ ...prev, industry: e.target.value as IndustryType }))}
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                >
                  {(['生鲜水果', '便利店', '餐饮小吃', '茶饮烘焙', '服装零售', '美业养生', '其他'] as IndustryType[]).map(i => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
              </Field>
              <Field label="营业时间" required>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={storeForm.businessStart}
                    onChange={e => setStoreForm(prev => ({ ...prev, businessStart: e.target.value }))}
                    className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                  />
                  <span className="text-sm text-gray-400">至</span>
                  <input
                    type="time"
                    value={storeForm.businessEnd}
                    onChange={e => setStoreForm(prev => ({ ...prev, businessEnd: e.target.value }))}
                    className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
              </Field>
              <Field label="门店地址" required>
                <input
                  value={storeForm.address}
                  onChange={e => setStoreForm(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="请输入门店地址"
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
              </Field>
              <Field label="门店电话" required>
                <input
                  value={storeForm.phone}
                  onChange={e => setStoreForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="请输入门店电话"
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
              </Field>
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">门店照片（非必填，最多 6 张）</label>
                <div className="flex flex-wrap gap-3">
                  {storeForm.photos.map((photo, index) => (
                    <div key={index} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => handleRemoveStorePhoto(index)}
                        className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/50 rounded-full flex items-center justify-center text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {storeForm.photos.length < 6 && (
                    <button
                      onClick={handleAddStorePhoto}
                      className="w-20 h-20 rounded-lg border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 active:bg-gray-50"
                    >
                      <Camera className="w-6 h-6 mb-1" />
                      <span className="text-[10px]">添加照片</span>
                    </button>
                  )}
                </div>
              </div>
              <button
                onClick={handleAddStore}
                className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 新增跟进弹窗 */}
      {showFollowModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowFollowModal(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">新增跟进</h3>
              <button onClick={() => setShowFollowModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <textarea
              value={followContent}
              onChange={e => setFollowContent(e.target.value)}
              placeholder="请输入跟进内容"
              rows={4}
              className="w-full bg-gray-50 rounded-xl p-3 text-sm resize-none"
            />
            <div className="mt-3">
              <label className="text-xs text-gray-500 mb-1.5 block">跟进结果</label>
              <div className="flex gap-2 flex-wrap">
                {(['pending', 'contacted', 'agreed', 'refused'] as const).map(r => (
                  <button
                    key={r}
                    onClick={() => setFollowResult(r)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-xs border',
                      followResult === r ? 'bg-primary-50 border-primary-600 text-primary-600' : 'bg-white border-gray-200 text-gray-600'
                    )}
                  >
                    {r === 'pending' ? '待跟进' : r === 'contacted' ? '已联系' : r === 'agreed' ? '已同意' : '已拒绝'}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={handleAddFollow}
              className="w-full mt-4 py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
            >
              保存
            </button>
          </div>
        </div>
      )}


      {/* AI 套餐开通/续费弹窗 */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowAiModal(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                {activeOrder ? '续费 AI 套餐' : '开通 AI 套餐'}
              </h3>
              <button onClick={() => setShowAiModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">套餐周期</label>
                <div className="flex gap-2 flex-wrap">
                  {[
                    { value: '1', label: '1 个月', price: '99' },
                    { value: '3', label: '3 个月', price: '299' },
                    { value: '6', label: '6 个月', price: '549' },
                    { value: '12', label: '12 个月', price: '999' },
                  ].map(p => (
                    <button
                      key={p.value}
                      onClick={() => setAiForm(prev => ({ ...prev, period: p.value, amount: p.price }))}
                      className={cn(
                        'px-4 py-2.5 rounded-xl text-xs border transition-colors flex-1 text-center',
                        aiForm.period === p.value
                          ? 'bg-purple-50 border-purple-600 text-purple-700 font-medium'
                          : 'bg-white border-gray-200 text-gray-600'
                      )}
                    >
                      <div>{p.label}</div>
                      <div className="font-semibold mt-0.5">¥{p.price}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">金额（元）<span className="text-red-500">*</span></label>
                <input
                  type="number"
                  value={aiForm.amount}
                  onChange={e => setAiForm(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
              </div>
              <div className="bg-purple-50 rounded-xl p-3 text-sm text-purple-800">
                <div>套餐：小展 AI 智能音箱套餐</div>
                <div className="mt-0.5">周期：{aiForm.period} 个月</div>
                <div className="font-semibold mt-1">合计：¥{aiForm.amount}</div>
              </div>
              <button
                onClick={handleAddAiSubscription}
                className="w-full py-3 rounded-xl bg-purple-600 text-white font-medium active:bg-purple-700"
              >
                确认开通
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 修改信息选择弹窗 */}
      {showEditSheet && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowEditSheet(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">修改信息</h3>
              <button onClick={() => setShowEditSheet(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-3">
              <button
                onClick={() => { setShowEditSheet(false); navigate(`/app/merchants/${merchant.id}/edit`) }}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-gray-50 active:bg-gray-100"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                    <Edit3 className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="font-medium text-gray-900">修改基础信息</span>
                </div>
                <ChevronLeft className="w-4 h-4 text-gray-400 rotate-180" />
              </button>
              <button
                onClick={() => { setShowEditSheet(false); info('功能开发中') }}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-gray-50 active:bg-gray-100"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-amber-600" />
                  </div>
                  <span className="font-medium text-gray-900">修改结算信息</span>
                </div>
                <ChevronLeft className="w-4 h-4 text-gray-400 rotate-180" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm text-gray-900 text-right">{value}</span>
    </div>
  )
}

function RateCard({ label, value }: { label: string; value?: number }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3 text-center">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-sm font-semibold text-gray-900">{value !== undefined ? `${(value / 10000 * 100).toFixed(2)}%` : '-'}</div>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-gray-500 mb-1.5 block">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}
