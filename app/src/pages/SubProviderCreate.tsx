import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Check } from 'lucide-react'
import { useTeam } from '@/hooks/useTeam'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { ALL_WORKBENCH_MODULES, WORKBENCH_MODULE_LABELS, DEVICE_PERMISSION_LABELS } from '@/types'
import type { WorkbenchModuleConfig, DevicePermissionsConfig, DevicePermissionKey } from '@/types'

export default function SubProviderCreate() {
  const navigate = useNavigate()
  const { addSubProvider } = useTeam()
  const { success, error } = useToast()
  const [form, setForm] = useState({
    name: '',
    contactPerson: '',
    contactPhone: '',
    email: '',
    province: '',
    city: '',
    district: '',
    remark: '',
  })
  // 工作台模块配置，默认全开
  const [workbenchModules, setWorkbenchModules] = useState<WorkbenchModuleConfig>({
    earning: true, business: true, essential: true, todo: true, message: true, quick: true, performance: true,
  })
  // 设备权限配置，默认全开
  const [devicePermissions, setDevicePermissions] = useState<DevicePermissionsConfig>({
    hardware_mall: true, device_management: true, ai_speaker_sales: true, procurement_approval: true,
  })

  const setField = (key: keyof typeof form, value: string) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = () => {
    if (!form.name || !form.contactPerson || !form.contactPhone) {
      error('请填写必填项')
      return
    }
    if (!/^1[3-9]\d{9}$/.test(form.contactPhone)) {
      error('请输入正确的手机号')
      return
    }
    const p = addSubProvider({ ...form, workbenchModules, devicePermissions })
    if (!p) {
      error('该上级服务商下已存在同名的服务商，请更换服务商名称')
      return
    }
    success('下级服务商已提交审核')
    navigate(`/app/sub-providers/${p.id}`)
  }

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700"><ChevronLeft className="w-5 h-5" /></button>
          <h1 className="text-base font-semibold">新增下级服务商</h1>
        </div>
      </header>

      <div className="p-4 space-y-4 pb-24">
        <section className="bg-white rounded-xl border border-gray-100 p-4 space-y-4">
          <Field label="服务商名称" required>
            <input value={form.name} onChange={e => setField('name', e.target.value)} placeholder="请输入服务商名称" className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm" />
          </Field>
          <Field label="超级管理员姓名" required>
            <input value={form.contactPerson} onChange={e => setField('contactPerson', e.target.value)} placeholder="请输入姓名" className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm" />
          </Field>
          <Field label="超级管理员手机号" required>
            <input value={form.contactPhone} onChange={e => setField('contactPhone', e.target.value.replace(/\D/g, '').slice(0, 11))} placeholder="请输入手机号" className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm" />
          </Field>
          <Field label="电子邮箱">
            <input value={form.email} onChange={e => setField('email', e.target.value)} placeholder="请输入邮箱" className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm" />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="省份">
              <input value={form.province} onChange={e => setField('province', e.target.value)} placeholder="省" className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm" />
            </Field>
            <Field label="城市">
              <input value={form.city} onChange={e => setField('city', e.target.value)} placeholder="市" className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm" />
            </Field>
            <Field label="区县">
              <input value={form.district} onChange={e => setField('district', e.target.value)} placeholder="区/县" className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm" />
            </Field>
          </div>
          <Field label="备注">
            <textarea value={form.remark} onChange={e => setField('remark', e.target.value)} placeholder="请输入备注" rows={3} className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm resize-none" />
          </Field>
        </section>

        <section className="bg-white rounded-xl border border-gray-100 p-4 space-y-4">
          <div className="text-sm font-semibold text-gray-900">设备权限配置</div>
          <p className="text-xs text-gray-500 -mt-2">为该服务商配置设备相关权限（后期可在服务商详情中修改）</p>
          <div className="space-y-2">
            {(Object.keys(DEVICE_PERMISSION_LABELS) as DevicePermissionKey[]).map(key => (
              <label key={key} className="flex items-center gap-2 py-1 cursor-pointer">
                <button
                  onClick={() => setDevicePermissions(prev => ({ ...prev, [key]: !prev[key] }))}
                  className={cn(
                    'w-4 h-4 rounded border flex items-center justify-center flex-shrink-0',
                    devicePermissions[key] ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300'
                  )}
                >
                  {devicePermissions[key] && <Check className="w-3 h-3" />}
                </button>
                <span className="text-sm text-gray-700">{DEVICE_PERMISSION_LABELS[key]}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-100 p-4 space-y-4">
          <div className="text-sm font-semibold text-gray-900">工作台模块配置</div>
          <p className="text-xs text-gray-500 -mt-2">配置该服务商下所有人员的工作台可见模块（后期可在服务商详情中修改）</p>
          <div className="space-y-2">
            {ALL_WORKBENCH_MODULES.map(key => (
              <label key={key} className="flex items-center gap-2 py-1 cursor-pointer">
                <button
                  onClick={() => setWorkbenchModules(prev => ({ ...prev, [key]: !prev[key] }))}
                  className={cn(
                    'w-4 h-4 rounded border flex items-center justify-center flex-shrink-0',
                    workbenchModules[key] ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300'
                  )}
                >
                  {workbenchModules[key] && <Check className="w-3 h-3" />}
                </button>
                <span className="text-sm text-gray-700">{WORKBENCH_MODULE_LABELS[key]}</span>
              </label>
            ))}
          </div>
        </section>

        <button onClick={handleSubmit} className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700">
          提交审核
        </button>
      </div>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-gray-500 mb-1.5 block">{label} {required && <span className="text-red-500">*</span>}</label>
      {children}
    </div>
  )
}
