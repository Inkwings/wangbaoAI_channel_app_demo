import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, X, Check } from 'lucide-react'
import { useTeam } from '@/hooks/useTeam'
import { useRoles } from '@/hooks/useRoles'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

export default function TeamMemberDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { teamMembers, updateTeamMember } = useTeam()
  const { roles } = useRoles()
  const { success, error } = useToast()

  const member = useMemo(() => teamMembers.find(m => m.id === id), [teamMembers, id])
  // 同服务商下的其他人员（排除当前）
  const otherMembers = useMemo(
    () => teamMembers.filter(m => m.serviceProviderId === member?.serviceProviderId && m.id !== member?.id),
    [teamMembers, member]
  )
  const [showEdit, setShowEdit] = useState(false)
  const [editForm, setEditForm] = useState({ roles: [] as string[] })

  if (!member) {
    return (
      <div className="p-4 text-center text-gray-500">
        <div>人员不存在</div>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary-600">返回</button>
      </div>
    )
  }

  const openEdit = () => {
    setEditForm({ roles: [...member.roles] })
    setShowEdit(true)
  }

  const handleEditSave = () => {
    if (editForm.roles.length === 0) {
      error('请至少为人员分配一个角色')
      return
    }
    if (editForm.roles.includes('super_admin') && otherMembers.some(m => m.roles.includes('super_admin'))) {
      error('该服务商下已有一名超级管理员，不可重复设置')
      return
    }
    updateTeamMember(member.id, { roles: editForm.roles })
    success('人员角色已更新')
    setShowEdit(false)
  }

  const roleNames = member.roles.map(code => roles.find(r => r.code === code)?.name || code).join('、')

  return (
    <div className="min-h-full bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700"><ChevronLeft className="w-5 h-5" /></button>
          <h1 className="text-base font-semibold">人员详情</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 text-2xl font-bold">
              {member.realName.charAt(0)}
            </div>
            <div>
              <div className="text-lg font-bold text-gray-900">{member.realName}</div>
              <div className="text-sm text-gray-500">{roleNames}</div>
            </div>
          </div>
          <InfoRow label="人员 ID" value={member.id} />
          <InfoRow label="手机号" value={member.phone} />
          <InfoRow label="账号状态" value={member.status === 'active' ? '启用' : '关停'} />
          <InfoRow label="最近登录" value={member.lastLoginAt} />
          <InfoRow label="创建时间" value={member.createdAt} />
        </div>

        <div className="space-y-3">
          <button onClick={openEdit} className="w-full py-3 rounded-xl bg-white border border-gray-200 text-primary-600 font-medium active:bg-gray-50">修改角色权限</button>
        </div>
      </div>

      {showEdit && (
        <BottomModal title="修改角色权限" onClose={() => setShowEdit(false)}>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-500 mb-2 block">角色权限</label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {roles.map(role => {
                  const selected = editForm.roles.includes(role.code)
                  return (
                    <button
                      key={role.id}
                      onClick={() => setEditForm(prev => ({
                        ...prev,
                        roles: selected ? prev.roles.filter(r => r !== role.code) : [...prev.roles, role.code],
                      }))}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gray-50 active:bg-gray-100"
                    >
                      <span className={cn(
                        'w-5 h-5 rounded border flex items-center justify-center flex-shrink-0',
                        selected ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 bg-white',
                      )}>
                        {selected && <Check className="w-3 h-3" />}
                      </span>
                      <div className="flex-1 text-left">
                        <div className="text-sm text-gray-700">{role.name}</div>
                        <div className="text-xs text-gray-400">{role.remark || '无备注'}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
            <button onClick={handleEditSave} className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700">保存</button>
          </div>
        </BottomModal>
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

function BottomModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={onClose}>
      <div className="bg-white rounded-t-2xl w-full p-4 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold">{title}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
