import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Smartphone, Lock, MessageSquare, Check, X, ChevronLeft, Shield, FileText } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import type { AuthCandidate } from '@/hooks/useAuth'
import { useToast } from '@/components/ui/toast'
import AccountSheet from '@/components/AccountSheet'
import { agreementConfig } from '@/config/agreement'
import { cn } from '@/lib/utils'

type LoginMode = 'password' | 'sms'
type AgreementDetail = 'privacy' | 'service' | null

const REMEMBER_KEY = 'xiaozhan_remembered_credentials'

function getRememberedCredentials(): { phone: string; password: string } | null {
  try {
    const raw = localStorage.getItem(REMEMBER_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch { return null }
}

function saveRememberedCredentials(phone: string, password: string) {
  localStorage.setItem(REMEMBER_KEY, JSON.stringify({ phone, password }))
}

function clearRememberedCredentials() {
  localStorage.removeItem(REMEMBER_KEY)
}

// 将协议内容拆分为两个独立政策
const privacySections = agreementConfig.sections.filter(s => s.title.includes('一、'))
const serviceSections = agreementConfig.sections.filter(s => !s.title.includes('一、'))

export default function Login() {
  const navigate = useNavigate()
  const remembered = getRememberedCredentials()
  const {
    login, smsLogin, sendSmsCode, loginCandidates,
    selectAccount, clearCandidates,
    completeFirstLogin, logout,
    resetPassword,
  } = useAuth()
  const { success, error } = useToast()

  const [mode, setMode] = useState<LoginMode>('password')
  const [phone, setPhone] = useState(remembered?.phone || '13800001001')
  const [password, setPassword] = useState(remembered?.password || 'admin123')
  const [code, setCode] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [rememberPwd, setRememberPwd] = useState(!!remembered)

  // 协议勾选
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  // 协议详情弹窗
  const [agreementDetail, setAgreementDetail] = useState<AgreementDetail>(null)
  // 首次登录改密
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')
  const [smsCode, setSmsCode] = useState('')
  const [changingPwd, setChangingPwd] = useState(false)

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

  const doLogin = async (loginFn: () => Promise<any>) => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      error('请输入正确的手机号')
      return
    }
    setLoading(true)
    try {
      const result = await loginFn()
      if (!result.success) {
        error(result.message || '登录失败')
        return
      }
      // 手机号首次登录 → 触发改密流程（协议已在登录页勾选审计）
      if (result.isFirstLogin) {
        if (result.candidates && result.candidates.length >= 1) {
          selectAccount(result.candidates[0])
        }
        setShowChangePassword(true)
        return
      }
      // 非首次登录：单候选直接进入工作台，多候选弹出 AccountSheet
      if (!result.candidates) {
        handleLoginSuccess()
        success('登录成功')
        navigate('/app/workbench', { replace: true })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = () => {
    if (!agreedToTerms) {
      error('请先阅读并同意《用户协议》和《隐私政策》后再进行登录')
      return
    }
    const loginFn = mode === 'password'
      ? () => login(phone, password)
      : () => smsLogin(phone, code)
    doLogin(loginFn)
  }

  const handleLoginSuccess = () => {
    if (rememberPwd && mode === 'password') {
      saveRememberedCredentials(phone, password)
    } else {
      clearRememberedCredentials()
    }
  }

  const handleSelectAccount = (candidate: AuthCandidate) => {
    selectAccount(candidate)
    handleLoginSuccess()
    success('登录成功')
    navigate('/app/workbench', { replace: true })
  }

  // 首次登录 — 修改密码
  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      error('密码至少 6 位')
      return
    }
    if (newPassword !== confirmPwd) {
      error('两次密码不一致')
      return
    }
    setChangingPwd(true)
    const res = await resetPassword(phone, smsCode, newPassword)
    setChangingPwd(false)
    if (res.success) {
      success('密码修改成功')
      completeFirstLogin()
      setNewPassword('')
      setConfirmPwd('')
      setSmsCode('')
      setShowChangePassword(false)
      // 用新密码重新登录
      const relogin = await login(phone, newPassword)
      if (!relogin.success) {
        error('登录失败，请重新登录')
        return
      }
      handleLoginSuccess()
      success('登录成功')
      navigate('/app/workbench', { replace: true })
    } else {
      error(res.message || '修改失败')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-800 to-blue-600 flex flex-col px-6 py-8">
      <div className="mt-12 mb-8 text-center text-white">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-bold">展</div>
        <h1 className="text-2xl font-bold">旺宝 AI 服务商版</h1>
        <p className="text-white/70 text-sm mt-1">旺宝 AI · 移动办公</p>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-xl">
        <div className="flex gap-4 mb-6 border-b border-gray-100">
          <button
            onClick={() => setMode('password')}
            className={cn(
              'pb-2 text-sm font-medium transition-colors border-b-2',
              mode === 'password' ? 'text-primary-600 border-primary-600' : 'text-gray-500 border-transparent'
            )}
          >密码登录</button>
          <button
            onClick={() => setMode('sms')}
            className={cn(
              'pb-2 text-sm font-medium transition-colors border-b-2',
              mode === 'sms' ? 'text-primary-600 border-primary-600' : 'text-gray-500 border-transparent'
            )}
          >短信验证码</button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-3">
            <Smartphone className="w-5 h-5 text-gray-400" />
            <input
              type="tel" inputMode="numeric" maxLength={11}
              placeholder="请输入手机号" value={phone}
              onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
              className="flex-1 bg-transparent text-sm"
            />
          </div>

          {mode === 'password' ? (
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-3">
              <Lock className="w-5 h-5 text-gray-400" />
              <input
                type={showPwd ? 'text' : 'password'}
                placeholder="请输入密码" value={password}
                onChange={e => setPassword(e.target.value)}
                className="flex-1 bg-transparent text-sm"
              />
              <button onClick={() => setShowPwd(!showPwd)} className="text-gray-400">
                {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-3">
              <MessageSquare className="w-5 h-5 text-gray-400" />
              <input
                type="tel" inputMode="numeric" maxLength={6}
                placeholder="请输入验证码" value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                className="flex-1 bg-transparent text-sm"
              />
              <button
                onClick={handleSendCode} disabled={countdown > 0}
                className={cn(
                  'text-xs font-medium whitespace-nowrap px-3 py-1.5 rounded-lg',
                  countdown > 0 ? 'text-gray-400 bg-gray-100' : 'text-primary-600 bg-primary-50'
                )}
              >{countdown > 0 ? `${countdown}s后重发` : '获取验证码'}</button>
            </div>
          )}

          {mode === 'password' && (
            <label className="flex items-center gap-2 cursor-pointer">
              <button
                type="button"
                onClick={() => setRememberPwd(v => !v)}
                className={cn(
                  'w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0',
                  rememberPwd ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 bg-white'
                )}
              >
                {rememberPwd && <Check className="w-3 h-3" />}
              </button>
              <span className="text-xs text-gray-500">记住密码</span>
              <span className="text-xs text-gray-400 ml-auto">当前为演示环境，请勿使用真实密码</span>
            </label>
          )}

          {/* 协议勾选 */}
          <label className="flex items-start gap-2 cursor-pointer">
            <button
              type="button"
              onClick={() => setAgreedToTerms(v => !v)}
              className={cn(
                'w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5',
                agreedToTerms ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 bg-white'
              )}
            >
              {agreedToTerms && <Check className="w-3 h-3" />}
            </button>
            <span className="text-xs text-gray-500 leading-relaxed">
              我已阅读并同意
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setAgreementDetail('service') }}
                className="text-primary-600 underline mx-0.5"
              >《用户协议》</button>
              和
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setAgreementDetail('privacy') }}
                className="text-primary-600 underline mx-0.5"
              >《隐私政策》</button>
            </span>
          </label>

          <button
            onClick={handleSubmit} disabled={loading}
            className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium text-sm active:bg-primary-700 disabled:opacity-60 transition-colors"
          >{loading ? '登录中...' : '登录'}</button>
        </div>

        <div className="mt-4 space-y-2 text-xs">
          <div className="bg-blue-50 rounded-lg px-3 py-2 border border-blue-100">
            <div className="text-blue-700 font-medium mb-1">🆕 首次登录演示</div>
            <div className="text-blue-600">
              手机号：<span className="font-mono font-semibold">13800001003</span>
              &nbsp;&nbsp;密码：<span className="font-mono font-semibold">admin123</span>
            </div>
            <div className="text-blue-500 mt-0.5">首次登录需修改初始密码</div>
          </div>
          <div className="flex items-center justify-between text-gray-500">
            <button onClick={() => navigate('/forgot-password', { state: { phone } })}>忘记密码？</button>
            <span>演示：13800001001 / admin123</span>
          </div>
        </div>
      </div>

      <p className="mt-6 text-center text-white/60 text-xs">旺宝 AI 服务商版 · 智慧移动办公</p>

      {/* 协议详情弹窗 */}
      {agreementDetail && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          <header className="bg-white border-b border-gray-100 flex items-center px-3 h-12 gap-2 flex-shrink-0">
            <button onClick={() => setAgreementDetail(null)} className="p-1 -ml-1 text-gray-700">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-semibold flex-1">
              {agreementDetail === 'privacy' ? '隐私政策' : '用户服务协议'}
            </h1>
            <button onClick={() => setAgreementDetail(null)} className="p-1 text-gray-400">
              <X className="w-5 h-5" />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto px-4 py-4 text-sm leading-relaxed text-gray-700">
            <p className="mb-3 text-xs text-gray-400">版本号：{agreementConfig.version}</p>
            {(agreementDetail === 'privacy' ? privacySections : serviceSections).map(section => (
              <div key={section.title} className="mb-5">
                <h2 className="font-semibold text-gray-900 mb-2">{section.title}</h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="mb-2 text-gray-600">{p}</p>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <AccountSheet
        open={!!loginCandidates && loginCandidates.length > 1}
        candidates={loginCandidates || []}
        onSelect={handleSelectAccount}
        onClose={clearCandidates}
      />

      {/* 首次登录改密码弹窗 */}
      {showChangePassword && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-xl">
            <h3 className="text-base font-semibold mb-1">首次登录 · 修改初始密码</h3>
            <p className="text-sm text-gray-500 mb-4">请修改初始密码后再继续使用</p>

            <div className="mb-3 flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2.5">
              <Smartphone className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-700">{phone}</span>
            </div>

            <div className="space-y-3">
              <input
                type="password" value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="新密码"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
              <input
                type="password" value={confirmPwd}
                onChange={e => setConfirmPwd(e.target.value)}
                placeholder="确认新密码"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
              <div className="flex gap-2">
                <input
                  value={smsCode}
                  onChange={e => setSmsCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="验证码"
                  className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
                />
                <button
                  onClick={async () => {
                    const res = await sendSmsCode(phone)
                    if (res.success) success(res.message || '验证码已发送')
                  }}
                  className="px-3 py-2 rounded-lg bg-primary-50 text-primary-600 text-sm font-medium whitespace-nowrap"
                >获取验证码</button>
              </div>
              <button
                onClick={handleChangePassword} disabled={changingPwd}
                className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700 disabled:opacity-60"
              >{changingPwd ? '修改中...' : '确认修改'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
