import { maintainerRealtimeLocationsApi } from '@/common/api'
import { http } from '@/utils/http'

export type IMaintainerRealtimeParams = {
  group_id?: number
  company_id?: number
  keyword?: string
  /** 与 maintainer_list 一致：不传/空=L1；0 或 all=全部；其它为数字 */
  level?: string
  user_id?: number
  /** 只返回 record_time 在距今 N 秒内的点；0 或不传表示不筛选 */
  stale_seconds?: number
}

/** realtime_locations 返回的单条（camelCase） */
export type IMaintainerRealtimeItem = {
  logId?: number
  userId?: number
  longitude?: number | string
  latitude?: number | string
  /** Unix 时间戳，一般为秒 */
  recordTime?: number | string
  addTime?: number | string
  realname?: string
  phone?: string
  userName?: string
}

export type IMaintainerRealtimeResponse = {
  list: IMaintainerRealtimeItem[]
  count?: number
}

export function postMaintainerRealtimeLocations(params: IMaintainerRealtimeParams = {}) {
  const data: Record<string, string | number> = {}
  if (params.group_id != null && params.group_id > 0) data.group_id = params.group_id
  if (params.company_id != null && params.company_id > 0) data.company_id = params.company_id
  if (params.keyword != null && params.keyword.trim() !== '') data.keyword = params.keyword.trim()
  if (params.level != null && params.level !== '') data.level = params.level
  if (params.user_id != null && params.user_id > 0) data.user_id = params.user_id
  if (params.stale_seconds != null && params.stale_seconds > 0)
    data.stale_seconds = params.stale_seconds

  return http.post<IMaintainerRealtimeResponse>(maintainerRealtimeLocationsApi, data)
}
