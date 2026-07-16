import {
  safetyWeeklyInspectionListApi,
  safetyWeeklyInspectionCreateDraftApi,
  safetyWeeklyInspectionDetailApi,
  safetyWeeklyInspectionSubmitApi,
  safetyWeeklyInspectionSaveApi,
  safetyWeeklyHandleHazardApi,
} from '@/common/api'
import { http } from '@/utils/http'
import type {
  ISafetySubmitParams,
  IWeeklyCreateDraftParams,
  IWeeklyCreateDraftResponse,
  IWeeklyHandleHazardParams,
  IWeeklyHandleHazardResponse,
  IWeeklyReportDetailParams,
  IWeeklyReportDetailResponse,
  IWeeklyReportListParams,
  IWeeklyReportListResponse,
  IWeeklyReportSaveParams,
  IWeeklyReportSaveResponse,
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

/** 新建周排查草稿 */
export const postWeeklyInspectionCreateDraft = (params: IWeeklyCreateDraftParams) => {
  const body: Record<string, unknown> = {
    village_id: params.villageId,
  }
  if (params.year) body.year = params.year
  if (params.weekNo) body.week_no = params.weekNo
  return http.post<IWeeklyCreateDraftResponse>(safetyWeeklyInspectionCreateDraftApi, body)
}

/** 保存周排查报告（编辑内容） */
export const postWeeklyInspectionSave = (params: IWeeklyReportSaveParams) => {
  return http.post<IWeeklyReportSaveResponse>(safetyWeeklyInspectionSaveApi, params)
}

/** 提交周排查报告 */
export const postWeeklyInspectionSubmit = (params: ISafetySubmitParams) => {
  return http.post<unknown>(safetyWeeklyInspectionSubmitApi, params)
}

/** 周排查隐患处理 */
export const postWeeklyInspectionHandleHazard = (params: IWeeklyHandleHazardParams) => {
  return http.post<IWeeklyHandleHazardResponse>(safetyWeeklyHandleHazardApi, params)
}
