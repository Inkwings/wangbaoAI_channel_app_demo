import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Plus, Search } from 'lucide-react'
import { useRoles } from '@/hooks/useRoles'

export default function RoleManagement() {
  const navigate = useNavigate()
  const { roles } = useRoles()

  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search.trim()) return roles
    const q = search.trim().toLowerCase()
    return roles.filter(r => r.name.toLowerCase().includes(q))
  }, [roles, search])

  return (
    <div className="min-h-full bg-gray-50">
      <div className="p-4 space-y-3 pb-6">
        {/* Create button */}
        <button
          onClick={() => navigate('/app/roles/create')}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white border border-gray-200 text-primary-600 font-medium active:bg-gray-50"
        >
          <Plus className="w-5 h-5" /> 新增角色
        </button>

        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="搜索角色名称"
            className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
          />
        </div>

        {/* Total count */}
        <p className="text-xs text-gray-500">共 {filtered.length} 个角色</p>

        {/* Role list */}
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">
            {search.trim() ? '未找到匹配的角色' : '暂无角色'}
          </div>
        ) : (
          filtered.map(role => (
            <button
              key={role.id}
              onClick={() => navigate(`/app/roles/${role.id}`)}
              className="w-full bg-white rounded-xl p-4 border border-gray-100 text-left active:bg-gray-50"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{role.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{role.remark || '无备注'}</div>
                  </div>
                </div>
                {role.isSystem && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">系统</span>
                )}
              </div>
              <div className="mt-3 text-xs text-gray-500">
                功能权限 {role.permissions.length} 项 · 数据权限 {role.dataPermissions.length} 项
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
