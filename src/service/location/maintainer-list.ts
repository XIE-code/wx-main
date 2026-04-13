import { maintainerListApi } from '@/common/api'
import { http } from '@/utils/http'

export type IMaintainerListParams = {
  group_id?: number
  company_id?: number
  /** 姓名/手机号/账号模糊搜索 */
  keyword?: string
  /** 不传或空=仅维保员(1)；0 或 all=全部等级；其它传具体数字 */
  level?: string
  page?: number
  limit?: number
}

/** 接口 list 单项（camelCase 为 convertSnakeToCamel 后命名） */
export type IMaintainerListItem = {
  relationId?: number
  userId?: number
  realname?: string
  phone?: string
  userName?: string
  level?: number
  groupId?: number
  groupName?: string
  companyId?: number
  companyName?: string
}

export type IMaintainerListResponse = {
  list: IMaintainerListItem[]
  count: number
}

export function postMaintainerList(params: IMaintainerListParams = {}) {
  const data: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
  }
  if (params.group_id != null && params.group_id > 0) data.group_id = params.group_id
  if (params.company_id != null && params.company_id > 0) data.company_id = params.company_id
  if (params.keyword != null && params.keyword.trim() !== '') data.keyword = params.keyword.trim()
  if (params.level != null && params.level !== '') data.level = params.level

  return http.post<IMaintainerListResponse>(maintainerListApi, data)
}
