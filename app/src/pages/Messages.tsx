import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCheck, Bell } from 'lucide-react'
import { useMessages } from '@/hooks/useMessages'
import { cn } from '@/lib/utils'
import type { MessageType } from '@/types'

const messageTypeTabs: { type: MessageType | 'all'; label: string }[] = [
  { type: 'all', label: '全部' },
  { type: 'feature', label: '新功能' },
  { type: 'risk', label: '风控' },
  { type: 'platform', label: '平台' },
  { type: 'ai_expire', label: '到期' },
]

const messageTypeMeta: Record<MessageType, { label: string; color: string; dot: string }> = {
  feature: { label: '新功能', color: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
  risk: { label: '风控', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
  platform: { label: '平台', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  ai_expire: { label: '到期', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
}

export default function Messages() {
  const navigate = useNavigate()
  const { messages, markAsRead, markAllAsRead } = useMessages()
  const [activeType, setActiveType] = useState<MessageType | 'all'>('all')

  const filteredMessages = useMemo(() => {
    if (activeType === 'all') return messages
    return messages.filter(m => m.type === activeType)
  }, [messages, activeType])

  const handleClick = (id: string) => {
    markAsRead(id)
    navigate(`/app/messages/${id}`)
  }

  return (
    <div className="p-4 pb-6 space-y-4">
      {/* 顶部操作 */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">消息中心</h2>
        <button
          onClick={markAllAsRead}
          className="flex items-center gap-1 text-xs text-primary-600 px-3 py-1.5 rounded-lg bg-primary-50 active:bg-primary-100"
        >
          <CheckCheck className="w-4 h-4" />
          全部已读
        </button>
      </div>

      {/* 类型筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
        {messageTypeTabs.map(tab => {
          const isActive = activeType === tab.type
          return (
            <button
              key={tab.type}
              onClick={() => setActiveType(tab.type)}
              className={cn(
                'shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors',
                isActive ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* 消息列表 */}
      <div className="space-y-3">
        {filteredMessages.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">暂无消息</div>
        )}
        {filteredMessages.map(msg => (
          <button
            key={msg.id}
            onClick={() => handleClick(msg.id)}
            className={cn(
              'w-full text-left p-4 rounded-2xl border transition-colors',
              msg.isRead ? 'bg-white border-gray-100' : 'bg-blue-50/50 border-blue-100'
            )}
          >
            <div className="flex items-start gap-3">
              <div className={cn('w-10 h-10 rounded-full flex items-center justify-center shrink-0', messageTypeMeta[msg.type].color)}>
                <Bell className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', messageTypeMeta[msg.type].color)}>
                    {messageTypeMeta[msg.type].label}
                  </span>
                  {!msg.isRead && <span className={cn('w-2 h-2 rounded-full', messageTypeMeta[msg.type].dot)} />}
                  <span className="text-xs text-gray-400 ml-auto shrink-0">{msg.createdAt.slice(0, 10)}</span>
                </div>
                <div className="text-sm font-medium text-gray-900 mb-1 truncate">{msg.title}</div>
                <div className="text-xs text-gray-500 line-clamp-2">{msg.summary}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
