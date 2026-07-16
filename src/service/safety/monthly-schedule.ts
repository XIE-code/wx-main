import {
  safetyMonthlyScheduleListApi,
  safetyMonthlyScheduleDetailApi,
  safetyMonthlyScheduleCreateDraftApi,
  safetyMonthlyScheduleAutoFillApi,
  safetyMonthlyScheduleSaveApi,
  safetyMonthlyScheduleSubmitApi,
  safetyMonthlySchedulePrincipalSignApi,
  safetyMonthlyScheduleExportApi,
  safetyMonthlyScheduleRemindersApi,
} from '@/common/api'
import { http } from '@/utils/http'
import type {
  IMonthlyCreateDraftParams,
  IMonthlyCreateDraftResponse,
  IMonthlyExportResponse,
  IMonthlyMeetingDetailParams,
  IMonthlyMeetingDetailResponse,
  IMonthlyMeetingListParams,
  IMonthlyMeetingListResponse,
  IMonthlyMeetingSaveParams,
  IMonthlyMeetingSaveResponse,
  IMonthlyPrincipalSignParams,
} from './type'

/** 月调度纪要列表 */
export const postMonthlyScheduleList = (params?: IMonthlyMeetingListParams) => {
  const body: Record<string, unknown> = {}
  if (params?.villageId) body.village_id = params.villageId
  if (params?.year) body.year = params.year
  return http.post<IMonthlyMeetingListResponse>(safetyMonthlyScheduleListApi, body)
}

/** 月调度纪要详情 */
export const postMonthlyScheduleDetail = (params: IMonthlyMeetingDetailParams) => {
  return http.post<IMonthlyMeetingDetailResponse>(safetyMonthlyScheduleDetailApi, {
    id: params.id,
  })
}

/** 新建月调度草稿 */
export const postMonthlyScheduleCreateDraft = (params: IMonthlyCreateDraftParams) => {
  const body: Record<string, unknown> = {
    village_id: params.villageId,
  }
  if (params.year) body.year = params.year
  if (params.month) body.month = params.month
  return http.post<IMonthlyCreateDraftResponse>(safetyMonthlyScheduleCreateDraftApi, body)
}

/** 自动汇总月调度（仅草稿） */
export const postMonthlyScheduleAutoFill = (params: { id: number }) => {
  return http.post<{ id: number }>(safetyMonthlyScheduleAutoFillApi, { id: params.id })
}

/** 保存月调度纪要 */
export const postMonthlyScheduleSave = (params: IMonthlyMeetingSaveParams) => {
  return http.post<IMonthlyMeetingSaveResponse>(safetyMonthlyScheduleSaveApi, params)
}

/** 提交月调度纪要 */
export const postMonthlyScheduleSubmit = (params: { id: number }) => {
  return http.post<{ id: number }>(safetyMonthlyScheduleSubmitApi, { id: params.id })
}

/** 主要负责人签名确认 */
export const postMonthlySchedulePrincipalSign = (params: IMonthlyPrincipalSignParams) => {
  return http.post<{ id: number }>(safetyMonthlySchedulePrincipalSignApi, params)
}

/** 导出月调度会议纪要 */
export const postMonthlyScheduleExport = (params: { id: number }) => {
  return http.post<IMonthlyExportResponse>(safetyMonthlyScheduleExportApi, { id: params.id })
}

/** 月调度与培训待办提醒 */
export const postMonthlyScheduleReminders = (params?: { villageId?: number }) => {
  const body: Record<string, unknown> = {}
  if (params?.villageId) body.village_id = params.villageId
  return http.post<{ reminders: unknown[] }>(safetyMonthlyScheduleRemindersApi, body)
}
