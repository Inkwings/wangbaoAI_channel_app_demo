import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, User, Phone, Search, X, Check, ChevronDown, ChevronRight } from 'lucide-react'
import { useTeam } from '@/hooks/useTeam'
import { useRoles } from '@/hooks/useRoles'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

export default function TeamCenter() {
  const navigate = useNavigate()
  const { teamMembers, serviceProviders, currentProviderId, addTeamMember } = useTeam()
  const { roles } = useRoles()
  const { success, error } = useToast()

  const provider = useMemo(() => serviceProviders.find(p => p.id === currentProviderId), [serviceProviders, currentProviderId])
  const members = useMemo(() => teamMembers.filter(m => m.serviceProviderId === currentProviderId), [teamMembers, currentProviderId])

  const [keyword, setKeyword] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ realName: '', phone: '', roles: [] as string[] })
  const [roleOpen, setRoleOpen] = useState(false)

  // 检测手机号是否已在旺宝体系下有关联账号（需放在 form state 声明之后）
  const phoneExists = useMemo(() => {
    if (!/^1[3-9]\d{9}$/.test(form.phone)) return false
    return teamMembers.some(m => m.phone === form.phone) || serviceProviders.some(p => p.contactPhone === form.phone)
  }, [form.phone, teamMembers, serviceProviders])

  const roleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) setRoleOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const toggleRole = (code: string) => {
    setForm(prev => ({
      ...prev,
      roles: prev.roles.includes(code) ? prev.roles.filter(r => r !== code) : [...prev.roles, code],
    }))
  }

  const roleOptions = useMemo(() => {
    const opts = [{ value: 'all', label: '全部' }]
    roles.filter(r => r.serviceProviderId === currentProviderId).forEach(r => {
      opts.push({ value: r.code, label: r.name })
    })
    return opts
  }, [roles, currentProviderId])

  const filtered = useMemo(() => {
    return members.filter(m => {
      const matchKeyword = !keyword ||
        m.realName.includes(keyword) ||
        m.phone.includes(keyword) ||
        m.id.toLowerCase().includes(keyword.toLowerCase())
      const matchRole = roleFilter === 'all' || m.roles.includes(roleFilter)
      return matchKeyword && matchRole
    })
  }, [members, keyword, roleFilter])

  const handleAdd = () => {
    if (!form.realName || !form.phone) {
      error('请填写完整信息')
      return
    }
    if (!/^1[3-9]\d{9}$/.test(form.phone)) {
      error('请输入正确的手机号')
      return
    }
    if (form.roles.length === 0) {
      error('请至少选择一个角色')
      return
    }
    if (form.roles.includes('super_admin') && members.some(m => m.roles.includes('super_admin'))) {
      error('该服务商下已有一名超级管理员，不可重复设置')
      return
    }
    addTeamMember({
      realName: form.realName,
      phone: form.phone,
      password: form.phone.slice(-6),
      roles: form.roles,
    })
    if (phoneExists) {
      success('人员添加成功，使用手机号统一密码登录')
    } else {
      success(`人员添加成功，初始登录密码为 ${form.phone.slice(-6)}，首次登录需修改密码`)
    }
    setShowAdd(false)
    setForm({ realName: '', phone: '', roles: [] })
  }

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <h1 className="text-base font-semibold flex-1">人员账号</h1>
          <button onClick={() => setShowAdd(true)} className="p-2 -mr-2 text-primary-600">
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="p-4 space-y-3">
        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">当前服务商</div>
          <div className="text-base font-bold text-gray-900">{provider?.name}</div>
          <div className="text-sm text-gray-500 mt-0.5">{provider?.city} · L{provider?.level}</div>
        </div>

        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            placeholder="搜索 ID / 姓名 / 手机号"
            className="flex-1 bg-transparent text-sm"
          />
        </div>

        {/* 下拉筛选：角色 */}
        <div className="relative" ref={roleRef}>
          <button
            onClick={() => setRoleOpen(v => !v)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200 text-sm text-gray-700 active:bg-gray-50"
          >
            <span className="truncate">角色：{roleOptions.find(o => o.value === roleFilter)?.label || '全部'}</span>
            <ChevronDown className={cn('w-4 h-4 text-gray-400 shrink-0 transition-transform', roleOpen && 'rotate-180')} />
          </button>
          {roleOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg border border-gray-100 shadow-lg z-20 py-1">
              {roleOptions.map(o => (
                <button
                  key={o.value}
                  onClick={() => { setRoleFilter(o.value); setRoleOpen(false) }}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2 text-sm',
                    roleFilter === o.value ? 'text-primary-600 bg-primary-50' : 'text-gray-700 hover:bg-gray-50'
                  )}
                >
                  {o.label}
                  {roleFilter === o.value && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 筛选条件总计 */}
        {filtered.length > 0 && (
          <div className="text-xs text-gray-500 px-1">
            共 {filtered.length} 人
          </div>
        )}

        <div className="space-y-3">
          {filtered.map(m => (
            <button
              key={m.id}
              onClick={() => navigate(`/app/team/${m.id}`)}
              className="w-full bg-white rounded-xl p-4 border border-gray-100 text-left active:bg-gray-50"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{m.realName}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Phone className="w-3 h-3" /> {m.phone}</div>
                  </div>
                </div>
                <span className={cn('text-xs px-2 py-0.5 rounded-full', m.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}>
                  {m.status === 'active' ? '启用' : '关停'}
                </span>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="flex flex-wrap gap-2">
                  {m.roles.map(code => {
                    const role = roles.find(r => r.code === code)
                    return <span key={code} className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600">{role?.name || code}</span>
                  })}
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
              </div>
            </button>
          ))}
          {filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">暂无人员</div>}
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">新增人员</h3>
              <button onClick={() => setShowAdd(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-3">
              <input value={form.realName} onChange={e => setForm(prev => ({ ...prev, realName: e.target.value }))} placeholder="真实姓名" className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm" />
              <input type="tel" inputMode="numeric" maxLength={11} value={form.phone} onChange={e => setForm(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '') }))} placeholder="手机号" className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm" />
              {form.phone.length === 11 && (
            phoneExists ? (
              <div className="rounded-lg bg-green-50 px-3 py-2.5 text-xs text-green-700 leading-relaxed">
                该手机号已有旺宝服务商账号，登录时可使用统一密码登录，无需额外设置
              </div>
            ) : (
              <div className="rounded-lg bg-blue-50 px-3 py-2.5 text-xs text-blue-700 leading-relaxed">
                该手机号首次注册旺宝服务商账号，初始登录密码为手机号后 6 位：<span className="font-mono font-semibold">{form.phone.slice(-6)}</span>，首次登录需修改密码
              </div>
            )
          )}
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">选择角色</label>
                <div className="flex flex-wrap gap-2">
                  {roles.filter(r => r.serviceProviderId === currentProviderId).map(r => (
                    <button
                      key={r.id}
                      onClick={() => toggleRole(r.code)}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-xs border flex items-center gap-1',
                        form.roles.includes(r.code) ? 'bg-primary-50 border-primary-600 text-primary-600' : 'bg-white border-gray-200 text-gray-600'
                      )}
                    >
                      {form.roles.includes(r.code) && <Check className="w-3 h-3" />}
                      {r.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={handleAdd} className="w-full mt-4 py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700">保存</button>
          </div>
        </div>
      )}
    </div>
  )
}
