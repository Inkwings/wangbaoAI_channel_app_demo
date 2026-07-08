import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Store, ChevronRight, ChevronDown, Check, X, SlidersHorizontal, Calendar, RotateCcw, ArrowUp } from 'lucide-react'
import { useMerchantContext } from '@/hooks/useMerchants'
import { useAuth } from '@/hooks/useAuth'
import { useTeam } from '@/hooks/useTeam'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import type { Merchant } from '@/types'

// ───────── 类型 ─────────
type StatusFilter = 'all' | 'active' | 'inactive'
type OperatorFilter = 'all' | string
type TimePreset = 'all' | 'today' | 'week' | 'month' | 'custom'

// ───────── 常量 ─────────
const timePresetOptions: { value: TimePreset; label: string }[] = [
  { value: 'all', label: '全部时间' },
  { value: 'today', label: '今日' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
  { value: 'custom', label: '自定义' },
]

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'active', label: '启用' },
  { value: 'inactive', label: '停用' },
]

// ───────── 工具函数 ─────────
function todayStr() { return new Date().toISOString().slice(0, 10) }
function weekAgo() { const d = new Date(); d.setDate(d.getDate() - 7); return d.toISOString().slice(0, 10) }
function monthAgo() { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 10) }
function maxCustomAgo() { const d = new Date(); d.setMonth(d.getMonth() - 6); return d.toISOString().slice(0, 10) }

function isInDateRange(dateStr: string, start: string, end: string) {
  const d = dateStr.slice(0, 10)
  return d >= start && d <= end
}

function getTimeRange(preset: TimePreset): { start: string; end: string } | null {
  const today = todayStr()
  switch (preset) {
    case 'today': return { start: today, end: today }
    case 'week': return { start: weekAgo(), end: today }
    case 'month': return { start: monthAgo(), end: today }
    default: return null
  }
}

// ───────── 组件 ─────────
export default function MerchantCenter() {
  const navigate = useNavigate()
  const { info } = useToast()
  const { merchants } = useMerchantContext()
  const { user } = useAuth()
  const { teamMembers, serviceProviders, currentProviderId } = useTeam()

  // ─── 下级服务商（用于跨级筛选） ───
  const subProviders = useMemo(() =>
    serviceProviders.filter(p => p.parentId === currentProviderId),
    [serviceProviders, currentProviderId]
  )

  // ─── 状态 ───
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [operatorFilter, setOperatorFilter] = useState<OperatorFilter>('all')
  const [spFilter, setSpFilter] = useState<string[]>([])
  const [timePreset, setTimePreset] = useState<TimePreset>('all')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  // 折叠面板 + 下拉
  const [showFilters, setShowFilters] = useState(false)
  const [showNetworkSheet, setShowNetworkSheet] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const toggleDropdown = (name: string) => setOpenDropdown(prev => prev === name ? null : name)
  const closeDropdown = () => setOpenDropdown(null)
  // 回到顶部
  const [showBackTop, setShowBackTop] = useState(false)
  const pageTopRef = useRef<HTMLDivElement>(null)
  const filterRef = useRef<HTMLDivElement>(null)

  // 服务商下拉内搜索
  const [spSearchKeyword, setSpSearchKeyword] = useState('')

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) closeDropdown()
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // ─── 时间范围 ───
  const timeRange = useMemo(() => {
    if (timePreset === 'custom') {
      if (!customStart || !customEnd) return null
      return { start: customStart, end: customEnd }
    }
    return getTimeRange(timePreset)
  }, [timePreset, customStart, customEnd])

  // ─── 创建人员筛选 ───
  const operatorOptions = useMemo(() => {
    const map = new Map<string, string>()
    teamMembers.filter(tm => tm.serviceProviderId === currentProviderId).forEach(tm => map.set(tm.id, tm.realName))
    const subIds = subProviders.map(p => p.id)
    teamMembers.filter(tm => subIds.includes(tm.serviceProviderId)).forEach(tm => {
      const sp = serviceProviders.find(p => p.id === tm.serviceProviderId)
      map.set(tm.id, `${sp?.name || tm.serviceProviderId}-${tm.realName}`)
    })
    return [{ value: 'all' as OperatorFilter, label: '全部' }, ...Array.from(map.entries()).map(([id, name]) => ({ value: id as OperatorFilter, label: name }))]
  }, [teamMembers, currentProviderId, subProviders, serviceProviders])

  // ─── 服务商选项（含搜索过滤） ───
  const allSpOptions = useMemo(() => {
    const list = serviceProviders.filter(p =>
      p.id === currentProviderId || p.parentId === currentProviderId
    )
    return list.map(p => ({ value: p.id, label: p.name }))
  }, [serviceProviders, currentProviderId])

  const filteredSpOptions = useMemo(() => {
    if (!spSearchKeyword) return allSpOptions
    const kw = spSearchKeyword.trim().toLowerCase()
    return allSpOptions.filter(o =>
      o.label.toLowerCase().includes(kw) || o.value.toLowerCase().includes(kw)
    )
  }, [allSpOptions, spSearchKeyword])

  // ─── 创建人员显示 ───
  // 规则：若创建人员所属服务商与当前登录用户的服务商不同（跨级），显示「服务商名-姓名」；同级仅显示姓名
  function getCreatorDisplay(m: Merchant): string {
    if (m.creatorId) {
      // 优先使用存储的 creatorName，省去查表
      if (m.creatorName) return m.creatorName
      const tm = teamMembers.find(t => t.id === m.creatorId)
      if (tm) {
        if (tm.serviceProviderId !== user?.serviceProviderId) {
          const sp = serviceProviders.find(p => p.id === tm.serviceProviderId)
          return `${sp?.name || tm.serviceProviderId}-${tm.realName}`
        }
        return tm.realName
      }
    }
    return '-'
  }

  // ─── 过滤 ───
  const filtered = useMemo(() => {
    const sorted = [...merchants].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    return sorted.filter(m => {
      // 服务商过滤：默认显示本级服务商下的所有商户
      if (m.serviceProviderId !== user?.serviceProviderId) return false
      // 状态
      if (statusFilter !== 'all' && m.status !== statusFilter) return false
      // 创建人员筛选
      if (operatorFilter !== 'all' && m.creatorId !== operatorFilter) return false
      // 服务商（多选）
      if (spFilter.length > 0 && !spFilter.includes(m.serviceProviderId)) return false
      // 时间
      if (timeRange) {
        if (!isInDateRange(m.createdAt, timeRange.start, timeRange.end)) return false
      }
      // 关键词
      if (!keyword) return true
      const k = keyword.trim()
      return m.name.includes(k) || m.id.toLowerCase().includes(k.toLowerCase()) || m.contactPhone.includes(k)
    })
  }, [merchants, keyword, statusFilter, operatorFilter, spFilter, timeRange, user])

  // ─── 重置所有筛选 ───
  const handleReset = () => {
    setKeyword('')
    setStatusFilter('all')
    setOperatorFilter('all')
    setSpFilter([])
    setTimePreset('all')
    setCustomStart('')
    setCustomEnd('')
    setSpSearchKeyword('')
    closeDropdown()
  }

  // ─── 是否有激活的筛选 ───
  const hasActiveFilters = statusFilter !== 'all' || operatorFilter !== 'all' || spFilter.length > 0 || timePreset !== 'all' || !!keyword

  const handleNetwork = (type: string) => { setShowNetworkSheet(false); info(`${type}功能开发中`) }

  useEffect(() => {
    // MobileLayout 的 <main> 是滚动容器，window scroll 不会触发
    // 用 IntersectionObserver 检测顶部区域是否滚出视口
    const el = pageTopRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setShowBackTop(!entry.isIntersecting),
      { threshold: 0, rootMargin: '0px 0px 0px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleBackTop = () => {
    // MobileLayout 的 <main> 是实际滚动容器
    const main = document.querySelector('main')
    if (main) {
      main.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div ref={filterRef}>
      {/* ===== 顶部操作栏 ===== */}
      <div className="bg-white border-b border-gray-100" ref={pageTopRef}>
        <div className="px-4 py-3 space-y-3">
          {/* 搜索框 */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text" placeholder="搜索商户名称 / 手机号 / ID"
              value={keyword} onChange={e => setKeyword(e.target.value)}
              className="flex-1 bg-transparent text-sm"
            />
            {keyword && (
              <button onClick={() => setKeyword('')} className="p-0.5 text-gray-400"><X className="w-4 h-4" /></button>
            )}
          </div>

          {/* 操作按钮行（紧凑） */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/app/merchants/register')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-600 text-white text-sm font-medium active:bg-primary-700"
            >
              <Plus className="w-4 h-4" />新增商户
            </button>
            <button
              onClick={() => setShowNetworkSheet(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-primary-600 text-primary-600 text-sm font-medium active:bg-primary-50"
            >
              <Store className="w-4 h-4" />商户入网
            </button>
            <div className="flex-1" />
            <button
              onClick={() => setShowFilters(v => !v)}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border transition-colors',
                showFilters || hasActiveFilters
                  ? 'bg-primary-50 border-primary-200 text-primary-600'
                  : 'bg-white border-gray-200 text-gray-500'
              )}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              筛选
            </button>
            {hasActiveFilters && (
              <button
                onClick={handleReset}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-gray-100 text-gray-500 border border-gray-200 active:bg-gray-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置
              </button>
            )}
          </div>

          {/* 展开的筛选面板 */}
          {showFilters && (
            <div className="space-y-2 pt-1">
              {/* 第一行：状态 + 时间 */}
              <div className="grid grid-cols-2 gap-2">
                <DropdownButton
                  label="商户状态" value={statusOptions.find(o => o.value === statusFilter)?.label || '全部状态'}
                  open={openDropdown === 'status'} onToggle={() => toggleDropdown('status')}
                >
                  {statusOptions.map(o => (
                    <DropdownItem key={o.value} selected={statusFilter === o.value}
                      onClick={() => { setStatusFilter(o.value); closeDropdown() }}>{o.label}</DropdownItem>
                  ))}
                </DropdownButton>
                <DropdownButton
                  label="创建时间" value={timePresetOptions.find(o => o.value === timePreset)?.label || '全部时间'}
                  open={openDropdown === 'time'} onToggle={() => toggleDropdown('time')}
                >
                  {timePresetOptions.map(o => (
                    <DropdownItem key={o.value} selected={timePreset === o.value}
                      onClick={() => { setTimePreset(o.value); closeDropdown() }}>{o.label}</DropdownItem>
                  ))}
                </DropdownButton>
              </div>

              {/* 第二行：创建人员 + 服务商 */}
                <div className="grid grid-cols-2 gap-2">
                  <DropdownButton
                    label="创建人员" value={operatorOptions.find(o => o.value === operatorFilter)?.label || '全部'}
                    open={openDropdown === 'operator'} onToggle={() => toggleDropdown('operator')}
                  >
                    <div className="max-h-48 overflow-y-auto">
                      {operatorOptions.map(o => (
                        <DropdownItem key={o.value} selected={operatorFilter === o.value}
                          onClick={() => { setOperatorFilter(o.value); closeDropdown() }}>{o.label}</DropdownItem>
                      ))}
                    </div>
                  </DropdownButton>
                  <SearchableDropdownButton
                    label="所属服务商"
                    value={spFilter.length === 0 ? '全部' : `${spFilter.length} 个已选`}
                    open={openDropdown === 'sp'} onToggle={() => { toggleDropdown('sp'); setSpSearchKeyword('') }}
                    searchValue={spSearchKeyword}
                      onSearchChange={setSpSearchKeyword}
                      searchPlaceholder="搜索服务商名称 / ID"
                    >
                      <div className="max-h-48 overflow-y-auto">
                        <DropdownItem
                          selected={spFilter.length === 0}
                          onClick={() => { setSpFilter([]); closeDropdown() }}
                        >全部</DropdownItem>
                        {filteredSpOptions.map(o => (
                          <MultiDropdownItem
                            key={o.value}
                            selected={spFilter.includes(o.value)}
                            onClick={() => {
                              setSpFilter(prev =>
                                prev.includes(o.value) ? prev.filter(v => v !== o.value) : [...prev, o.value]
                              )
                            }}
                          >{o.label}</MultiDropdownItem>
                        ))}
                        {filteredSpOptions.length === 0 && (
                          <div className="px-3 py-3 text-xs text-gray-400 text-center">无匹配结果</div>
                        )}
                      </div>
                    </SearchableDropdownButton>
                </div>

              {/* 自定义时间范围 */}
              {timePreset === 'custom' && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="date" value={customStart} min={maxCustomAgo()} max={todayStr()}
                    onChange={e => setCustomStart(e.target.value)}
                    className="flex-1 bg-gray-50 rounded-lg px-2 py-1.5 text-xs"
                  />
                  <span className="text-gray-400 text-xs">至</span>
                  <input
                    type="date" value={customEnd} min={customStart || maxCustomAgo()} max={todayStr()}
                    onChange={e => setCustomEnd(e.target.value)}
                    className="flex-1 bg-gray-50 rounded-lg px-2 py-1.5 text-xs"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ===== 总计 ===== */}
      <div className="px-4 py-2 text-xs text-gray-400 bg-gray-50 border-b border-gray-100">
        共 <span className="text-gray-700 font-medium">{filtered.length}</span> 个商户
      </div>

      {/* ===== 商户列表 ===== */}
      <div className="p-4 space-y-3">
        {filtered.map(m => (
          <div
            key={m.id}
            onClick={() => navigate(`/app/merchants/${m.id}`)}
            className="bg-white rounded-xl p-4 border border-gray-100 active:bg-gray-50"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="font-semibold text-gray-900">{m.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">{m.id}</div>
              </div>
              <span className={cn('text-xs px-2 py-0.5 rounded-full', m.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}>
                {m.status === 'active' ? '启用' : '停用'}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
              <span className="flex items-center gap-1">
                <Store className="w-3.5 h-3.5" /> {m.stores.length} 家门店
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-gray-400">联系人：{m.contactPerson} {m.contactPhone}</span>
                <div className="text-[11px] text-gray-400">
                  创建人员：{getCreatorDisplay(m)} · 创建时间：{m.createdAt}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300" />
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400 text-sm">暂无商户</div>
        )}
      </div>

      {/* ===== 入网方式弹窗 ===== */}
      {showNetworkSheet && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40" onClick={() => setShowNetworkSheet(false)}>
          <div className="w-full bg-white rounded-t-2xl p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">选择入网方式</h3>
              <button onClick={() => setShowNetworkSheet(false)} className="p-1"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-3">
              {['间联进件', '支付宝直连进件', '微信直连进件'].map(name => (
                <button key={name} onClick={() => handleNetwork(name)}
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-gray-50 active:bg-gray-100">
                  <span className="font-medium text-gray-900">{name}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===== 回到顶部 ===== */}
      {showBackTop && (
        <button
          onClick={handleBackTop}
          className="fixed right-4 bottom-32 w-10 h-10 rounded-full bg-primary-600 text-white shadow-lg flex items-center justify-center z-40 active:bg-primary-700"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  )
}

// ───────── 子组件 ─────────

function DropdownButton({ label, value, open, onToggle, children }: {
  label: string; value: string; open: boolean; onToggle: () => void; children: React.ReactNode
}) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-1 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm text-gray-700 active:bg-gray-100"
      >
        <span className="truncate text-[12px]">{label}：{value}</span>
        <ChevronDown className={cn('w-3.5 h-3.5 text-gray-400 transition-transform shrink-0', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg border border-gray-100 shadow-lg z-30 py-1 max-h-60 overflow-y-auto">
          {children}
        </div>
      )}
    </div>
  )
}

function SearchableDropdownButton({ label, value, open, onToggle, searchValue, onSearchChange, searchPlaceholder, children }: {
  label: string; value: string; open: boolean; onToggle: () => void
  searchValue: string; onSearchChange: (v: string) => void; searchPlaceholder: string
  children: React.ReactNode
}) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-1 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm text-gray-700 active:bg-gray-100"
      >
        <span className="truncate text-[12px]">{label}：{value}</span>
        <ChevronDown className={cn('w-3.5 h-3.5 text-gray-400 transition-transform shrink-0', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg border border-gray-100 shadow-lg z-30 py-2">
          <div className="px-3 pb-2">
            <input
              type="text"
              value={searchValue}
              onChange={e => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-gray-50 rounded-lg px-2 py-1.5 text-xs"
              onClick={e => e.stopPropagation()}
            />
          </div>
          <div className="max-h-48 overflow-y-auto border-t border-gray-50">
            {children}
          </div>
        </div>
      )}
    </div>
  )
}

function DropdownItem({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={cn('w-full flex items-center justify-between px-3 py-2 text-xs', selected ? 'text-primary-600 bg-primary-50' : 'text-gray-700 hover:bg-gray-50')}>
      {children}
      {selected && <Check className="w-3.5 h-3.5" />}
    </button>
  )
}

function MultiDropdownItem({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50">
      <span className={cn('w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors',
        selected ? 'bg-primary-600 border-primary-600 text-white' : 'border-gray-300 bg-white'
      )}>
        {selected && <Check className="w-3 h-3" />}
      </span>
      {children}
    </button>
  )
}
