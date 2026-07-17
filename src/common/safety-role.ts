/** role_type：1 主要负责人 / 2 安全总监 / 3 安全员 */

export function parseSafetyRoleTypes(roleType: unknown): number[] {
  if (Array.isArray(roleType)) return roleType.map(Number).filter((n) => !Number.isNaN(n))
  if (typeof roleType === 'number' && !Number.isNaN(roleType)) return [roleType]
  return []
}

/** 物业端角色为安全员（不含主要负责人/安全总监） */
export function isSafetyOfficerRole(roleType: unknown): boolean {
  const roles = parseSafetyRoleTypes(roleType)
  return roles.includes(3) && !roles.some((r) => r === 1 || r === 2)
}

export type SafetyTodoModule = 'daily' | 'weekly' | 'monthly'

/** 安全员仅可查看日管控相关任务 */
export function getSafetyTodoModules(roleType: unknown): SafetyTodoModule[] {
  return isSafetyOfficerRole(roleType) ? ['daily'] : ['daily', 'weekly', 'monthly']
}
