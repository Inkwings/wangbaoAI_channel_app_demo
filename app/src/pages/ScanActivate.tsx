import { useState, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, ScanLine, Flashlight, Keyboard, CheckCircle } from 'lucide-react'
import { useMerchantContext } from '@/hooks/useMerchants'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

export default function ScanActivate() {
  const navigate = useNavigate()
  const location = useLocation()
  const { merchants, getDeviceBySn, activateDevice } = useMerchantContext()
  const { success } = useToast()

  const initSn = (location.state as { sn?: string; mode?: string })?.sn || ''
  const [sn, setSn] = useState(initSn)
  const [scanned, setScanned] = useState(!!initSn)
  const [merchantId, setMerchantId] = useState('')
  const [storeId, setStoreId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const selectedMerchant = useMemo(() => merchants.find(m => m.id === merchantId), [merchants, merchantId])

  const device = useMemo(() => getDeviceBySn(sn), [sn, getDeviceBySn])

  const handleScan = () => {
    if (!sn.trim()) {
      // simulate scanning
      setSn('XZ20260601NEW')
      setScanned(true)
      return
    }
    setScanned(true)
  }

  const handleSubmit = () => {
    if (!merchantId || !storeId) {
      return
    }
    setSubmitting(true)
    setTimeout(() => {
      const ok = activateDevice(sn, merchantId, storeId)
      setSubmitting(false)
      setDone(true)
      if (ok) {
        success(device?.isActivated ? '设备绑定成功' : '激活并绑定成功')
      } else {
        success('设备绑定成功')
      }
    }, 600)
  }

  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-4">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">{device?.isActivated ? '绑定成功' : '激活并绑定成功'}</h2>
        <p className="text-sm text-gray-500 mb-8">设备 {sn} 已绑定到 {selectedMerchant?.name}</p>
        <div className="space-y-3 w-full max-w-xs">
          <button
            onClick={() => navigate('/app/devices')}
            className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
          >
            查看设备列表
          </button>
          <button
            onClick={() => {
              setSn('')
              setScanned(false)
              setMerchantId('')
              setStoreId('')
              setDone(false)
            }}
            className="w-full py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-medium active:bg-gray-50"
          >
            继续扫码
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">扫码激活设备</h1>
        </div>
      </header>

      <div className="flex-1 p-4 space-y-4">
        {!scanned ? (
          <>
            <div className="bg-black rounded-2xl aspect-[3/4] flex flex-col items-center justify-center text-white relative overflow-hidden">
              <div className="absolute inset-0 border-[60px] border-black/40" />
              <div className="z-10 flex flex-col items-center">
                <ScanLine className="w-16 h-16 mb-4 opacity-80" />
                <p className="text-sm opacity-80">将设备机身二维码放入框内</p>
              </div>
              <div className="absolute bottom-6 flex gap-6 z-10">
                <button className="flex flex-col items-center gap-1 text-white/80">
                  <Flashlight className="w-6 h-6" />
                  <span className="text-xs">手电筒</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-gray-100">
              <label className="text-xs text-gray-500 mb-2 block">或手动输入 SN</label>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 flex-1 bg-gray-50 rounded-lg px-3 py-2">
                  <Keyboard className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="请输入设备 SN"
                    value={sn}
                    onChange={e => setSn(e.target.value)}
                    className="flex-1 bg-transparent text-sm"
                  />
                </div>
                <button
                  onClick={handleScan}
                  className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium active:bg-primary-700"
                >
                  确定
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white rounded-xl p-4 border border-gray-100">
              <div className="text-xs text-gray-500 mb-1">识别到设备</div>
              <div className="text-base font-semibold text-gray-900">{sn}</div>
              <div className="text-sm text-gray-500 mt-0.5">
                {device ? `${device.model} · ${device.isActivated ? '已激活' : '未激活'}` : '新设备'}
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-gray-100 space-y-4">
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">选择商户</label>
                <select
                  value={merchantId}
                  onChange={e => {
                    setMerchantId(e.target.value)
                    setStoreId('')
                  }}
                  className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                >
                  <option value="">请选择商户</option>
                  {merchants.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">选择门店</label>
                <select
                  value={storeId}
                  onChange={e => setStoreId(e.target.value)}
                  disabled={!merchantId}
                  className={cn(
                    'w-full rounded-lg px-3 py-2.5 text-sm',
                    merchantId ? 'bg-gray-50' : 'bg-gray-100 text-gray-400'
                  )}
                >
                  <option value="">请选择门店</option>
                  {selectedMerchant?.stores.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!merchantId || !storeId || submitting}
              className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {submitting ? '处理中...' : device?.isActivated ? '确认绑定' : '激活并绑定'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
