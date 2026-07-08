import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Bell } from 'lucide-react'
import { useMessages } from '@/hooks/useMessages'
import { cn } from '@/lib/utils'

const messageTypeMeta: Record<string, { label: string; color: string }> = {
  feature: { label: '新功能上线', color: 'bg-green-100 text-green-700' },
  risk: { label: '风控通知', color: 'bg-red-100 text-red-700' },
  platform: { label: '平台通知', color: 'bg-blue-100 text-blue-700' },
  ai_expire: { label: 'AI 服务到期', color: 'bg-amber-100 text-amber-700' },
}

export default function MessageDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getMessageById, markAsRead } = useMessages()
  const message = getMessageById(id ?? '')

  useEffect(() => {
    if (id) markAsRead(id)
  }, [id, markAsRead])

  if (!message) {
    return (
      <div className="p-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-600 mb-4">
          <ChevronLeft className="w-4 h-4" /> 返回
        </button>
        <div className="text-center py-12 text-gray-400">消息不存在</div>
      </div>
    )
  }

  const meta = messageTypeMeta[message.type] || { label: '通知', color: 'bg-gray-100 text-gray-700' }

  return (
    <div className="p-4 pb-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-600 mb-4">
        <ChevronLeft className="w-4 h-4" /> 返回
      </button>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', meta.color)}>
            <Bell className="w-5 h-5" />
          </div>
          <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', meta.color)}>
            {meta.label}
          </span>
          <span className="text-xs text-gray-400 ml-auto">{message.createdAt.slice(0, 10)}</span>
        </div>

        <h2 className="text-lg font-bold text-gray-900 mb-4">{message.title}</h2>

        <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
          {message.content}
        </div>

        {message.merchantName && (
          <div className="mt-6 pt-4 border-t border-gray-100 text-sm text-gray-500">
            关联商户：{message.merchantName}
          </div>
        )}
      </div>
    </div>
  )
}
