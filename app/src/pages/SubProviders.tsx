import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Plus, Search, Building2, ChevronRight } from 'lucide-react'
import { useTeam } from '@/hooks/useTeam'
import { cn } from '@/lib/utils'
import type { ServiceProviderStatus } from '@/types'

const statusTabs: { key: ServiceProviderStatus | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'auditing', label: '审核中' },
  { key: 'pending_sign', label: '待签约' },
  { key: 'rejected', label: '已驳回' },
  { key: 'active', label: '已启用' },
  { key: 'inactive', label: '已停用' },
]

const statusMap: Record<ServiceProviderStatus, { label: string; color: string }> = {
  auditing: { label: '审核中', color: 'bg-amber-100 text-amber-700' },
  pending_sign: { label: '待签约', color: 'bg-blue-100 text-blue-700' },
  active: { label: '已启用', color: 'bg-green-100 text-green-700' },
  inactive: { label: '已停用', color: 'bg-gray-100 text-gray-600' },
  rejected: { label: '已驳回', color: 'bg-red-100 text-red-700' },
}

export default function SubProviders() {
  const navigate = useNavigate()
  const { getSubProviders } = useTeam()
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<ServiceProviderStatus | 'all'>('all')

  const providers = getSubProviders()
  const filtered = useMemo(() => {
    return providers.filter(p => {
      if (status !== 'all' && p.status !== status) return false
      if (!keyword) return true
      return (
        p.name.includes(keyword) ||
        p.contactPerson.includes(keyword) ||
        p.contactPhone.includes(keyword)
      )
    })
  }, [providers, status, keyword])

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700"><ChevronLeft className="w-5 h-5" /></button>
          <h1 className="text-base font-semibold flex-1">下级服务商</h1>
          <button
            onClick={() => navigate('/app/sub-providers/create')}
            className="p-2 -mr-2 text-primary-600"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            placeholder="搜索公司名称 / 联系人 / 手机号"
            className="flex-1 bg-transparent text-sm"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {statusTabs.map(t => (
            <button
              key={t.key}
              onClick={() => setStatus(t.key)}
              className={cn(
                'shrink-0 px-3 py-1.5 rounded-full text-xs font-medium',
                status === t.key ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {filtered.length > 0 && (
          <div className="text-xs text-gray-500 px-1 py-1">
            共 {filtered.length} 个下级服务商
          </div>
        )}

        <div className="space-y-3">
          {filtered.map(p => (
            <button
              key={p.id}
              onClick={() => navigate(`/app/sub-providers/${p.id}`)}
              className="w-full bg-white rounded-xl p-4 border border-gray-100 text-left active:bg-gray-50"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{p.name}</div>
                    <div className="text-xs text-gray-500">L{p.level} 服务商</div>
                  </div>
                </div>
                <span className={cn('text-xs px-2 py-0.5 rounded-full', statusMap[p.status].color)}>
                  {statusMap[p.status].label}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>联系人姓名：{p.contactPerson}</span>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </div>
              <div className="text-xs text-gray-500 mt-1">联系人手机号：{p.contactPhone}</div>
            </button>
          ))}
          {filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">暂无下级服务商</div>}
        </div>
      </div>
    </div>
  )
}
