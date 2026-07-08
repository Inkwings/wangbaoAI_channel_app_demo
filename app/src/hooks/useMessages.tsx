import { useState, useMemo, useCallback, createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { mockMessages } from '@/lib/mock-data'
import type { Message, MessageType } from '@/types'

interface MessagesContextValue {
  messages: Message[]
  unreadCount: number
  messagesByType: Record<MessageType, Message[]>
  markAsRead: (id: string) => void
  markTypeAsRead: (type: MessageType) => void
  markAllAsRead: () => void
  getMessageById: (id: string) => Message | undefined
}

const MessagesContext = createContext<MessagesContextValue | null>(null)

export function MessagesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [readIds, setReadIds] = useState<Set<string>>(new Set())

  const messages: Message[] = useMemo(() => {
    if (!user) return []
    return mockMessages
      .filter(m => m.serviceProviderId === user.serviceProviderId)
      .map(m => ({ ...m, isRead: readIds.has(m.id) }))
  }, [user, readIds])

  const unreadCount = useMemo(() => messages.filter(m => !m.isRead).length, [messages])

  const messagesByType = useMemo(() => {
    const groups: Record<MessageType, Message[]> = {
      feature: [],
      risk: [],
      platform: [],
      ai_expire: [],
    }
    messages.forEach(m => {
      groups[m.type].push(m)
    })
    return groups
  }, [messages])

  const markAsRead = useCallback((id: string) => {
    setReadIds(prev => new Set(prev).add(id))
  }, [])

  const markTypeAsRead = useCallback((type: MessageType) => {
    const typeIds = mockMessages
      .filter(m => m.type === type && m.serviceProviderId === user?.serviceProviderId)
      .map(m => m.id)
    setReadIds(prev => {
      const next = new Set(prev)
      typeIds.forEach(id => next.add(id))
      return next
    })
  }, [user])

  const markAllAsRead = useCallback(() => {
    setReadIds(prev => {
      const allIds = mockMessages
        .filter(m => m.serviceProviderId === user?.serviceProviderId)
        .map(m => m.id)
      const next = new Set(prev)
      allIds.forEach(id => next.add(id))
      return next
    })
  }, [user])

  const getMessageById = useCallback(
    (id: string) => messages.find(m => m.id === id),
    [messages]
  )

  const value = useMemo(() => ({
    messages, unreadCount, messagesByType,
    markAsRead, markTypeAsRead, markAllAsRead, getMessageById,
  }), [messages, unreadCount, messagesByType, markAsRead, markTypeAsRead, markAllAsRead, getMessageById])

  return (
    <MessagesContext.Provider value={value}>
      {children}
    </MessagesContext.Provider>
  )
}

export function useMessages(): MessagesContextValue {
  const ctx = useContext(MessagesContext)
  if (!ctx) throw new Error('useMessages must be used within MessagesProvider')
  return ctx
}
