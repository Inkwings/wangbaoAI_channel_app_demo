import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Lock, Smartphone, FileText, Shield, LogOut, Trash2, X, ChevronRight, Repeat } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import AccountSheet from '@/components/AccountSheet'

type ModalType = 'password' | 'phone' | 'cancel' | null
type PhoneStep = 'input' | 'confirm'

export default function Settings() {
  const navigate = useNavigate()
  const { user, logout, resetPassword, sendSmsCode, getSwitchCandidates, switchAccount, checkPhoneChange, executePhoneMigration } = useAuth()
  const { success, error } = useToast()

  const [modal, setModal] = useState<ModalType>(null)
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [showSwitchSheet, setShowSwitchSheet] = useState(false)
  const [codeCountdown, setCodeCountdown] = useState(0)

  // 修改手机号多步骤
  const [phoneStep, setPhoneStep] = useState<PhoneStep>('input')
  const [pendingNewPhone, setPendingNewPhone] = useState('')
  const [isNewPhoneRegistered, setIsNewPhoneRegistered] = useState(false)

  const switchCandidates = useMemo(() => getSwitchCandidates(), [getSwitchCandidates])

  const handleSwitchAccount = (candidate: ReturnType<typeof getSwitchCandidates>[number]) => {
    switchAccount(candidate)
    setShowSwitchSheet(false)
    success(`已切换至「${candidate.realName}」`)
  }

  // 验证码倒计时
  useEffect(() => {
    if (codeCountdown <= 0) return
    const timer = setInterval(() => setCodeCountdown(prev => prev - 1), 1000)
    return () => clearInterval(timer)
  }, [codeCountdown])

  const handleSendCode = async () => {
    if (codeCountdown > 0) return
    const res = await sendSmsCode(user?.phone || '')
    if (res.success) {
      success(res.message || '验证码已发送')
      setCodeCountdown(60)
    }
  }

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      error('请输入至少 6 位新密码')
      return
    }
    if (newPassword !== confirmPassword) {
      error('两次输入的密码不一致')
      return
    }
    setLoading(true)
    const res = await resetPassword(user?.phone || '', code, newPassword)
    setLoading(false)
    if (res.success) {
      success(res.message || '密码修改成功')
      setModal(null)
      setCode('')
      setNewPassword('')
      setConfirmPassword('')
    } else {
      error(res.message || '修改失败')
    }
  }

  // 修改手机号 — 步骤1：输入新号码+验证码 → 跳到确认页
  const handlePhoneVerify = async () => {
    if (!/^1[3-9]\d{9}$/.test(newPhone)) {
      error('请输入正确的手机号')
      return
    }
    if (newPhone === user?.phone) {
      error('新手机号不能与原手机号相同')
      return
    }
    if (code !== '123456') {
      error('验证码错误')
      return
    }
    // 调用 checkPhoneChange 验证身份并检测新号状态
    const result = await checkPhoneChange(user?.phone || '', newPhone, code)
    if (!result.success) {
      error(result.message || '验证失败')
      return
    }
    setPendingNewPhone(newPhone)
    setIsNewPhoneRegistered(!!result.isNewPhoneRegistered)
    setPhoneStep('confirm')
  }

  // 修改手机号 — 步骤2：用户确认后执行迁��+退出
  const handlePhoneConfirm = () => {
    executePhoneMigration(user?.phone || '', pendingNewPhone, isNewPhoneRegistered)
    success('手机号修改成功，即将返回登录页')
    setModal(null)
    setPhoneStep('input')
    setPendingNewPhone('')
    setCode('')
    setNewPhone('')
    setTimeout(() => {
      logout()
      navigate('/login', { replace: true })
    }, 1500)
  }

  // 关闭修改手机号弹窗
  const closePhoneModal = () => {
    setModal(null)
    setPhoneStep('input')
    setCode('')
    setNewPhone('')
    setPendingNewPhone('')
  }

  const handleLogout = () => {
    setShowLogoutConfirm(true)
  }

  const confirmLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const menuItems = [
    { icon: Lock, label: '修改密码', action: () => setModal('password') },
    { icon: Smartphone, label: '修改手机号', action: () => setModal('phone') },
  ]

  const infoItems = [
    { icon: Shield, label: '用户服务协议', action: () => navigate('/app/agreements/user-service') },
    { icon: FileText, label: '隐私政策', action: () => navigate('/app/agreements/privacy') },
  ]

  return (
    <div className="min-h-full bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="h-12 flex items-center px-4 gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-semibold">设置</h1>
        </div>
      </header>

      <div className="p-4 space-y-4 pb-24">
        {/* 账号安全 */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">账号安全</div>
          {menuItems.map((item, idx) => (
            <button
              key={item.label}
              onClick={item.action}
              className={cn(
                'w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50',
                idx !== menuItems.length - 1 && 'border-b border-gray-100'
              )}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <item.icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-gray-800">{item.label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          ))}
        </div>

        {/* 关于 */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">关于</div>
          <div className="px-4 py-3 flex items-center justify-between border-b border-gray-100">
            <span className="text-sm text-gray-700">当前版本</span>
            <span className="text-sm text-gray-500">v1.0.0</span>
          </div>
          {infoItems.map((item, idx) => (
            <button
              key={item.label}
              onClick={item.action}
              className={cn(
                'w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50',
                idx !== infoItems.length - 1 && 'border-b border-gray-100'
              )}
            >
              <span className="text-sm font-medium text-gray-800">{item.label}</span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          ))}
        </div>

        {/* 账号设置 */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">账号设置</div>
          <button
            onClick={() => setShowSwitchSheet(true)}
            className="w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50 border-b border-gray-100"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Repeat className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-gray-800">账号切换</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => setModal('cancel')}
            className="w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50 border-b border-gray-100"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
                <Trash2 className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-gray-800">注销账号</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3.5 text-red-600 font-medium active:bg-gray-50"
          >
            <LogOut className="w-4 h-4" /> 退出登录
          </button>
        </div>
      </div>

      {/* 修改密码弹窗 */}
      {modal === 'password' && (
        <Modal title="修改密码" onClose={() => setModal(null)}>
          <div className="space-y-4">
            <Field label="手机号">{user?.phone}</Field>
            <p className="text-xs text-gray-500">向该手机号发送短信验证码以验证身份，修改后该手机号下所有角色账号密码统一更新</p>
            <div className="flex gap-2">
              <input
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="请输入验证码"
                className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
              <button onClick={handleSendCode} disabled={codeCountdown > 0} className={cn('px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap', codeCountdown > 0 ? 'bg-gray-100 text-gray-400' : 'bg-primary-50 text-primary-600')}>
                {codeCountdown > 0 ? `${codeCountdown}s后重发` : '获取验证码'}
              </button>
            </div>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="请输入新密码"
              className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="请再次输入新密码"
              className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
            />
            <button
              onClick={handleChangePassword}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700 disabled:opacity-60"
            >
              {loading ? '保存中...' : '确认修改'}
            </button>
          </div>
        </Modal>
      )}

      {/* 修改手机号弹窗 */}
      {modal === 'phone' && phoneStep === 'input' && (
        <Modal title="修改手机号" onClose={closePhoneModal}>
          <div className="space-y-4">
            <Field label="原手机号">{user?.phone}</Field>
            <Field label="新手机号">
              <input
                value={newPhone}
                onChange={e => setNewPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                placeholder="请输入新手机号"
                className="w-full bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
            </Field>
            <p className="text-xs text-gray-500">将向原手机号发送短信验证码以验证身份</p>
            <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-600 leading-relaxed">
              💡 已注册手机号演示：输入 <span className="font-mono font-semibold">13800001003</span> 可体验「已有账号」合并场景
            </div>
            <div className="flex gap-2">
              <input
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="请输入验证码"
                className="flex-1 bg-gray-50 rounded-lg px-3 py-2.5 text-sm"
              />
              <button onClick={() => handleSendCode()} disabled={codeCountdown > 0} className={cn('px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap', codeCountdown > 0 ? 'bg-gray-100 text-gray-400' : 'bg-primary-50 text-primary-600')}>
                {codeCountdown > 0 ? `${codeCountdown}s后重发` : '获取验证码'}
              </button>
            </div>
            <button
              onClick={handlePhoneVerify}
              className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
            >
              下一步
            </button>
          </div>
        </Modal>
      )}

      {/* 修改手机号 — 确认页 */}
      {modal === 'phone' && phoneStep === 'confirm' && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => { setPhoneStep('input'); setPendingNewPhone(''); setIsNewPhoneRegistered(false) }}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-5" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-gray-900 mb-2">确认修改手机号</h3>
            <div className="flex items-center justify-center gap-3 py-3 mb-3">
              <span className="text-lg text-gray-900 font-mono">{user?.phone}</span>
              <span className="text-gray-400">→</span>
              <span className="text-lg text-primary-600 font-mono">{pendingNewPhone}</span>
            </div>
            {isNewPhoneRegistered ? (
              <div className="rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-700 leading-relaxed mb-4">
                <span className="font-mono font-semibold">{pendingNewPhone}</span> 已有旺宝服务商账号。确认修改后会将 <span className="font-mono font-semibold">{user?.phone}</span> 关联的主体角色账号迁移到新手机号下，登录密码与新手机号密码保持一致。
              </div>
            ) : (
              <div className="rounded-lg bg-blue-50 px-3 py-2.5 text-xs text-blue-700 leading-relaxed mb-4">
                该手机号未注册旺宝服务商账号。修改成功后，初始登录密码为新手机号后 6 位。
              </div>
            )}
            <p className="text-xs text-gray-500 mb-4">修改成功后您将被强制退出登录，请使用新手机号重新登录。</p>
            <div className="flex gap-3">
              <button
                onClick={() => { setPhoneStep('input'); setPendingNewPhone(''); setIsNewPhoneRegistered(false) }}
                className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium active:bg-gray-200"
              >
                取消
              </button>
              <button
                onClick={handlePhoneConfirm}
                className="flex-1 py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
              >
                确认修改
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 注销账号弹窗 */}
      {modal === 'cancel' && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setModal(null)}>
          <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-red-600">注销账号</h3>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <p className="text-sm text-gray-700 mb-6">注销账号需要人工审核，请联系客服处理。</p>
            <button
              onClick={() => setModal(null)}
              className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium active:bg-primary-700"
            >
              知道了
            </button>
          </div>
        </div>
      )}

      {/* 退出登录确认弹窗 */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setShowLogoutConfirm(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-5" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-gray-900 mb-2">退出登录</h3>
            <p className="text-sm text-gray-500 mb-6">确定要退出当前账号吗？</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium active:bg-gray-200"
              >
                取消
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-medium active:bg-red-700"
              >
                退出登录
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 账号切换弹窗 */}
      <AccountSheet
        candidates={switchCandidates}
        open={showSwitchSheet && switchCandidates.length > 0}
        onSelect={handleSwitchAccount}
        onClose={() => setShowSwitchSheet(false)}
      />
    </div>
  )
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={onClose}>
      <div className="bg-white rounded-t-2xl w-full p-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold">{title}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-gray-500 mb-1.5 block">{label}</label>
      <div className="text-sm text-gray-900">{children}</div>
    </div>
  )
}
