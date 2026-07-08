import { useState, useMemo, useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { mockTodos } from '@/lib/mock-data'
import type { Todo, TodoType, TodoStatus } from '@/types'

const typeLabelMap: Record<TodoType, string> = {
  merchant_reject: '商户入网驳回',
  risk_control: '风控违规工单',
  device_repair: '设备售后维修',
  certificate_expire: '证件临期更新',
  provider_audit: '服务商入驻审批',
}

export function useTodos() {
  const { user } = useAuth()
  const [statusOverrides, setStatusOverrides] = useState<Record<string, TodoStatus>>({})

  const todos: Todo[] = useMemo(() => {
    if (!user) return []
    return mockTodos
      .filter(
        t => t.serviceProviderId === user.serviceProviderId
          && (t.status === 'pending' || t.status === 'processing')
      )
      .map(t => ({
        ...t,
        status: statusOverrides[t.id] ?? t.status,
      }))
  }, [user, statusOverrides])

  const pendingCount = useMemo(() => todos.filter(t => t.status === 'pending').length, [todos])

  const todosByType = useMemo(() => {
    const groups: Record<TodoType, Todo[]> = {
      merchant_reject: [],
      risk_control: [],
      device_repair: [],
      certificate_expire: [],
      provider_audit: [],
    }
    todos.forEach(t => {
      groups[t.type].push(t)
    })
    return groups
  }, [todos])

  const typeCounts = useMemo(() => {
    const counts: Record<TodoType, number> = {
      merchant_reject: 0,
      risk_control: 0,
      device_repair: 0,
      certificate_expire: 0,
      provider_audit: 0,
    }
    todos.forEach(t => {
      if (t.status === 'pending') counts[t.type]++
    })
    return counts
  }, [todos])

  const getTodoById = useCallback((id: string) => todos.find(t => t.id === id), [todos])

  const markAsProcessing = useCallback((id: string) => {
    setStatusOverrides(prev => ({ ...prev, [id]: 'processing' }))
  }, [])

  const markAsDone = useCallback((id: string) => {
    setStatusOverrides(prev => ({ ...prev, [id]: 'done' }))
  }, [])

  return {
    todos,
    pendingCount,
    todosByType,
    typeCounts,
    typeLabelMap,
    getTodoById,
    markAsProcessing,
    markAsDone,
  }
}
