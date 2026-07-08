import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Share2 } from 'lucide-react'
import { useToast } from '@/components/ui/toast'

export default function DownloadMerchantApp() {
  const navigate = useNavigate()
  const { success } = useToast()

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700"><ChevronLeft className="w-5 h-5" /></button>
          <h1 className="text-base font-semibold">下载商户端 App</h1>
        </div>
      </header>

      <div className="p-4 space-y-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 text-center">
          <div className="text-sm text-gray-500 mb-4">请商户使用微信扫码下载</div>
          <div className="w-48 h-48 mx-auto bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="text-4xl mb-2">QR</div>
              <div className="text-xs">商户端下载二维码</div>
            </div>
          </div>
          <div className="text-xs text-gray-400 mt-4">二维码有效期至 2026-12-31</div>
        </div>

        <button
          onClick={() => success('分享链接已复制')}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white border border-gray-200 text-primary-600 font-medium active:bg-gray-50"
        >
          <Share2 className="w-4 h-4" /> 分享下载链接
        </button>
      </div>
    </div>
  )
}
