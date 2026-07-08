import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, FileText, ShieldAlert, Wrench, Clock, UserCheck } from 'lucide-react'
import { useTodos } from '@/hooks/useTodos'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

const todoMeta: Record<string, { label: string; icon: typeof FileText; color: string; bg: string }> = {
  merchant_reject: { label: '商户入网驳回', icon: FileText, color: 'text-orange-600', bg: 'bg-orange-50' },
  risk_control: { label: '风控违规工单', icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50' },
  device_repair: { label: '设备售后维修', icon: Wrench, color: 'text-blue-600', bg: 'bg-blue-50' },
  certificate_expire: { label: '商户证件临期', icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
  provider_audit: { label: '服务商入驻审批', icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
}

export default function TodoDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getTodoById, markAsProcessing } = useTodos()
  const { info } = useToast()
  const todo = getTodoById(id ?? '')

  useEffect(() => {
    if (id) markAsProcessing(id)
  }, [id, markAsProcessing])

  if (!todo) {
    return (
      <div className="p-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-600 mb-4">
          <ChevronLeft className="w-4 h-4" /> 返回
        </button>
        <div className="text-center py-12 text-gray-400">待办不存在</div>
      </div>
    )
  }

  const meta = todoMeta[todo.type] || { label: '待办事项', icon: FileText, color: 'text-gray-600', bg: 'bg-gray-50' }
  const Icon = meta.icon

  const handleAction = () => {
    if (todo.route) {
      navigate(todo.route)
    } else {
      info('本期 demo 仅支持查看，处理功能待开发')
    }
  }

  return (
    <div className="p-4 pb-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-600 mb-4">
        <ChevronLeft className="w-4 h-4" /> 返回
      </button>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', meta.bg, meta.color)}>
            <Icon className="w-5 h-5" />
          </div>
          <span className={cn('text-sm font-medium', meta.color)}>{meta.label}</span>
          <span className={cn(
            'text-xs px-2 py-0.5 rounded-full ml-auto',
            todo.priority === 'high' ? 'bg-red-100 text-red-700' : todo.priority === 'medium' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'
          )}>
            {todo.priority === 'high' ? '高优先级' : todo.priority === 'medium' ? '中优先级' : '低优先级'}
          </span>
        </div>

        <h2 className="text-lg font-bold text-gray-900 mb-4">{todo.title}</h2>

        <div className="space-y-4 text-sm">
          <div>
            <div className="text-gray-500 mb-1">待办描述</div>
            <div className="text-gray-900 leading-relaxed">{todo.description}</div>
          </div>

          {todo.merchantName && (
            <div>
              <div className="text-gray-500 mb-1">关联商户</div>
              <div className="text-gray-900">{todo.merchantName}</div>
            </div>
          )}

          {todo.deviceSn && (
            <div>
              <div className="text-gray-500 mb-1">设备编号</div>
              <div className="text-gray-900">{todo.deviceSn}</div>
            </div>
          )}

          {todo.dueDate && (
            <div>
              <div className="text-gray-500 mb-1">截止日期</div>
              <div className="text-gray-900">{todo.dueDate}</div>
            </div>
          )}

          <div>
            <div className="text-gray-500 mb-1">创建时间</div>
            <div className="text-gray-900">{todo.createdAt.slice(0, 10)}</div>
          </div>
        </div>
      </div>

      <button
        onClick={handleAction}
        className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium text-sm active:bg-primary-700"
      >
        处理该事项
      </button>
    </div>
  )
}
