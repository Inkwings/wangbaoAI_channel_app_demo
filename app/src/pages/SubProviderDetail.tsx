import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Building2, X, Check, Settings2 } from 'lucide-react'
import { useTeam } from '@/hooks/useTeam'
import { useAuth } from '@/hooks/useAuth'
import { useRoles } from '@/hooks/useRoles'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { ALL_WORKBENCH_MODULES, WORKBENCH_MODULE_LABELS, DEVICE_PERMISSION_LABELS } from '@/types'
import type { WorkbenchModuleConfig, DevicePermissionsConfig, DevicePermissionKey } from '@/types'

const statusMap: Record<string, { label: string; color: string }> = {
  auditing: { label: '审核中', color: 'bg-amber-100 text-amber-700' },
  pending_sign: { label: '待签约', color: 'bg-blue-100 text-blue-700' },
  active: { label: '已启用', color: 'bg-green-100 text-green-700' },
  inactive: { label: '已停用', color: 'bg-gray-100 text-gray-600' },
  rejected: { label: '已驳回', color: 'bg-red-100 text-red-700' },
}

export default function SubProviderDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getServiceProviderById, updateServiceProvider } = useTeam()
  const { user } = useAuth()
  const { hasPermission } = useRoles()
  const { success, info } = useToast()
  const [showSign, setShowSign] = useState(false)
  const [showReject, setShowReject] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [showWbEdit, setShowWbEdit] = useState(false)
  const [wbConfig, setWbConfig] = useState<WorkbenchModuleConfig>({ earning: true, business: true, essential: true, todo: true, message: true, quick: true, performance: true })
  const [showDevicePermEdit, setShowDevicePermEdit] = useState(false)
  const [devicePermConfig, setDevicePermConfig] = useState<DevicePermissionsConfig>({ hardware_mall: true, device_management: true, ai_speaker_sales: true, procurement_approval: true })

  const provider = id ? getServiceProviderById(id) : null
  const canApprove = user && hasPermission(user.roles, 'sub_provider:approve')
  if (!provider) {
    return (
      <div className="p-4 text-center text-gray-500">
        <div>服务商不存在</div>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary-600">返回</button>
      </div>
    )
  }

  const handleSign = () => {
    setShowSign(false)
    updateServiceProvider(provider.id, { status: 'active' })
    success('协议签署成功，服务商已启用')
  }

  const handleApprove = () => {
    updateServiceProvider(provider.id, { status: 'pending_sign' })
    success('审核已通过，服务商进入待签约状态')
  }

  const handleReject = () => {
    if (!rejectReason.trim()) {
      info('请填写驳回原因')
      return
    }
    updateServiceProvider(provider.id, { status: 'rejected', remark: rejectReason })
    setShowReject(false)
    setRejectReason('')
    success('已驳回该服务商入驻申请')
  }

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700"><ChevronLeft className="w-5 h-5" /></button>
          <h1 className="text-base font-semibold">服务商详情</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold text-gray-900">{provider.name}</div>
              <div className="text-xs text-gray-500">L{provider.level} 服务商 · ID：{provider.id}</div>
            </div>
            <span className={cn('text-xs px-2 py-0.5 rounded-full', statusMap[provider.status].color)}>
              {statusMap[provider.status].label}
            </span>
          </div>
          <InfoRow label="联系人" value={provider.contactPerson} />
          <InfoRow label="手机号" value={provider.contactPhone} />
          <InfoRow label="电子邮箱" value={provider.email || '-'} />
          <InfoRow label="所在地区" value={`${provider.province || ''}${provider.city || ''}${provider.district || ''}` || '-'} />
          <InfoRow label="创建时间" value={provider.createdAt} />
          <InfoRow label="备注" value={provider.remark || '-'} />
        </div>

        {/* 工作台模块配置 */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900">工作台模块配置</h3>
            <button
              onClick={() => {
                setWbConfig(provider.workbenchModules
                  ? { ...provider.workbenchModules }
                  : { earning: true, business: true, essential: true, todo: true, message: true, quick: true, performance: true }
                )
                setShowWbEdit(true)
              }}
              className="text-xs text-primary-600 flex items-center gap-1"
            >
              <Settings2 className="w-3.5 h-3.5" />
              编辑
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {ALL_WORKBENCH_MODULES.map(key => {
              const visible = provider.workbenchModules?.[key] !== false
              return (
                <div
                  key={key}
                  className={cn(
                    'px-3 py-2 rounded-lg text-xs text-center',
                    visible ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-400'
                  )}
                >
                  {WORKBENCH_MODULE_LABELS[key]}
                </div>
              )
            })}
          </div>
          <p className="text-[10px] text-gray-400 mt-2">控制该服务商下所有人员工作台模块的可见性</p>
        </div>

        {/* 设备权限配置 */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900">设备权限配置</h3>
            <button
              onClick={() => {
                setDevicePermConfig(provider.devicePermissions
                  ? { ...provider.devicePermissions }
                  : { hardware_mall: true, device_management: true, ai_speaker_sales: true, procurement_approval: true }
                )
                setShowDevicePermEdit(true)
              }}
              className="text-xs text-primary-600 flex items-center gap-1"
            >
              <Settings2 className="w-3.5 h-3.5" />
              编辑
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(DEVICE_PERMISSION_LABELS) as DevicePermissionKey[]).map(key => {
              const granted = provider.devicePermissions?.[key] !== false
              return (
                <div
                  key={key}
                  className={cn(
                    'px-3 py-2 rounded-lg text-xs text-center',
                    granted ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-400'
                  )}
                >
                  {DEVICE_PERMISSION_LABELS[key]}
                </div>
              )
            })}
          </div>
          <p className="text-[10px] text-gray-400 mt-2">控制该服务商设备相关功能的开关</p>
        </div>

        {provider.status === 'auditing' && canApprove && (
          <div className="flex gap-3">
            <button
              onClick={() => setShowReject(true)}
              className="flex-1 py-3 rounded-xl bg-red-50 text-red-600 font-medium active:bg-red-100 border border-red-200"
            >
              驳回
            </button>
            <button
              onClick={handleApprove}
              className="flex-1 py-3 rounded-xl bg-green-600 text-white font-medium active:bg-green-700"
            >
              通过审核
            </button>
          </div>
        )}
        {provider.status === 'auditing' && !canApprove && (
          <div className="w-full py-3 rounded-xl bg-amber-50 text-amber-600 text-sm font-medium text-center">
            审核中，请联系管理员审批
          </div>
        )}
        {provider.status === 'pending_sign' && (
          <button
            onClick={() => setShowSign(true)}
            className="w-full py-3 rounded-xl bg-blue-600 text-white font-medium active:bg-blue-700"
          >
            查看并签署电子协议
          </button>
        )}
      </div>

      {showSign && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowSign(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">下级服务商合作协议</h3>
              <button onClick={() => setShowSign(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="text-sm text-gray-700 space-y-3 mb-6 leading-relaxed">
              <p>甲方（上级服务商）：{provider.parentId}</p>
              <p>乙方（下级服务商）：{provider.name}</p>
              <p>1. 合作范围：乙方在授权区域内拓展商户，使用甲方提供的渠道管理系统。</p>
              <p>2. 结算方式：按实际交易流水及 AI 订阅金额进行分佣，T+1 结算。</p>
              <p>3. 审核与签约：乙方提交资料后，经甲方审核通过并签署本协议后生效。</p>
              <p>4. 双方应遵守平台规则及国家相关法律法规，不得从事违法违规活动。</p>
              <p>5. 本协议自签署之日起生效，有效期至 {provider.accountExpiredAt || '2027-12-31'}。</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowSign(false)} className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium">取消</button>
              <button onClick={handleSign} className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-medium active:bg-blue-700">确认签署</button>
            </div>
          </div>
        </div>
      )}

      {/* 驳回原因弹窗 */}
      {showReject && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowReject(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-red-600">驳回入驻申请</h3>
              <button onClick={() => setShowReject(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">驳回原因 <span className="text-red-500">*</span></label>
                <textarea
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="请填写驳回原因，如：营业执照照片不清晰、法人身份证已过期等"
                  rows={4}
                  className="w-full bg-gray-50 rounded-xl p-3 text-sm resize-none"
                />
              </div>
              <button
                onClick={handleReject}
                className="w-full py-3 rounded-xl bg-red-600 text-white font-medium active:bg-red-700"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 工作台模块编辑弹窗 */}
      {showWbEdit && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowWbEdit(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">编辑工作台模块</h3>
              <button onClick={() => setShowWbEdit(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <p className="text-xs text-gray-500 mb-4">勾选该服务商下所有人员可见的工作台模块</p>
            <div className="space-y-2 mb-6">
              {ALL_WORKBENCH_MODULES.map(key => (
                <label key={key} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer">
                  <button
                    onClick={() => setWbConfig(prev => ({ ...prev, [key]: !prev[key] }))}
                    className={cn(
                      'w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0',
                      wbConfig[key] ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 bg-white'
                    )}
                  >
                    {wbConfig[key] && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <span className="text-sm text-gray-700">{WORKBENCH_MODULE_LABELS[key]}</span>
                </label>
              ))}
            </div>
            <button
              onClick={() => {
                updateServiceProvider(provider.id, { workbenchModules: wbConfig } as Partial<typeof provider>)
                setShowWbEdit(false)
                success('工作台模块配置已保存')
              }}
              className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
            >
              保存配置
            </button>
          </div>
        </div>
      )}

      {/* 编辑设备权限弹窗 */}
      {showDevicePermEdit && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={() => setShowDevicePermEdit(false)}>
          <div className="w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl max-h-[70vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">编辑设备权限</h3>
              <button onClick={() => setShowDevicePermEdit(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-4 space-y-3">
              {(Object.keys(DEVICE_PERMISSION_LABELS) as DevicePermissionKey[]).map(key => (
                <label key={key} className="flex items-center gap-2 py-1 cursor-pointer">
                  <button
                    onClick={() => setDevicePermConfig(prev => ({ ...prev, [key]: !prev[key] }))}
                    className={cn(
                      'w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0',
                      devicePermConfig[key] ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 bg-white'
                    )}
                  >
                    {devicePermConfig[key] && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <span className="text-sm text-gray-700">{DEVICE_PERMISSION_LABELS[key]}</span>
                </label>
              ))}
            </div>
            <div className="p-4 border-t border-gray-100">
              <button
                onClick={() => {
                  updateServiceProvider(provider.id, { devicePermissions: devicePermConfig } as Partial<typeof provider>)
                  setShowDevicePermEdit(false)
                  success('设备权限配置已保存')
                }}
                className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
              >
                保存配置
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
