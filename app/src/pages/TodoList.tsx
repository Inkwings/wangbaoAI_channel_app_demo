import { useNavigate } from 'react-router-dom'
import { ChevronRight, FileText, ShieldAlert, Wrench, Clock, UserCheck } from 'lucide-react'
import { useTodos } from '@/hooks/useTodos'
import { cn } from '@/lib/utils'
import type { TodoType } from '@/types'

const todoMeta: { type: TodoType; label: string; icon: typeof FileText; color: string; bg: string }[] = [
  { type: 'provider_audit', label: '服务商入驻审批', icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
  { type: 'merchant_reject', label: '商户入网驳回', icon: FileText, color: 'text-orange-600', bg: 'bg-orange-50' },
  { type: 'risk_control', label: '风控违规工单', icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50' },
  { type: 'device_repair', label: '设备售后维修', icon: Wrench, color: 'text-blue-600', bg: 'bg-blue-50' },
  { type: 'certificate_expire', label: '商户证件临期', icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
]

export default function TodoList() {
  const navigate = useNavigate()
  const { todos, todosByType, typeCounts } = useTodos()

  return (
    <div className="p-4 pb-6 space-y-4">
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-5 text-white shadow-lg">
        <div className="text-white/80 text-sm mb-1">待处理事项</div>
        <div className="text-3xl font-bold">{todos.filter(t => t.status === 'pending').length}</div>
      </div>

      {todoMeta.map(meta => {
        const items = todosByType[meta.type]
        return (
          <div key={meta.type} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', meta.bg, meta.color)}>
                  <meta.icon className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-gray-900">{meta.label}</h3>
              </div>
              <span className={cn('text-sm font-bold', meta.color)}>{typeCounts[meta.type]} 件</span>
            </div>

            <div className="space-y-2">
              {items.length === 0 && (
                <div className="text-center py-4 text-sm text-gray-400">暂无待办</div>
              )}
              {items.slice(0, 3).map(todo => (
                <button
                  key={todo.id}
                  onClick={() => navigate(todo.route || `/app/todos/${todo.id}`)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-gray-50 active:bg-gray-100 text-left"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{todo.title}</div>
                    <div className="text-xs text-gray-500 truncate mt-0.5">{todo.merchantName || todo.description}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </button>
              ))}
              {items.length > 3 && (
                <button
                  onClick={() => navigate(`/app/todos`)}
                  className="w-full text-center text-xs text-primary-600 py-2"
                >
                  查看更多
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
