import { useState } from 'react'
import { X, ChevronRight, Shield, FileText, ChevronLeft } from 'lucide-react'
import { agreementConfig } from '@/config/agreement'

type DetailView = 'privacy' | 'service' | null

// 将协议内容拆分为两个独立政策
const privacySections = agreementConfig.sections.filter(s =>
  s.title.includes('一、')
)
const serviceSections = agreementConfig.sections.filter(s =>
  !s.title.includes('一、')
)

export default function AgreementSheet({
  open,
  onAgree,
  onDisagree,
  isUpdate = false,
}: {
  open: boolean
  onAgree: () => void
  onDisagree: () => void
  isUpdate?: boolean   // true = 协议版本更新（无改密），false = 首次登录（含改密）
}) {
  const [detailView, setDetailView] = useState<DetailView>(null)

  if (!open) return null

  // ---- 详情查看弹窗 ----
  if (detailView) {
    const sections = detailView === 'privacy' ? privacySections : serviceSections
    const title = detailView === 'privacy' ? '隐私政策' : '用户服务协议'

    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col animate-fade-in">
        <header className="bg-white border-b border-gray-100 flex items-center px-3 h-12 gap-2 flex-shrink-0">
          <button onClick={() => setDetailView(null)} className="p-1 -ml-1 text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold flex-1">{title}</h1>
          <button onClick={() => setDetailView(null)} className="p-1 text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4 text-sm leading-relaxed text-gray-700">
          <p className="mb-3 text-xs text-gray-400">版本号：{agreementConfig.version}</p>
          {sections.map(section => (
            <div key={section.title} className="mb-5">
              <h2 className="font-semibold text-gray-900 mb-2">{section.title}</h2>
              {section.paragraphs.map((p, idx) => (
                <p key={idx} className="mb-2 text-gray-600">{p}</p>
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ---- 协议弹窗首页 ----
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center animate-fade-in" onClick={onDisagree}>
      <div
        className="bg-white w-full max-w-[430px] rounded-t-2xl sm:rounded-2xl sm:m-4 flex flex-col max-h-[85vh] animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* 拖拽手柄 */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-8 h-1 rounded-full bg-gray-300" />
        </div>

        {/* 标题区 */}
        <div className="px-5 pt-2 pb-1">
          <h2 className="text-lg font-bold text-gray-900">
            {isUpdate ? '协议更新通知' : agreementConfig.title}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            版本 {agreementConfig.version}{' · '}
            {isUpdate ? '服务协议和隐私政策已更新，请重新阅读并同意' : '首次使用需阅读并同意以下协议'}
          </p>
        </div>

        {/* 协议卡片列表 */}
        <div className="px-5 py-4 space-y-3 overflow-y-auto">
          {/* 隐私政策卡片 */}
          <button
            onClick={() => setDetailView('privacy')}
            className="w-full flex items-center gap-3 p-4 rounded-xl border border-gray-200 bg-gray-50/50 active:bg-gray-100 text-left transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-blue-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900">隐私政策</div>
              <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                {privacySections[0]?.paragraphs[0]?.slice(0, 40) || '信息收集与使用说明'}...
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
          </button>

          {/* 用户服务协议卡片 */}
          <button
            onClick={() => setDetailView('service')}
            className="w-full flex items-center gap-3 p-4 rounded-xl border border-gray-200 bg-gray-50/50 active:bg-gray-100 text-left transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-amber-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900">用户服务协议</div>
              <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                {serviceSections[0]?.paragraphs[0]?.slice(0, 40) || '合作说明与服务条款'}...
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
          </button>

          {/* 同意提示 */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-primary-50">
            <Shield className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-primary-700 leading-relaxed">
              点击上方卡片可查看详细内容。继续使用即表示您已阅读并同意《隐私政策》和《用户服务协议》。
            </p>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="p-5 border-t border-gray-100 space-y-3 pb-[calc(1.25rem+var(--safe-bottom))]">
          <button
            onClick={onAgree}
            className="w-full py-3 rounded-xl bg-primary-600 text-white font-semibold active:bg-primary-700 transition-colors"
          >
            {isUpdate ? '同意并继续' : '同意并继续'}
          </button>
          <button
            onClick={onDisagree}
            className="w-full py-3 rounded-xl bg-gray-100 text-gray-600 font-medium active:bg-gray-200 transition-colors"
          >
            {isUpdate ? '暂不同意' : '不同意并退出'}
          </button>
        </div>
      </div>
    </div>
  )
}
