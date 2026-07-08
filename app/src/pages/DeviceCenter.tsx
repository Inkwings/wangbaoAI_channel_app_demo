import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, QrCode, Wifi, WifiOff, AlertCircle } from 'lucide-react'
import { useMerchantContext } from '@/hooks/useMerchants'
import { cn } from '@/lib/utils'
import type { Device } from '@/types'

type DeviceTab = 'all' | 'online' | 'offline' | 'inactive' | 'activated-unbound'

function deviceStatus(device: Device) {
  if (!device.isActivated) return { label: '未激活', type: 'inactive' as const }
  if (!device.isBound) return { label: '已激活未绑定', type: 'unbound' as const }
  if (device.onlineStatus === 'online') return { label: '在线', type: 'online' as const }
  if (device.onlineStatus === 'offline') return { label: '离线', type: 'offline' as const }
  return { label: '未知', type: 'offline' as const }
}

const tabs: { key: DeviceTab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'online', label: '在线' },
  { key: 'offline', label: '离线' },
  { key: 'inactive', label: '未激活' },
  { key: 'activated-unbound', label: '未绑定' },
]

export default function DeviceCenter() {
  const navigate = useNavigate()
  const { devices } = useMerchantContext()
  const [activeTab, setActiveTab] = useState<DeviceTab>('all')
  const [keyword, setKeyword] = useState('')

  const filtered = useMemo(() => {
    return devices.filter(d => {
      const status = deviceStatus(d)
      if (activeTab === 'online') return status.type === 'online'
      if (activeTab === 'offline') return status.type === 'offline'
      if (activeTab === 'inactive') return status.type === 'inactive'
      if (activeTab === 'activated-unbound') return status.type === 'unbound'
      return true
    }).filter(d => {
      if (!keyword) return true
      return d.sn.toLowerCase().includes(keyword.toLowerCase()) || (d.merchantName && d.merchantName.includes(keyword))
    })
  }, [activeTab, keyword])

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 space-y-3 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button
          onClick={() => navigate('/app/scan')}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700 transition-colors"
        >
          <QrCode className="w-5 h-5" />
          扫码激活设备
        </button>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors',
                activeTab === tab.key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索 SN / 商户"
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            className="flex-1 bg-transparent text-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filtered.map(device => {
          const status = deviceStatus(device)
          return (
            <div
              key={device.id}
              onClick={() => navigate(`/app/devices/${device.id}`)}
              className="bg-white rounded-xl p-4 border border-gray-100 active:bg-gray-50"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-semibold text-gray-900">{device.sn}</div>
                  <div className="text-xs text-gray-500 mt-0.5">型号：{device.model}</div>
                </div>
                <span
                  className={cn(
                    'text-xs px-2 py-0.5 rounded-full',
                    status.type === 'online' && 'bg-green-100 text-green-700',
                    status.type === 'offline' && 'bg-gray-100 text-gray-600',
                    status.type === 'unbound' && 'bg-blue-100 text-blue-700',
                    status.type === 'inactive' && 'bg-amber-100 text-amber-700'
                  )}
                >
                  {status.label}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                {status.type === 'online' && (
                  <span className="flex items-center gap-1 text-green-600">
                    <Wifi className="w-3.5 h-3.5" /> {device.lastOnlineAt}
                  </span>
                )}
                {status.type === 'offline' && (
                  <span className="flex items-center gap-1 text-gray-500">
                    <WifiOff className="w-3.5 h-3.5" /> {device.lastOnlineAt}
                  </span>
                )}
                {device.merchantName ? (
                  <span>{device.merchantName}</span>
                ) : (
                  <span className="flex items-center gap-1 text-amber-600">
                    <AlertCircle className="w-3.5 h-3.5" /> 未绑定门店
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={e => {
                    e.stopPropagation()
                    navigate(`/app/devices/${device.id}`)
                  }}
                  className="flex-1 py-2 rounded-lg bg-gray-50 text-sm text-gray-700 active:bg-gray-100"
                >
                  查看详情
                </button>
                {(status.type === 'unbound' || status.type === 'inactive') && (
                  <button
                    onClick={e => {
                      e.stopPropagation()
                      navigate('/app/scan', { state: { sn: device.sn } })
                    }}
                    className="flex-1 py-2 rounded-lg bg-primary-50 text-sm text-primary-600 active:bg-primary-100"
                  >
                    {status.type === 'inactive' ? '激活' : '绑定'}
                  </button>
                )}
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400 text-sm">暂无设备</div>
        )}
      </div>
    </div>
  )
}
