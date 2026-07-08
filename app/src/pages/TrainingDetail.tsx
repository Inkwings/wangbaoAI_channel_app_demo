import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, BookOpen, PlayCircle, Clock, Tag } from 'lucide-react'
import { mockTrainingMaterials } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

export default function TrainingDetail() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const item = useMemo(() => mockTrainingMaterials.find(m => m.id === id), [id])

  if (!item) {
    return (
      <div className="min-h-full bg-gray-50 pb-20">
        <header className="bg-white border-b border-gray-100">
          <div className="h-12 flex items-center px-4 gap-3">
            <button onClick={() => navigate(-1)} className="text-gray-700">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-semibold">内容详情</h1>
          </div>
        </header>
        <div className="flex items-center justify-center py-20 text-gray-400 text-sm">内容不存在或已下架</div>
      </div>
    )
  }

  const isGuide = item.type === 'guide'
  const Icon = isGuide ? BookOpen : PlayCircle
  const color = isGuide ? 'text-orange-500 bg-orange-50' : 'text-blue-500 bg-blue-50'
  const typeLabel = isGuide ? '展业指南' : '课程精选'

  // 简单的 Markdown 渲染（处理标题、段落、列表、引用）
  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('## ')) {
        return <h2 key={i} className="text-base font-semibold text-gray-900 mt-6 mb-2">{line.slice(3)}</h2>
      }
      if (line.startsWith('### ')) {
        return <h3 key={i} className="text-sm font-semibold text-gray-800 mt-4 mb-1.5">{line.slice(4)}</h3>
      }
      if (line.startsWith('> ')) {
        return (
          <blockquote key={i} className="border-l-3 border-primary-300 pl-3 py-1 my-2 text-gray-600 text-sm italic bg-primary-50/50 rounded-r">
            {line.slice(2)}
          </blockquote>
        )
      }
      if (line.match(/^\d+\./)) {
        return <div key={i} className="text-sm text-gray-600 pl-3 leading-relaxed">{line}</div>
      }
      if (line.startsWith('- ')) {
        return <div key={i} className="text-sm text-gray-600 pl-5 leading-relaxed relative before:content-[''] before:absolute before:left-3 before:top-[10px] before:w-1 before:h-1 before:rounded-full before:bg-gray-400">{line.slice(2)}</div>
      }
      if (line === '') {
        return <div key={i} className="h-2" />
      }
      return <p key={i} className="text-sm text-gray-600 leading-relaxed">{line}</p>
    })
  }

  return (
    <div className="min-h-full bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold truncate">{item.title}</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* 封面图（如有） */}
        {item.cover && (
          <div className="rounded-xl overflow-hidden bg-gray-200" style={{ aspectRatio: '16/9' }}>
            <img src={item.cover} alt={item.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* 基本信息卡片 */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0', color)}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-medium text-gray-500">{typeLabel}</span>
          </div>

          <h2 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h2>
          <p className="text-sm text-gray-500 mb-3">{item.summary}</p>

          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
            {item.tags && item.tags.length > 0 && (
              <div className="flex items-center gap-1.5">
                <Tag className="w-3 h-3" />
                {item.tags.map(t => (
                  <span key={t} className={cn('px-1.5 py-0.5 rounded-full text-[10px]', isGuide ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600')}>{t}</span>
                ))}
              </div>
            )}
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {item.createdAt}
            </div>
          </div>
        </div>

        {/* 正文内容 */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            {isGuide ? '指南内容' : '课程内容'}
          </div>
          <div className="space-y-0">
            {renderContent(item.content)}
          </div>
        </div>
      </div>
    </div>
  )
}
