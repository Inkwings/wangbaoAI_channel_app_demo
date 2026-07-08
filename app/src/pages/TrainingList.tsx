import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, BookOpen, PlayCircle, Search } from 'lucide-react'
import { mockTrainingMaterials } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import type { TrainingMaterial } from '@/types'

export default function TrainingList() {
  const navigate = useNavigate()
  const { type } = useParams<{ type: string }>()
  const isGuide = type === 'guides'
  const [search, setSearch] = useState('')

  const allItems = useMemo(
    () => mockTrainingMaterials.filter(m => m.type === (isGuide ? 'guide' : 'course')),
    [isGuide]
  )

  const filtered = useMemo(() => {
    if (!search.trim()) return allItems
    const kw = search.toLowerCase()
    return allItems.filter(
      m =>
        m.title.toLowerCase().includes(kw) ||
        m.summary.toLowerCase().includes(kw) ||
        (m.tags || []).some(t => t.toLowerCase().includes(kw))
    )
  }, [allItems, search])

  const title = isGuide ? '展业指南' : '课程精选'
  const Icon = isGuide ? BookOpen : PlayCircle
  const color = isGuide ? 'text-orange-500 bg-orange-50' : 'text-blue-500 bg-blue-50'

  const handleOpen = (item: TrainingMaterial) => {
    navigate(`/app/training/${item.id}`)
  }

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold flex-1">全部{title}</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* 搜索 */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={`搜索${title}`}
            className="w-full bg-white rounded-xl border border-gray-100 pl-9 pr-4 py-2.5 text-sm"
          />
        </div>

        {/* 统计 */}
        <div className="text-xs text-gray-400">共 {filtered.length} 项</div>

        {/* 列表 */}
        <div className="space-y-3">
          {filtered.map(item => (
            <button
              key={item.id}
              onClick={() => handleOpen(item)}
              className="w-full text-left p-4 bg-white rounded-xl border border-gray-100 active:bg-gray-50"
            >
              <div className="flex items-start gap-3">
                <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', color)}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-medium text-gray-900 truncate">{item.title}</div>
                    {item.recommend && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-600 text-[10px] font-medium flex-shrink-0">精选</span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 line-clamp-2">{item.summary}</div>
                  <div className="flex items-center gap-3 mt-2">
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags.map(t => (
                          <span key={t} className={cn('px-1.5 py-0.5 rounded-full text-[10px]', isGuide ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600')}>{t}</span>
                        ))}
                      </div>
                    )}
                    {item.createdAt && (
                      <span className="text-[11px] text-gray-400 ml-auto">{item.createdAt}</span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">未找到相关内容</div>
          )}
        </div>
      </div>
    </div>
  )
}
