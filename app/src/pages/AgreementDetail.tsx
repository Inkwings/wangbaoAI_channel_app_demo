import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, FileText, Calendar } from 'lucide-react'
import { mockAgreements } from '@/lib/mock-data'

export default function AgreementDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const agreement = useMemo(() => mockAgreements.find(a => a.id === id), [id])

  if (!agreement) {
    return (
      <div className="p-4 text-center text-gray-500">
        <div>协议不存在</div>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary-600">返回</button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">协议详情</h1>
        </div>
      </header>

      <div className="flex-1 p-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">{agreement.title}</h2>
              <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                <Calendar className="w-3.5 h-3.5" />
                签署时间：{agreement.signedAt.slice(0, 10)}
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
              {agreement.content}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
