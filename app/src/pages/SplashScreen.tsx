import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Smartphone, Store, Sparkles, BarChart3 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

const highlights = [
  { icon: Smartphone, text: '设备激活·智能绑定' },
  { icon: Store, text: '商户管理·展业拓新' },
  { icon: Sparkles, text: 'AI 播报·营销赋能' },
  { icon: BarChart3, text: '数据中心·经营决策' },
]

export default function SplashScreen() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), 200)
    const navTimer = setTimeout(() => {
      navigate(isAuthenticated ? '/app/workbench' : '/login', { replace: true })
    }, 2000)
    return () => {
      clearTimeout(showTimer)
      clearTimeout(navTimer)
    }
  }, [navigate, isAuthenticated])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-800 to-blue-600 flex flex-col items-center justify-center px-8">
      {/* 主标识 */}
      <div
        className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
      >
        <div className="w-20 h-20 mx-auto rounded-3xl bg-white/15 backdrop-blur flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-blue-500/20">
          展
        </div>
      </div>

      <h1
        className={`mt-5 text-3xl font-bold text-white transition-all duration-700 delay-75 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
      >
        旺宝 AI 服务商版
      </h1>
      <p
        className={`mt-2 text-white/60 text-sm transition-all duration-700 delay-150 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
      >
        旺宝 AI · 智慧移动办公
      </p>

      {/* 功能亮点 */}
      <div
        className={`mt-10 grid grid-cols-2 gap-3 w-full max-w-xs transition-all duration-700 delay-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
      >
        {highlights.map((item, i) => (
          <div
            key={i}
            className="bg-white/10 backdrop-blur rounded-xl p-3 flex flex-col items-center gap-1.5"
          >
            <item.icon className="w-5 h-5 text-white/70" />
            <span className="text-[11px] text-white/50">{item.text}</span>
          </div>
        ))}
      </div>

      {/* 底部品牌 */}
      <p
        className={`absolute bottom-10 text-white/25 text-xs transition-all duration-700 delay-500 ${visible ? 'opacity-100' : 'opacity-0'}`}
      >
        首展科技 · 让生意更简单
      </p>
    </div>
  )
}
