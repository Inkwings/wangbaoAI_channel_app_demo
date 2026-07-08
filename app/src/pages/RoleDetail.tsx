import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Edit3, Shield, Check, ChevronDown, ChevronUp, Save, X } from 'lucide-react'
import { useRoles } from '@/hooks/useRoles'
import { useToast } from '@/components/ui/toast'
import { mockPermissions } from '@/lib/mock-data'
import { ALL_WORKBENCH_MODULES, WORKBENCH_MODULE_LABELS } from '@/types'
import type { WorkbenchModuleConfig } from '@/types'
import { cn } from '@/lib/utils'

type PermTab = 'function' | 'subProvider'

export default function RoleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { roles, addRole, updateRole } = useRoles()
  const { success } = useToast()

  const isCreate = id === 'create'
  const role = !isCreate ? roles.find(r => r.id === id) : null
  const [mode, setMode] = useState<'view' | 'edit'>(isCreate ? 'edit' : 'view')
  const [activeTab, setActiveTab] = useState<PermTab>('function')

  // ---- permission lists ----
  const functionPerms = useMemo(() => mockPermissions.filter(p => p.type === 'function'), [])

  /** v1.0 Demo 暂不支持的功能权限码（预留） */
  const UNAVAILABLE_PERMS = new Set<string>([])

  const functionGrouped = useMemo(() => {
    const map = new Map<string, typeof functionPerms>()
    functionPerms.forEach(p => {
      if (!map.has(p.module)) map.set(p.module, [])
      map.get(p.module)!.push(p)
    })
    return Array.from(map.entries())
  }, [functionPerms])

  // ---- form state ----
  const [name, setName] = useState('')
  const [remark, setRemark] = useState('')
  const [functionSelected, setFunctionSelected] = useState<string[]>([])
  const [wbModules, setWbModules] = useState<WorkbenchModuleConfig>({ earning: true, business: true, essential: true, todo: true, message: true, quick: true, performance: true })
  const [subProviderScope, setSubProviderScope] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  // ---- init from role ----
  useEffect(() => {
    if (role) {
      setName(role.name)
      setRemark(role.remark)
      setFunctionSelected(role.permissions)
      setWbModules(role.workbenchModules ?? { earning: true, business: true, essential: true, todo: true, message: true, quick: true, performance: true })
      setSubProviderScope(role.subProviderDataScope === 'all')
    }
  }, [role])

  // ---- toggle helpers ----
  const toggleFunction = (permCode: string) => {
    setFunctionSelected(prev => prev.includes(permCode) ? prev.filter(c => c !== permCode) : [...prev, permCode])
  }
  const toggleModule = (codes: string[]) => {
    const all = codes.every(c => functionSelected.includes(c))
    setFunctionSelected(prev => all ? prev.filter(c => !codes.includes(c)) : Array.from(new Set([...prev, ...codes])))
  }

  // ---- save ----
  const handleSave = () => {
    if (!name.trim()) return
    if (isCreate) {
      addRole({
        code: `role_${Date.now()}`,
        name: name.trim(),
        remark,
        permissions: functionSelected,
        dataPermissions: ['data:all'],
        dataModules: [],
        workbenchModules: wbModules,
        subProviderDataScope: subProviderScope ? 'all' : 'none',
        serviceProviderId: 'sp-001',
        isSystem: false,
      })
      success('角色创建成功')
      navigate('/app/roles', { replace: true })
    } else if (role) {
      updateRole(role.id, {
        remark,
        permissions: functionSelected,
        dataPermissions: role.dataPermissions,
        dataModules: role.dataModules,
        workbenchModules: wbModules,
        subProviderDataScope: subProviderScope ? 'all' : 'none',
      })
      success('角色权限已更新')
      setMode('view')
    }
  }

  // ---- cancel edit ----
  const handleCancel = () => {
    if (isCreate) {
      navigate('/app/roles')
    } else if (role) {
      setName(role.name)
      setRemark(role.remark)
      setFunctionSelected(role.permissions)
      setWbModules(role.workbenchModules ?? { earning: true, business: true, essential: true, todo: true, message: true, quick: true, performance: true })
      setSubProviderScope(role.subProviderDataScope === 'all')
      setMode('view')
    }
  }

  const pageTitle = isCreate ? '新增角色' : (mode === 'edit' ? '编辑角色' : '角色详情')

  // ---- not found ----
  if (!role && !isCreate) {
    return (
      <div className="min-h-full bg-gray-50">
        <div className="px-4 py-3">
          <button onClick={() => navigate('/app/roles')} className="flex items-center gap-1 text-gray-600">
            <ChevronLeft className="w-5 h-5" />
            <span className="text-sm">返回</span>
          </button>
        </div>
        <div className="text-center py-16 text-gray-400 text-sm">角色未找到</div>
      </div>
    )
  }

  const isEditing = mode === 'edit'
  const isView = !isCreate && mode === 'view'

  return (
    <div className="min-h-full bg-gray-50">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
        <button onClick={() => isEditing ? handleCancel() : navigate('/app/roles')} className="flex items-center gap-1 text-gray-600">
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm">{isEditing ? '取消' : '返回'}</span>
        </button>
        <span className="text-sm font-semibold text-gray-900">{pageTitle}</span>
        <div className="w-16" />
      </div>

      <div className="p-4 space-y-4 pb-24">
        {/* ---- Section 1: Basic Info ---- */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-900">角色基本信息</span>
            {isView && (
              <button
                onClick={() => setMode('edit')}
                className="flex items-center gap-1.5 text-sm text-primary-600 font-medium active:text-primary-700"
              >
                <Edit3 className="w-4 h-4" />修改角色
              </button>
            )}
          </div>
          <div className="p-4 space-y-3">
            {isEditing ? (
              <>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">角色名称</label>
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    disabled={!isCreate}
                    placeholder="请输入角色名称"
                    className={cn('w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm', !isCreate && 'text-gray-400')}
                  />
                  {!isCreate && <p className="text-xs text-gray-400 mt-1">角色名称不可修改</p>}
                </div>
                {isCreate && (
                  <p className="text-xs text-gray-400">角色编码由系统自动生成</p>
                )}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">备注</label>
                  <input
                    value={remark}
                    onChange={e => setRemark(e.target.value)}
                    placeholder="请输入备注"
                    className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
              </>
            ) : (
              <>
                <InfoRow label="角色名称" value={role?.name} />
                <InfoRow label="角色编码" value={role?.code} />
                <InfoRow label="备注" value={role?.remark || '无'} />
                {role?.isSystem && <InfoRow label="类型" value={<span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-xs">系统预置</span>} />}
                {!role?.isSystem && <InfoRow label="类型" value="自定义" />}
                <InfoRow label="创建时间" value={role?.createdAt} />
              </>
            )}
          </div>
        </div>

        {/* ---- Tab Bar ---- */}
        <div className="flex bg-white rounded-xl border border-gray-100 p-1">
          {[
            { key: 'function' as const, label: '功能权限' },
            { key: 'subProvider' as const, label: '下级服务商数据权限' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex-1 py-2 text-xs font-medium rounded-lg transition-colors',
                activeTab === tab.key ? 'bg-primary-600 text-white' : 'text-gray-500'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ---- Tab Content ---- */}
        {activeTab === 'function' && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 text-sm font-medium text-gray-900">功能权限目录</div>
            <div className="p-4 space-y-4">
              {/* 工作台模块可见性 */}
              <div>
                <div className="text-sm font-medium text-gray-700 mb-2">工作台模块可见性</div>
                <p className="text-xs text-gray-400 -mt-1 mb-2">控制该角色人员在工作台可看到哪些模块</p>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_WORKBENCH_MODULES.map(key => {
                    const on = wbModules[key]
                    return isEditing ? (
                      <label key={key} className="flex items-center gap-2 py-1.5 px-2 rounded-lg bg-gray-50 cursor-pointer">
                        <button
                          onClick={() => setWbModules(prev => ({ ...prev, [key]: !prev[key] }))}
                          className={cn('w-4 h-4 rounded border flex items-center justify-center flex-shrink-0', on ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300')}
                        >
                          {on && <Check className="w-3 h-3" />}
                        </button>
                        <span className="text-xs text-gray-700">{WORKBENCH_MODULE_LABELS[key]}</span>
                      </label>
                    ) : (
                      <span key={key} className={cn('inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs', on ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-400')}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', on ? 'bg-green-500' : 'bg-gray-400')} />
                        {WORKBENCH_MODULE_LABELS[key]}
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* 页面与操作权限 */}
              <div>
                <div className="text-sm font-medium text-gray-700 mb-2">
                  页面与操作权限
                  {isEditing && <span className="text-xs text-gray-400 ml-2">{functionSelected.length}/36 项</span>}
                  {!isEditing && <span className="text-xs text-gray-400 ml-2">{functionSelected.length} 项</span>}
                </div>
                <div className="space-y-2">
                  {functionGrouped.map(([module, perms]) => {
                    const moduleSelected = perms.every(p => functionSelected.includes(p.code))
                    const modulePartial = perms.some(p => functionSelected.includes(p.code)) && !moduleSelected
                    const isExpanded = expanded[module] ?? true

                    if (isEditing) {
                      return (
                        <div key={module} className="border border-gray-100 rounded-xl overflow-hidden">
                          <button onClick={() => setExpanded(prev => ({ ...prev, [module]: !isExpanded }))} className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50">
                            <span className="text-sm font-medium text-gray-700">{module}</span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={e => { e.stopPropagation(); toggleModule(perms.map(p => p.code)) }}
                                className={cn('w-5 h-5 rounded border flex items-center justify-center', moduleSelected ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 bg-white', modulePartial && 'bg-primary-100 border-primary-500')}
                              >
                                {moduleSelected && <Check className="w-3 h-3" />}
                              </button>
                              {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                            </div>
                          </button>
                          {isExpanded && (
                            <div className="p-2 space-y-1">
                              {perms.map(p => (
                                <button key={p.id} onClick={() => toggleFunction(p.code)} className="w-full flex items-center justify-between px-2 py-2 rounded-lg active:bg-gray-50">
                                  <span className="text-sm text-gray-700">
                                    {p.name}
                                    {UNAVAILABLE_PERMS.has(p.code) && <span className="ml-1.5 text-[10px] text-amber-500 font-normal">暂不支持</span>}
                                  </span>
                                  <span className={cn('w-5 h-5 rounded border flex items-center justify-center flex-shrink-0', functionSelected.includes(p.code) ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 bg-white')}>
                                    {functionSelected.includes(p.code) && <Check className="w-3 h-3" />}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    }

                    return (
                      <div key={module} className="border border-gray-100 rounded-xl overflow-hidden">
                        <button onClick={() => setExpanded(prev => ({ ...prev, [module]: !isExpanded }))} className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50">
                          <span className="text-sm font-medium text-gray-700">{module}</span>
                          <div className="flex items-center gap-2">
                            <span className={cn('text-xs px-1.5 py-0.5 rounded', allPermsSelected(perms, functionSelected) ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-600')}>
                              {perms.filter(p => functionSelected.includes(p.code)).length}/{perms.length}
                            </span>
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                          </div>
                        </button>
                        {isExpanded && (
                          <div className="p-2 space-y-0.5">
                            {perms.map(p => (
                              <div key={p.id} className="flex items-center justify-between px-2 py-1.5">
                                <span className="text-sm text-gray-700">
                                  {p.name}
                                  {UNAVAILABLE_PERMS.has(p.code) && <span className="ml-1.5 text-[10px] text-amber-500 font-normal">暂不支持</span>}
                                </span>
                                <span className={cn('w-4 h-4 rounded-full', functionSelected.includes(p.code) ? 'bg-green-500' : 'bg-gray-300')} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'subProvider' && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 text-sm font-medium text-gray-900">下级服务商数据权限</div>
            <div className="p-4">
              {isEditing ? (
                <button
                  onClick={() => setSubProviderScope(prev => !prev)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-gray-100 active:bg-gray-50"
                >
                  <span className="text-sm text-gray-700">允许查看下级服务商全部数据</span>
                  <span className={cn('w-5 h-5 rounded border flex items-center justify-center flex-shrink-0', subProviderScope ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 bg-white')}>
                    {subProviderScope && <Check className="w-3 h-3" />}
                  </span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-700">{subProviderScope ? '允许查看下级服务商全部数据' : '不可查看下级服务商数据'}</span>
                  <span className={cn('px-2 py-0.5 rounded-full text-xs', subProviderScope ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500')}>{subProviderScope ? '允许' : '禁止'}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bottom action buttons (edit mode) */}
        {isEditing && (
          <div className="flex gap-3">
            <button onClick={handleCancel} className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium active:bg-gray-50">
              <X className="w-4 h-4" />取消
            </button>
            <button onClick={handleSave} disabled={!name.trim()} className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700 disabled:opacity-50">
              <Save className="w-4 h-4" />保存
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ---- helpers ----
function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-900">{value}</span>
    </div>
  )
}

function allPermsSelected(perms: { code: string }[], selected: string[]) {
  return perms.every(p => selected.includes(p.code))
}
