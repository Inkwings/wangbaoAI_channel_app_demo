import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Camera, X } from 'lucide-react'
import { useMerchantContext } from '@/hooks/useMerchants'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/ui/toast'
import type { IndustryType } from '@/types'

const industries: IndustryType[] = ['生鲜水果', '便利店', '餐饮小吃', '茶饮烘焙', '服装零售', '美业养生', '其他']

export default function MerchantRegister() {
  const navigate = useNavigate()
  const { addMerchant } = useMerchantContext()
  const { user } = useAuth()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    merchantName: '',
    industry: '' as IndustryType | '',
    ownerName: '',
    ownerPhone: '',
    storeName: '',
    storeAddress: '',
    storePhone: '',
    storePhotos: [] as string[],
    businessStart: '',
    businessEnd: '',
  })

  const setField = <K extends keyof typeof form>(key: K, value: typeof form[K]) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const handleAddPhoto = () => {
    if (form.storePhotos.length >= 6) {
      error('最多上传 6 张照片')
      return
    }
    // demo 占位：模拟选择图片
    const placeholderUrl = `https://placehold.co/120x120/e5e7eb/9ca3af?text=照片${form.storePhotos.length + 1}`
    setField('storePhotos', [...form.storePhotos, placeholderUrl])
  }

  const handleRemovePhoto = (index: number) => {
    setField('storePhotos', form.storePhotos.filter((_, i) => i !== index))
  }

  const handleOwnerPhoneChange = (value: string) => {
    const phone = value.replace(/\D/g, '').slice(0, 11)
    setForm(prev => {
      // 门店电话持续跟随经营者手机号，除非用户手动修改过门店电话
      const synced = !prev.storePhone || prev.storePhone === prev.ownerPhone
      return {
        ...prev,
        ownerPhone: phone,
        storePhone: synced ? phone : prev.storePhone,
      }
    })
  }

  const handleSubmit = () => {
    if (!form.merchantName || !form.storeName || !form.industry || !form.ownerName || !form.ownerPhone || !form.storeAddress || !form.storePhone || !form.businessStart || !form.businessEnd) {
      error('请填写必填项')
      return
    }
    if (!/^1[3-9]\d{9}$/.test(form.ownerPhone)) {
      error('请输入正确的经营者手机号')
      return
    }
    setLoading(true)
    setTimeout(() => {
      addMerchant({
        merchantName: form.merchantName,
        industry: form.industry as IndustryType,
        ownerName: form.ownerName,
        ownerPhone: form.ownerPhone,
        storeName: form.storeName,
        storeAddress: form.storeAddress,
        storePhone: form.storePhone || form.ownerPhone,
        storePhotos: form.storePhotos,
        businessStart: form.businessStart,
        businessEnd: form.businessEnd,
        serviceProviderId: user?.serviceProviderId || 'sp-001',
        creatorId: user?.id,
        creatorName: user?.realName || '',
      })
      setLoading(false)
      success('新增商户成功')
      navigate('/app/merchants')
    }, 500)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">新增商户</h1>
        </div>
      </header>

      <div className="flex-1 p-4 space-y-4 pb-24">
        <section className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">基本信息</div>
          <div className="p-4 space-y-4">
            <Field label="商户名称" required>
              <input
                value={form.merchantName}
                onChange={e => {
                  const v = e.target.value
                  setForm(prev => ({
                    ...prev,
                    merchantName: v,
                    // 门店名称跟随商户名称：仅当门店名称为空或等于旧商户名称时才自动联动
                    storeName: (!prev.storeName || prev.storeName === prev.merchantName) ? v : prev.storeName,
                  }))
                }}
                placeholder="请输入商户名称"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>
            <Field label="经营者姓名" required>
              <input
                value={form.ownerName}
                onChange={e => setField('ownerName', e.target.value)}
                placeholder="请输入经营者姓名"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>
            <Field label="经营者手机号" required>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={11}
                value={form.ownerPhone}
                onChange={e => handleOwnerPhoneChange(e.target.value)}
                placeholder="请输入经营者手机号"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">门店信息</div>
          <div className="p-4 space-y-4">
            <Field label="门店名称" required>
              <input
                value={form.storeName}
                onChange={e => setField('storeName', e.target.value)}
                placeholder="默认取商户名称"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>
            <Field label="所属行业" required>
              <select
                value={form.industry}
                onChange={e => setField('industry', e.target.value as IndustryType)}
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              >
                <option value="">请选择行业</option>
                {industries.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </Field>
            <Field label="营业时间" required>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={form.businessStart}
                  onChange={e => setField('businessStart', e.target.value)}
                  className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
                <span className="text-gray-400 text-sm">至</span>
                <input
                  type="time"
                  value={form.businessEnd}
                  onChange={e => setField('businessEnd', e.target.value)}
                  className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-1">请选择门店每日营业起止时间，精确到分钟</p>
            </Field>
            <Field label="门店地址" required>
              <input
                value={form.storeAddress}
                onChange={e => setField('storeAddress', e.target.value)}
                placeholder="请输入门店地址"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>
            <Field label="门店电话" required>
              <input
                type="tel"
                value={form.storePhone}
                onChange={e => setField('storePhone', e.target.value)}
                placeholder="默认取经营者手机号"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>

            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">门店照片（非必填，最多 6 张）</label>
              <div className="flex flex-wrap gap-3">
                {form.storePhotos.map((photo, index) => (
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
                {form.storePhotos.length < 6 && (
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
          </div>
        </section>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700 disabled:opacity-60 transition-colors"
        >
          {loading ? '注册中...' : '提交注册'}
        </button>
      </div>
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
