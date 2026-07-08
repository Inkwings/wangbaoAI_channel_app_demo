import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, Eye, EyeOff, Lock, Smartphone, MessageSquare } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

type Step = 'verify' | 'reset' | 'done'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  const { sendSmsCode, resetPassword } = useAuth()
  const { success, error } = useToast()

  const [step, setStep] = useState<Step>('verify')
  const [phone, setPhone] = useState((location.state as { phone?: string })?.phone || '')
  const [code, setCode] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [newPwd, setNewPwd] = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const handleSendCode = async () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      error('请输入正确的手机号')
      return
    }
    if (countdown > 0) return
    const res = await sendSmsCode(phone)
    if (res.success) {
      success(res.message || '验证码已发送')
      setCountdown(60)
    } else {
      error(res.message || '发送失败')
    }
  }

  const handleVerify = () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      error('请输入正确的手机号')
      return
    }
    if (code.length !== 6) {
      error('请输入6位验证码')
      return
    }
    setStep('reset')
  }

  const handleReset = async () => {
    if (newPwd.length < 8 || newPwd.length > 20) {
      error('密码长度应为8-20位')
      return
    }
    if (!/\d/.test(newPwd) || !/[a-zA-Z]/.test(newPwd)) {
      error('密码需同时包含数字和字母')
      return
    }
    if (newPwd !== confirmPwd) {
      error('两次输入的密码不一致')
      return
    }
    setLoading(true)
    const res = await resetPassword(phone, code, newPwd)
    setLoading(false)
    if (res.success) {
      success(res.message || '密码重置成功')
      setStep('done')
      setTimeout(() => navigate('/login', { replace: true }), 2000)
    } else {
      error(res.message || '重置失败')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate('/login')} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">找回密码</h1>
        </div>
      </header>

      <div className="p-5 flex-1">
        {step === 'verify' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-3 bg-white rounded-xl px-3 py-3 border border-gray-100">
              <Smartphone className="w-5 h-5 text-gray-400" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={11}
                placeholder="请输入手机号"
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                className="flex-1 bg-transparent text-sm"
              />
            </div>
            <div className="flex items-center gap-3 bg-white rounded-xl px-3 py-3 border border-gray-100">
              <MessageSquare className="w-5 h-5 text-gray-400" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={6}
                placeholder="请输入验证码"
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                className="flex-1 bg-transparent text-sm"
              />
              <button
                onClick={handleSendCode}
                disabled={countdown > 0}
                className={cn(
                  'text-xs font-medium whitespace-nowrap px-3 py-1.5 rounded-lg',
                  countdown > 0 ? 'text-gray-400 bg-gray-100' : 'text-primary-600 bg-primary-50'
                )}
              >
                {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
              </button>
            </div>
            <button
              onClick={handleVerify}
              className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium text-sm active:bg-primary-700 transition-colors"
            >
              下一步
            </button>
          </div>
        )}

        {step === 'reset' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-3 bg-white rounded-xl px-3 py-3 border border-gray-100">
              <Lock className="w-5 h-5 text-gray-400" />
              <input
                type={showPwd ? 'text' : 'password'}
                placeholder="设置新密码（8-20位，含数字+字母）"
                value={newPwd}
                onChange={e => setNewPwd(e.target.value)}
                className="flex-1 bg-transparent text-sm"
              />
              <button onClick={() => setShowPwd(!showPwd)} className="text-gray-400">
                {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <div className="flex items-center gap-3 bg-white rounded-xl px-3 py-3 border border-gray-100">
              <Lock className="w-5 h-5 text-gray-400" />
              <input
                type={showPwd ? 'text' : 'password'}
                placeholder="确认新密码"
                value={confirmPwd}
                onChange={e => setConfirmPwd(e.target.value)}
                className="flex-1 bg-transparent text-sm"
              />
            </div>
            <button
              onClick={handleReset}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium text-sm active:bg-primary-700 disabled:opacity-60 transition-colors"
            >
              {loading ? '提交中...' : '确认重置'}
            </button>
          </div>
        )}

        {step === 'done' && (
          <div className="text-center py-16 animate-fade-in">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-semibold mb-2">密码重置成功</h2>
            <p className="text-sm text-gray-500">2秒后自动返回登录页</p>
          </div>
        )}
      </div>
    </div>
  )
}
