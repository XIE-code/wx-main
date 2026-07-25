import {
  safetyDailyDashboardApi,
  safetyActiveChecklistApi,
  safetySaveDailyApi,
  safetySubmitDailyApi,
  safetyGetDailyDetailApi,
} from '@/common/api'
import { http } from '@/utils/http'
import type {
  IDailyDashboardParams,
  IDailyDashboardResponse,
  IActiveChecklistParams,
  IActiveChecklistResponse,
  IDailyDetailParams,
  IDailyDetailResponse,
  ISaveDailyDraftParams,
  ISaveDailyDraftResponse,
  ISubmitDailyParams,
  ISubmitDailyResponse,
} from './type'

/** 日管控看板（绑定电梯） */
export const postDailyDashboard = (params?: IDailyDashboardParams) => {
  const data: Record<string, string> = {}
  if (params?.checkDate) data.check_date = params.checkDate
  return http.post<IDailyDashboardResponse>(safetyDailyDashboardApi, data)
}

/** 获取生效中的日管控清单 */
export const postActiveChecklist = (params?: IActiveChecklistParams) => {
  const body: Record<string, unknown> = {
    template_code: params?.templateCode ?? 'daily_check',
  }
  if (params?.companyId) body.company_id = params.companyId
  return http.post<IActiveChecklistResponse>(safetyActiveChecklistApi, body)
}

/** 日检记录详情（已提交查看） */
export const postGetDailyDetail = (params: IDailyDetailParams) => {
  return http.post<IDailyDetailResponse>(safetyGetDailyDetailApi, { id: params.id })
}

/** 保存日检草稿 */
export const postSaveDailyDraft = (params: ISaveDailyDraftParams) => {
  const body: Record<string, unknown> = {
    elevator_id: params.elevatorId,
    check_date: params.checkDate,
  }
  if (params.id) body.id = params.id
  if (params.items?.length) body.items = params.items
  return http.post<ISaveDailyDraftResponse>(safetySaveDailyApi, body)
}

/** 提交日检记录 */
export const postSubmitDaily = (params: ISubmitDailyParams) => {
  const body: Record<string, unknown> = {
    elevator_id: params.elevatorId,
    check_date: params.checkDate,
    items: params.items,
    overall_result: params.overallResult,
    checkin_photo_url: params.checkinPhotoUrl,
  }
  if (params.id) body.id = params.id
  if (params.forceStop === 1) body.force_stop = 1
  if (params.inspectorSignUrl) body.inspector_sign_url = params.inspectorSignUrl
  if (params.directorSignUrl) body.director_sign_url = params.directorSignUrl
  return http.post<ISubmitDailyResponse>(safetySubmitDailyApi, body)
}
