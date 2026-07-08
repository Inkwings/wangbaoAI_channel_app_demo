import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, User, ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  time: string
}

const quickQuestions = [
  '如何提升商户活跃度？',
  'AI 套餐包含哪些服务？',
  '新商户入驻流程是怎样的？',
  '设备激活后多久可以投入使用？',
]

const demoResponses: Record<string, string> = {
  '如何提升商户活跃度？': '提升商户活跃度可以从以下几个方面入手：\n\n1. **定期回访**：每周至少联系一次商户，了解使用情况。\n2. **推送活动**：结合节假日和平台活动，推送营销方案。\n3. **数据赋能**：向商户展示 AI 语音播报、扫码统计等数据，让商户看到实际价值。\n4. **培训支持**：定期组织商户培训，帮助商户充分利用 AI 功能。\n\n需要我帮你制定具体的商户激活计划吗？',
  'AI 套餐包含哪些服务？': '小展 AI 套餐目前包含以下核心服务：\n\n📢 **AI 语音播报**：智能语音实时播报收款信息\n📊 **经营数据分析**：日报、周报、月报自动生成\n🔊 **智能音箱**：硬件设备，即插即用\n🎯 **精准营销**：基于消费数据的个性化推荐\n📱 **商户端 App**：商户自助管理后台\n\n套餐分为基础版、进阶版和旗舰版，具体价格和功能差异可以在业务中心 → 套餐订购中查看。',
  '新商户入驻流程是怎样的？': '新商户入驻流程如下：\n\n**步骤 1：商户注册**\n在商户管理页面点击「商户入驻」，填写商户基本信息。\n\n**步骤 2：绑定设备**\n注册完成后，为商户添加门店并绑定小展 AI 设备。\n\n**步骤 3：开通 AI 套餐**\n在业务中心为商户订购 AI 服务套餐。\n\n**步骤 4：激活使用**\n设备激活后，商户即可开始使用 AI 服务。\n\n整个流程通常 1-2 个工作日可完成。有什么具体环节需要帮助吗？',
  '设备激活后多久可以投入使用？': '设备激活后通常 **30 分钟内** 即可正常投入使用。\n\n具体时间取决于：\n- 网络环境稳定性\n- 设备固件是否需要更新\n- AI 服务配置下发速度\n\n如果超过 1 小时仍无法正常使用，建议：\n1. 检查设备网络连接\n2. 在设备管理页面查看设备状态\n3. 联系客服获取技术支持\n\n需要我帮你排查设备问题吗？',
}

export default function AiAssistant() {
  const navigate = useNavigate()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: '你好！我是小展 AI 助手，可以帮你解答渠道管理、商户运营、设备使用等方面的问题。你可以直接提问，也可以点击下方快捷问题开始～',
      time: '',
    },
  ])
  const [input, setInput] = useState('')
  const [showQuick, setShowQuick] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const getTime = () => {
    const now = new Date()
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  }

  const handleSend = (text?: string) => {
    const content = (text || input).trim()
    if (!content) return

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      time: getTime(),
    }

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setShowQuick(false)

    // 模拟 AI 回复
    setTimeout(() => {
      const reply = demoResponses[content] || '这是一个很好的问题！作为 demo 演示，我暂时只能回答预设的快捷问题。你可以尝试点击下方的快捷问题来体验 AI 对话功能。\n\n完整的 AI 助手将支持：\n- 业务数据查询与分析\n- 商户运营建议\n- 设备故障排查\n- 政策与流程咨询\n- 报表生成与导出'
      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: reply,
        time: getTime(),
      }
      setMessages(prev => [...prev, aiMsg])
    }, 800)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="h-12 flex items-center px-4 gap-2">
          <button onClick={() => navigate(-1)} className="p-1 -ml-1">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-blue-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <h1 className="font-semibold text-gray-900">小展 AI</h1>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={cn('flex gap-2', msg.role === 'user' ? 'flex-row-reverse' : '')}>
            <div
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0',
                msg.role === 'user' ? 'bg-primary-100' : 'bg-gradient-to-br from-primary-500 to-blue-500',
              )}
            >
              {msg.role === 'user' ? (
                <User className="w-3.5 h-3.5 text-primary-600" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-white" />
              )}
            </div>
            <div className={cn('max-w-[75%]', msg.role === 'user' ? 'items-end' : 'items-start')}>
              <div
                className={cn(
                  'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white rounded-tr-md'
                    : 'bg-white text-gray-700 rounded-tl-md shadow-sm border border-gray-100',
                )}
              >
                <div className="whitespace-pre-line">{msg.content}</div>
              </div>
              {msg.time && (
                <p className="text-[10px] text-gray-400 mt-1 px-1">{msg.time}</p>
              )}
            </div>
          </div>
        ))}

        {/* Quick questions */}
        {showQuick && (
          <div className="mt-4">
            <p className="text-xs text-gray-400 mb-2">快捷问题</p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map(q => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs text-gray-600 hover:border-primary-300 hover:text-primary-600 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="h-4" />
      </div>

      {/* Input */}
      <div className="sticky bottom-0 bg-white border-t border-gray-100 px-4 py-3 pb-[calc(12px+var(--safe-bottom))]">
        <div className="flex items-end gap-2">
          <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2.5">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入你的问题..."
              rows={1}
              className="w-full bg-transparent text-sm resize-none outline-none placeholder-gray-400"
            />
          </div>
          <button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors',
              input.trim()
                ? 'bg-primary-600 text-white active:bg-primary-700'
                : 'bg-gray-100 text-gray-400',
            )}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
