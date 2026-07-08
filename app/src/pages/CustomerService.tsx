import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, MessageCircle, Send } from 'lucide-react'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

const chatMessages = [
  { from: 'system', text: '您好，我是小展客服助手，请问有什么可以帮您？' },
  { from: 'user', text: '如何查看佣金明细？' },
  { from: 'system', text: '您可以在「我的」-「财务结算」-「佣金明细」中查看每一笔佣金记录。' },
]

export default function CustomerService() {
  const navigate = useNavigate()
  const { success } = useToast()
  const [tab, setTab] = useState<'chat' | 'ticket'>('chat')
  const [input, setInput] = useState('')
  const [ticket, setTicket] = useState({ type: 'consult', content: '', contact: '' })

  const handleTicketSubmit = () => {
    if (!ticket.content) return
    success('工单提交成功，我们会尽快处理')
    setTicket({ type: 'consult', content: '', contact: '' })
  }

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700"><ChevronLeft className="w-5 h-5" /></button>
          <h1 className="text-base font-semibold">联系客服</h1>
        </div>
      </header>

      <div className="flex bg-white rounded-xl p-1 border border-gray-100 m-4">
        <button onClick={() => setTab('chat')} className={cn('flex-1 py-2 text-xs font-medium rounded-lg flex items-center justify-center gap-1', tab === 'chat' ? 'bg-primary-600 text-white' : 'text-gray-500')}>
          <MessageCircle className="w-4 h-4" /> 在线客服
        </button>
        <button onClick={() => setTab('ticket')} className={cn('flex-1 py-2 text-xs font-medium rounded-lg flex items-center justify-center gap-1', tab === 'ticket' ? 'bg-primary-600 text-white' : 'text-gray-500')}>
          <Send className="w-4 h-4" /> 反馈工单
        </button>
      </div>

      {tab === 'chat' ? (
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <div className="flex-1 p-4 space-y-3 overflow-y-auto">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={cn('flex', msg.from === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[80%] rounded-xl px-3 py-2 text-sm', msg.from === 'user' ? 'bg-primary-600 text-white' : 'bg-white border border-gray-100 text-gray-700')}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="请输入问题"
              className="flex-1 bg-gray-100 rounded-lg px-3 py-2 text-sm"
            />
            <button onClick={() => { if (input) { success('消息已发送'); setInput('') } }} className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm active:bg-primary-700">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 space-y-4 pb-24">
          <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-4">
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">工单类型</label>
              <select
                value={ticket.type}
                onChange={e => setTicket(prev => ({ ...prev, type: e.target.value }))}
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              >
                <option value="consult">业务咨询</option>
                <option value="complaint">投诉建议</option>
                <option value="bug">系统问题</option>
                <option value="other">其他</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">问题描述</label>
              <textarea
                value={ticket.content}
                onChange={e => setTicket(prev => ({ ...prev, content: e.target.value }))}
                placeholder="请详细描述您遇到的问题"
                rows={4}
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm resize-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">联系方式</label>
              <input
                value={ticket.contact}
                onChange={e => setTicket(prev => ({ ...prev, contact: e.target.value }))}
                placeholder="手机号或邮箱"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </div>
            <button onClick={handleTicketSubmit} className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700">
              提交工单
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
