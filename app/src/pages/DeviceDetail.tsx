import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Smartphone, Wifi, WifiOff, AlertCircle, Store, MapPin } from 'lucide-react'
import { useMerchantContext } from '@/hooks/useMerchants'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

export default function DeviceDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { devices, getMerchantById } = useMerchantContext()
  const { toast } = useToast()

  const device = useMemo(() => devices.find(d => d.id === id), [id, devices])
  const merchant = device?.merchantId ? getMerchantById(device.merchantId) : null
  const store = merchant?.stores.find(s => s.id === device?.storeId)

  const [showMore, setShowMore] = useState(false)

  if (!device) {
    return (
      <div className="p-4 text-center text-gray-500">
        <div>设备不存在</div>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary-600">返回</button>
      </div>
    )
  }

  const isOnline = device.onlineStatus === 'online'
  const isBound = device.isBound && !!merchant

  const handleUnbind = () => {
    toast('解绑申请已提交，等待后台处理', 'success')
  }

  const handleChangeBind = () => {
    navigate('/app/scan', { state: { sn: device.sn, mode: 'change' } })
  }

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">设备详情</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600">
              <Smartphone className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold text-gray-900">{device.sn}</div>
              <div className="text-sm text-gray-500">{device.model}</div>
            </div>
            <div
              className={cn(
                'flex items-center gap-1 text-xs px-2 py-1 rounded-full',
                isOnline ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
              )}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {isOnline ? '在线' : '离线'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-gray-500 text-xs">固件版本</div>
              <div className="font-medium mt-0.5">{device.firmwareVersion}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">激活状态</div>
              <div className="font-medium mt-0.5">{device.isActivated ? '已激活' : '未激活'}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">最近在线</div>
              <div className="font-medium mt-0.5">{device.lastOnlineAt || '-'}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">今日播报</div>
              <div className="font-medium mt-0.5">{device.dailyVoiceCount} 次</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">绑定信息</h3>
          {isBound ? (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Store className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-sm font-medium">{merchant?.name}</div>
                  <div className="text-xs text-gray-500">{store?.name}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div className="text-sm text-gray-600">{store?.address}</div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-amber-600 text-sm">
              <AlertCircle className="w-4 h-4" />
              该设备尚未绑定商户门店
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <button
            onClick={() => setShowMore(!showMore)}
            className="text-sm text-primary-600 font-medium mb-3"
          >
            {showMore ? '收起更多' : '查看更多'}
          </button>
          {showMore && (
            <div className="space-y-2 text-sm text-gray-600">
              <div>创建时间：{device.createdAt}</div>
              <div>绑定时间：{device.boundAt || '-'}</div>
              <div>服务商：{device.serviceProviderId}</div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {isBound ? (
            <>
              <button
                onClick={handleUnbind}
                className="py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-medium active:bg-gray-50"
              >
                解绑设备
              </button>
              <button
                onClick={handleChangeBind}
                className="py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
              >
                换绑门店
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate('/app/scan', { state: { sn: device.sn } })}
              className="col-span-2 py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
            >
              立即绑定门店
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
