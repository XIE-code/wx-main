import {
  safetyWeeklyInspectionListApi,
  safetyWeeklyInspectionCreateDraftApi,
  safetyWeeklyInspectionDetailApi,
  safetyWeeklyInspectionSubmitApi,
} from '@/common/api'
import { http } from '@/utils/http'
import type {
  ISafetySubmitParams,
  IWeeklyCreateDraftParams,
  IWeeklyCreateDraftResponse,
  IWeeklyReportDetailParams,
  IWeeklyReportDetailResponse,
  IWeeklyReportListParams,
  IWeeklyReportListResponse,
} from './type'

/** 周排查报告列表 */
export const postWeeklyInspectionList = (params?: IWeeklyReportListParams) => {
  const body: Record<string, unknown> = {}
  if (params?.villageId) body.village_id = params.villageId
  if (params?.year) body.year = params.year
  return http.post<IWeeklyReportListResponse>(safetyWeeklyInspectionListApi, body)
}

/** 周排查报告详情 */
export const postWeeklyInspectionDetail = (params: IWeeklyReportDetailParams) => {
  return http.post<IWeeklyReportDetailResponse>(safetyWeeklyInspectionDetailApi, { id: params.id })
}

export const postWeeklyInspectionSubmit = (params: ISafetySubmitParams) => {
  return http.post<unknown>(safetyWeeklyInspectionSubmitApi, params)
}

/** 新建周排查草稿 */
export const postWeeklyInspectionCreateDraft = (params: IWeeklyCreateDraftParams) => {
  const body: Record<string, unknown> = {
    village_id: params.villageId,
  }
  if (params.year) body.year = params.year
  if (params.weekNo) body.week_no = params.weekNo
  return http.post<IWeeklyCreateDraftResponse>(safetyWeeklyInspectionCreateDraftApi, body)
}
