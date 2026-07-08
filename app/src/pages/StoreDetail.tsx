import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Wifi, WifiOff, X, Edit3, MapPin, Phone, Camera, Power, Tag, Clock } from 'lucide-react'
import { useMerchantContext } from '@/hooks/useMerchants'
import { useToast } from '@/components/ui/toast'
import { mockDevices } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import type { Device, IndustryType } from '@/types'

const industries: IndustryType[] = ['生鲜水果', '便利店', '餐饮小吃', '茶饮烘焙', '服装零售', '美业养生', '其他']

type TimeRange = 'today' | 'month'

export default function StoreDetail() {
  const { storeId } = useParams<{ storeId: string }>()
  const navigate = useNavigate()
  const { merchants, updateMerchant, updateStore, toggleStoreStatus } = useMerchantContext()
  const { success, error } = useToast()

  const store = useMemo(() => {
    for (const m of merchants) {
      const s = m.stores.find(s => s.id === storeId)
      if (s) return { store: s, merchant: m }
    }
    return null
  }, [merchants, storeId])

  const [timeRange, setTimeRange] = useState<TimeRange>('today')
  const [showEditModal, setShowEditModal] = useState(false)
  const [showStopStoreModal, setShowStopStoreModal] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', industry: '' as IndustryType | '', businessStart: '', businessEnd: '', address: '', phone: '', photos: [] as string[] })

  if (!store) {
    return (
      <div className="p-4 text-center text-gray-500">
        <div>门店不存在</div>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary-600">返回</button>
      </div>
    )
  }

  const { store: s, merchant } = store
  const devices = useMemo(() => mockDevices.filter(d => d.storeId === storeId), [storeId])

  const openEdit = () => {
    setEditForm({
      name: s.name,
      industry: (merchant.industry || '') as IndustryType | '',
      businessStart: s.businessStart || '',
      businessEnd: s.businessEnd || '',
      address: s.address,
      phone: s.phone,
      photos: [...s.photos],
    })
    setShowEditModal(true)
  }

  const handleSave = () => {
    if (!editForm.name.trim()) {
      error('请输入门店名称')
      return
    }
    updateStore(merchant.id, s.id, {
      name: editForm.name,
      address: editForm.address,
      phone: editForm.phone,
      photos: editForm.photos,
      businessStart: editForm.businessStart || undefined,
      businessEnd: editForm.businessEnd || undefined,
    })
    if (editForm.industry && editForm.industry !== merchant.industry) {
      updateMerchant(merchant.id, { industry: editForm.industry as IndustryType })
    }
    success('门店信息已更新')
    setShowEditModal(false)
  }

  const handleStopStore = () => {
    toggleStoreStatus(merchant.id, s.id, 'suspended')
    setShowStopStoreModal(false)
    success('门店已关停')
  }

  const handleEnableStore = () => {
    if (merchant.status === 'inactive') {
      error('商户已停用，无法启用门店')
      return
    }
    toggleStoreStatus(merchant.id, s.id, 'operating')
    success('门店已启用')
  }

  const handleAddPhoto = () => {
    if (editForm.photos.length >= 6) {
      error('最多上传 6 张照片')
      return
    }
    const url = `https://placehold.co/120x120/e5e7eb/9ca3af?text=照片${editForm.photos.length + 1}`
    setEditForm(prev => ({ ...prev, photos: [...prev.photos, url] }))
  }

  const handleRemovePhoto = (index: number) => {
    setEditForm(prev => ({ ...prev, photos: prev.photos.filter((_, i) => i !== index) }))
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">门店详情</h1>
        </div>
      </header>

      <div className="flex-1 p-4 space-y-4 pb-24">
        {/* 门店信息 */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="text-lg font-bold text-gray-900">{s.name}</div>
              <div className="text-sm text-gray-500">{merchant.name}</div>
            </div>
            <button
              onClick={openEdit}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-50 text-primary-600 text-xs font-medium"
            >
              <Edit3 className="w-3.5 h-3.5" /> 编辑
            </button>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <span
              className={cn(
                'text-xs px-2 py-0.5 rounded-full',
                s.status === 'operating' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
              )}
            >
              {s.status === 'operating' ? '营业中' : '已关停'}
            </span>
            {s.status === 'operating' ? (
              <button
                onClick={() => setShowStopStoreModal(true)}
                className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-600 font-medium flex items-center gap-1 active:bg-red-100"
              >
                <Power className="w-3 h-3" /> 关停门店
              </button>
            ) : (
              <button
                onClick={handleEnableStore}
                className={cn(
                  'text-xs px-3 py-1.5 rounded-lg font-medium flex items-center gap-1',
                  merchant.status === 'inactive'
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-green-50 text-green-700 active:bg-green-100'
                )}
                disabled={merchant.status === 'inactive'}
              >
                <Power className="w-3 h-3" /> 启用门店
              </button>
            )}
          </div>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-gray-400" />
              {merchant.industry || '-'}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-400" />
              {s.address || '-'}
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              {s.phone}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              {s.businessStart && s.businessEnd ? `${s.businessStart} - ${s.businessEnd}` : '-'}
            </div>
            {s.photos.length > 0 && (
              <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
                {s.photos.map((photo, idx) => (
                  <img key={idx} src={photo} alt="" className="w-16 h-16 rounded-lg object-cover border border-gray-200" />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 设备数据汇总 */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900">设备数据</h3>
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              {[
                { key: 'today', label: '今日' },
                { key: 'month', label: '本月' },
              ].map(t => (
                <button
                  key={t.key}
                  onClick={() => setTimeRange(t.key as TimeRange)}
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded-md transition-colors',
                    timeRange === t.key ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="设备数" value={devices.length.toString()} />
            <StatCard label="总播放数" value={formatCount(getTotal(devices, timeRange, 'voice'))} />
            <StatCard label="总扫码数" value={formatCount(getTotal(devices, timeRange, 'qr'))} />
          </div>
        </div>

        {/* 设备列表 */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">绑定设备</h3>
          {devices.length === 0 && <div className="text-sm text-gray-400">暂无绑定设备</div>}
          <div className="space-y-3">
            {devices.map(d => (
              <div key={d.id} className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {d.onlineStatus === 'online' ? (
                      <Wifi className="w-4 h-4 text-green-500" />
                    ) : d.onlineStatus === 'offline' ? (
                      <WifiOff className="w-4 h-4 text-gray-400" />
                    ) : (
                      <WifiOff className="w-4 h-4 text-gray-300" />
                    )}
                    <span className="text-sm font-medium text-gray-900">{d.sn}</span>
                  </div>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', d.onlineStatus === 'online' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}>
                    {d.onlineStatus === 'online' ? '在线' : d.onlineStatus === 'offline' ? '离线' : '未激活'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                  <div>播放：{getValue(d, timeRange, 'voice')} 次</div>
                  <div>扫码：{getValue(d, timeRange, 'qr')} 次</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 编辑门店弹窗 */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowEditModal(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">编辑门店</h3>
              <button onClick={() => setShowEditModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
              <Field label="门店名称" required>
                <input
                  value={editForm.name}
                  onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="请输入门店名称"
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
              </Field>
              <Field label="所属行业">
                <select
                  value={editForm.industry}
                  onChange={e => setEditForm(prev => ({ ...prev, industry: e.target.value as IndustryType }))}
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                >
                  <option value="">请选择行业</option>
                  {industries.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </Field>
              <Field label="营业时间">
                <div className="flex items-center gap-2">
                  <input
                    value={editForm.businessStart}
                    onChange={e => setEditForm(prev => ({ ...prev, businessStart: e.target.value }))}
                    placeholder="开始时间"
                    type="time"
                    className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                  />
                  <span className="text-gray-400 text-sm">至</span>
                  <input
                    value={editForm.businessEnd}
                    onChange={e => setEditForm(prev => ({ ...prev, businessEnd: e.target.value }))}
                    placeholder="结束时间"
                    type="time"
                    className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
              </Field>
              <Field label="门店地址">
                <input
                  value={editForm.address}
                  onChange={e => setEditForm(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="请输入门店地址"
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
              </Field>
              <Field label="门店电话">
                <input
                  value={editForm.phone}
                  onChange={e => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="请输入门店电话"
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
              </Field>
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">门店照片（非必填，最多 6 张）</label>
                <div className="flex flex-wrap gap-3">
                  {editForm.photos.map((photo, index) => (
                    <div key={index} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => handleRemovePhoto(index)}
                        className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/50 rounded-full flex items-center justify-center text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {editForm.photos.length < 6 && (
                    <button
                      onClick={handleAddPhoto}
                      className="w-20 h-20 rounded-lg border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 active:bg-gray-50"
                    >
                      <Camera className="w-6 h-6 mb-1" />
                      <span className="text-[10px]">添加照片</span>
                    </button>
                  )}
                </div>
              </div>
              <button
                onClick={handleSave}
                className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 关停门店确认弹窗 */}
      {showStopStoreModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowStopStoreModal(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-red-600">确认关停门店</h3>
              <button onClick={() => setShowStopStoreModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-3 text-sm text-gray-700 mb-4">
              <p>确认要关停门店「{s.name}」吗？关停后：</p>
              <ul className="list-disc pl-5 space-y-1 text-gray-600">
                <li>该门店将无法进行交易和收款</li>
                <li>已绑定的设备仍可在线，但不再计入营业统计</li>
                <li>如需恢复，可再次点击「启用门店」</li>
              </ul>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowStopStoreModal(false)}
                className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium"
              >
                取消
              </button>
              <button
                onClick={handleStopStore}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-medium active:bg-red-700"
              >
                确认关停
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function getValue(device: Device, range: TimeRange, type: 'voice' | 'qr') {
  const base = type === 'voice' ? device.dailyVoiceCount : device.qrScanCount
  if (range === 'today') return base
  // 本月用今日数据模拟（约 30 天累计）
  return Math.round(base * (25 + Math.random() * 10))
}

function getTotal(devices: Device[], range: TimeRange, type: 'voice' | 'qr') {
  return devices.reduce((sum, d) => sum + getValue(d, range, type), 0)
}

function formatCount(n: number) {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`
  return n.toLocaleString()
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3 text-center">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-base font-bold text-gray-900">{value}</div>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <div>
      <label className="text-xs text-gray-500 mb-1.5 block">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}
