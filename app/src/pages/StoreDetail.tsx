import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Wifi, WifiOff, MapPin, Phone, Tag, Clock } from 'lucide-react'
import { useMerchantContext } from '@/hooks/useMerchants'
import { mockDevices } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import type { Device } from '@/types'


type TimeRange = 'today' | 'month'

export default function StoreDetail() {
  const { storeId } = useParams<{ storeId: string }>()
  const navigate = useNavigate()
  const { merchants } = useMerchantContext()
  const store = useMemo(() => {
    for (const m of merchants) {
      const s = m.stores.find(s => s.id === storeId)
      if (s) return { store: s, merchant: m }
    }
    return null
  }, [merchants, storeId])

  const [timeRange, setTimeRange] = useState<TimeRange>('today')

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
          </div>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-gray-400" />
              {s.industry || '-'}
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
