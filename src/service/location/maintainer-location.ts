import { maintainerLocationApi } from '@/common/api'
import { http } from '@/utils/http'

/** 维保人员位置上报（与 ele_user.user_id 一致） */
export type MaintainerLocationPayload = {
  user_id: number
  longitude: number
  latitude: number
}

export function postMaintainerLocation(payload: MaintainerLocationPayload) {
  return http.post<unknown>(maintainerLocationApi, payload)
}
