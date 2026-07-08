import { useMemo } from 'react'
import { useAuth } from './useAuth'
import { useTeam } from './useTeam'
import { useRoles } from './useRoles'
import type { WorkbenchModuleKey, WorkbenchModuleConfig } from '@/types'
import { ALL_WORKBENCH_MODULES } from '@/types'

export interface WorkbenchConfig {
  /** 最终可见模块及顺序 */
  visibleModules: WorkbenchModuleKey[]
  /** 各模块是否可见（三层 AND 结果） */
  moduleVisible: WorkbenchModuleConfig
  /** 被上层（服务商池/角色）阻止的模块，不计个人偏好 */
  blockedByAdmin: WorkbenchModuleConfig
}

/**
 * 计算当前用户最终可见的工作台模块及顺序
 * 三级合并：服务商池 ∩ 角色配置 ∩ 个人偏好
 */
export function useWorkbenchConfig(): WorkbenchConfig {
  const { user } = useAuth()
  const { serviceProviders, teamMembers } = useTeam()
  const { roles } = useRoles()

  return useMemo(() => {
    // 1. 服务商池
    const provider = serviceProviders.find(p => p.id === user?.serviceProviderId)
    const poolConfig = provider?.workbenchModules

    // 2. 角色配置（取当前用户所有角色中最宽松的）
    const userRoles = (user?.roles || [])
    const roleConfigs = userRoles
      .map(code => roles.find(r => r.code === code))
      .filter(Boolean)
    const roleConfig: WorkbenchModuleConfig | undefined =
      roleConfigs.length > 0
        ? roleConfigs.reduce((acc, r) => {
            const cfg = r!.workbenchModules
            if (!cfg) return acc // 未配置角色 → 不限制
            for (const k of ALL_WORKBENCH_MODULES) {
              if (cfg[k] === false) acc[k] = false
            }
            return acc
          }, {} as WorkbenchModuleConfig)
        : undefined

    // 3. 个人偏好
    const member = teamMembers.find(m => m.id === user?.id)
    const userConfig = member?.workbenchModules

    // 4. 个人排序偏好
    const userOrder = member?.workbenchOrder || user?.workbenchOrder

    // 计算最终可见性：三层 AND
    const moduleVisible: WorkbenchModuleConfig = {} as WorkbenchModuleConfig
    // 仅两层 AND（不计个人偏好），用于区分"用户自己关的"和"管理员禁的"
    const blockedByAdmin: WorkbenchModuleConfig = {} as WorkbenchModuleConfig
    for (const key of ALL_WORKBENCH_MODULES) {
      const inPool = !poolConfig || poolConfig[key] !== false
      const inRole = !roleConfig || roleConfig[key] !== false
      const inUser = !userConfig || userConfig[key] !== false
      moduleVisible[key] = inPool && inRole && inUser
      blockedByAdmin[key] = !(inPool && inRole)  // 管理员阻止 = 服务商池或角色层禁止
    }

    // 排序：优先用个人排序，否则用默认顺序
    const order = userOrder && userOrder.length > 0
      ? userOrder
      : ALL_WORKBENCH_MODULES

    const visibleModules = order.filter(k => moduleVisible[k])

    return { visibleModules, moduleVisible, blockedByAdmin }
  }, [user, serviceProviders, teamMembers, roles])
}
