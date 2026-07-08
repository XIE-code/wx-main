import {
  safetyWeeklyInspectionListApi,
  safetyWeeklyInspectionCreateDraftApi,
  safetyWeeklyInspectionDetailApi,
  safetyWeeklyInspectionSubmitApi,
} from '@/common/api'
import { http } from '@/utils/http'
import type {
  ISafetyDetailParams,
  ISafetyDetailResponse,
  ISafetySubmitParams,
  IWeeklyCreateDraftParams,
  IWeeklyCreateDraftResponse,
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

export const postWeeklyInspectionDetail = (params: ISafetyDetailParams) => {
  return http.post<ISafetyDetailResponse>(safetyWeeklyInspectionDetailApi, params)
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
