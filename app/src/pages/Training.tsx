import { useMemo, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, BookOpen, PlayCircle, ChevronRight } from 'lucide-react'
import { mockTrainingMaterials } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import type { TrainingMaterial } from '@/types'

// Banner 数据：取 banner: true 的条目
const bannerItems = mockTrainingMaterials.filter(m => m.banner).slice(0, 3)

export default function Training() {
  const navigate = useNavigate()
  const [bannerIndex, setBannerIndex] = useState(0)

  // Banner 自动轮播（3 秒）
  const nextBanner = useCallback(() => {
    setBannerIndex(prev => (prev + 1) % bannerItems.length)
  }, [])

  useEffect(() => {
    if (bannerItems.length <= 1) return
    const timer = setInterval(nextBanner, 3500)
    return () => clearInterval(timer)
  }, [nextBanner])

  // 推荐展业指南（取 type=guide + recommend 前 2 条）
  const recommendGuides = useMemo(
    () => mockTrainingMaterials.filter(m => m.type === 'guide' && m.recommend).slice(0, 2),
    []
  )

  // 推荐课程（取 type=course + recommend 前 2 条）
  const recommendCourses = useMemo(
    () => mockTrainingMaterials.filter(m => m.type === 'course' && m.recommend).slice(0, 2),
    []
  )

  const handleOpenDetail = (item: TrainingMaterial) => {
    navigate(`/app/training/${item.id}`)
  }

  return (
    <div className="min-h-full bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">教练培训学院</h1>
        </div>
      </header>

      <div className="space-y-4">
        {/* ======== Banner 轮播 ======== */}
        {bannerItems.length > 0 && (
          <section className="px-4 pt-4">
            <div className="relative rounded-xl overflow-hidden bg-gray-200" style={{ aspectRatio: '16/9' }}>
              {/* 图片 */}
              <img
                src={bannerItems[bannerIndex].cover || ''}
                alt={bannerItems[bannerIndex].title}
                className="w-full h-full object-cover"
              />
              {/* 渐变遮罩 + 文字 */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent">
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="text-white text-sm font-semibold truncate">
                    {bannerItems[bannerIndex].title}
                  </div>
                  <div className="text-white/70 text-xs mt-0.5 truncate">
                    {bannerItems[bannerIndex].summary}
                  </div>
                </div>
              </div>
              {/* 指示器 */}
              {bannerItems.length > 1 && (
                <div className="absolute bottom-2 right-3 flex gap-1.5">
                  {bannerItems.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setBannerIndex(i)}
                      className={cn(
                        'w-1.5 h-1.5 rounded-full transition-all',
                        i === bannerIndex ? 'bg-white w-4' : 'bg-white/50'
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ======== 推荐展业指南 ======== */}
        <section>
          <div className="flex items-center justify-between px-4 mb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-orange-500" />
              <h3 className="text-sm font-semibold text-gray-900">推荐展业指南</h3>
            </div>
            <button
              onClick={() => navigate('/app/training/guides')}
              className="flex items-center text-xs text-primary-600"
            >
              查看全部 <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recommendGuides.map(item => (
              <button
                key={item.id}
                onClick={() => handleOpenDetail(item)}
                className="w-full text-left px-4 py-3.5 bg-white rounded-xl border border-gray-100 active:bg-gray-50 block"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <BookOpen className="w-4 h-4 text-orange-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{item.title}</div>
                    <div className="text-xs text-gray-500 mt-0.5 line-clamp-2">{item.summary}</div>
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {item.tags.map(t => (
                          <span key={t} className="px-1.5 py-0.5 rounded-full bg-orange-50 text-orange-600 text-[10px]">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ======== 推荐课程 ======== */}
        <section>
          <div className="flex items-center justify-between px-4 mb-3">
            <div className="flex items-center gap-2">
              <PlayCircle className="w-4 h-4 text-blue-500" />
              <h3 className="text-sm font-semibold text-gray-900">推荐课程</h3>
            </div>
            <button
              onClick={() => navigate('/app/training/courses')}
              className="flex items-center text-xs text-primary-600"
            >
              查看全部 <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recommendCourses.map(item => (
              <button
                key={item.id}
                onClick={() => handleOpenDetail(item)}
                className="w-full text-left px-4 py-3.5 bg-white rounded-xl border border-gray-100 active:bg-gray-50 block"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <PlayCircle className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{item.title}</div>
                    <div className="text-xs text-gray-500 mt-0.5 line-clamp-2">{item.summary}</div>
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {item.tags.map(t => (
                          <span key={t} className="px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10px]">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

      </div>
    </div>
  )
}
