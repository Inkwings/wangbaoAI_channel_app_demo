import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useMerchantContext } from '@/hooks/useMerchants'
import { useToast } from '@/components/ui/toast'

export default function MerchantEdit() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getMerchantById, updateMerchant } = useMerchantContext()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(false)

  const merchant = useMemo(() => (id ? getMerchantById(id) : null), [id, getMerchantById])

  const [form, setForm] = useState({
    name: merchant?.name || '',
    contactPerson: merchant?.contactPerson || '',
    contactPhone: merchant?.contactPhone || '',
  })

  if (!merchant) {
    return (
      <div className="p-4 text-center text-gray-500">
        <div>商户不存在</div>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary-600">返回</button>
      </div>
    )
  }

  const setField = <K extends keyof typeof form>(key: K, value: typeof form[K]) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const handleSubmit = () => {
    if (!form.name || !form.contactPerson || !form.contactPhone) {
      error('请填写必填项')
      return
    }
    if (!/^1[3-9]\d{9}$/.test(form.contactPhone)) {
      error('请输入正确的手机号')
      return
    }
    setLoading(true)
    setTimeout(() => {
      updateMerchant(merchant.id, {
        name: form.name,
        contactPerson: form.contactPerson,
        contactPhone: form.contactPhone,
      })
      setLoading(false)
      success('商户信息已更新')
      navigate(`/app/merchants/${merchant.id}`)
    }, 500)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">修改商户信息</h1>
        </div>
      </header>

      <div className="flex-1 p-4 space-y-4 pb-24">
        <section className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">基本信息</div>
          <div className="p-4 space-y-4">
            <Field label="商户名称" required>
              <input
                value={form.name}
                onChange={e => setField('name', e.target.value)}
                placeholder="请输入商户名称"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>
            <Field label="经营者姓名" required>
              <input
                value={form.contactPerson}
                onChange={e => setField('contactPerson', e.target.value)}
                placeholder="请输入经营者姓名"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>
            <Field label="经营者手机号" required>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={11}
                value={form.contactPhone}
                onChange={e => setField('contactPhone', e.target.value.replace(/\D/g, '').slice(0, 11))}
                placeholder="请输入经营者手机号"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>
          </div>
        </section>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700 disabled:opacity-60 transition-colors"
        >
          {loading ? '保存中...' : '保存'}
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
