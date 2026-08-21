import {
  breakdownCodeApi,
  liftGetRunApi,
  liftListApi,
  liftPushTroubleApi,
  liftAddApi,
  liftOneInfoApi,
  liftGetFloorApi,
  liftWarningDetailApi,
  liftWarningAccelerationApi,
  liftWarningEffectApi,
  liftReportApi,
  liftReportListApi,
  liftReportDetailApi,
  liftReportUpdateApi,
  liftReportGetLogsApi,
  AlgorithmDiagnosisApi,
} from '@/common/api'
import { http } from '@/utils/http'
import {
  IBreakdownCodeParams,
  IBreakdownCodeResponse,
  ILiftListParams,
  ILiftListResponse,
  ILiftGetRunParams,
  ILiftGetRunResponse,
  ILiftPushTroubleParams,
  ILiftPushTroubleResponse,
  ILiftAddParams,
  ILiftAddResponse,
  ILiftOneInfoParams,
  ILiftOneInfoResponse,
  ILiftGetFloorParams,
  ILiftGetFloorResponse,
  IEarlyWarningInfoListParams,
  IEarlyWarningInfoListResponse,
  IEarlyWarningAccelInfoParams,
  IEarlyWarningAccelInfoResponse,
  IEffectInfoResponse,
  ReportParams,
  ILiftReportResponse,
  ILiftReportListParams,
  ILiftReportListItem,
  ILiftReportListResponse,
  ILiftReportDetailRequest,
  ILiftReportDetailResponse,
  ILiftReportUpdateRequest,
  ILiftReportUpdateResponse,
  ILiftReportGetLogsRequest,
  ILiftReportGetLogsResponse,
  IGetAlgorithmResultRequest,
  IGetAlgorithmResultResponse,
} from './type'

/* 故障代码 */
export const postBreakdownCode = (params: IBreakdownCodeParams) => {
  return http.post<IBreakdownCodeResponse[]>(breakdownCodeApi, params)
}

/* 电梯列表 */
export const postLiftList = (params: ILiftListParams) => {
  return http.post<ILiftListResponse[]>(liftListApi, params)
}

/* 电梯运行信息 */
export const postLiftGetRun = (params: ILiftGetRunParams) => {
  return http.post<ILiftGetRunResponse>(liftGetRunApi, params)
}

/* 电梯预警记录 */
export const postLiftPushTrouble = (params: ILiftPushTroubleParams) => {
  return http.post<ILiftPushTroubleResponse>(liftPushTroubleApi, params)
}

/* 新增电梯信息 */
export const postLiftLiftAdd = (params: ILiftAddParams) => {
  return http.post<ILiftAddResponse>(liftAddApi, params)
}

/* 单个电梯详细信息 */
export const postLiftOneInfo = (params: ILiftOneInfoParams) => {
  return http.post<ILiftOneInfoResponse>(liftOneInfoApi, params)
}

/* 获取楼层信息 */
export const postGetLiftFloor = (params: ILiftGetFloorParams) => {
  return http.post<ILiftGetFloorResponse>(liftGetFloorApi, params)
}

/* 电梯预警记录详情列表 */
export const postLiftWarningDetail = (params: IEarlyWarningInfoListParams) => {
  return http.post<IEarlyWarningInfoListResponse>(liftWarningDetailApi, params)
}

/* 电梯预警记录加速度数据 */
export const postLiftWarningAcceleration = (params: IEarlyWarningAccelInfoParams) => {
  return http.post<IEarlyWarningAccelInfoResponse>(liftWarningAccelerationApi, params)
}

/* 电梯维保效果 */
export const postGetEffectInfo = (params: { id: number }) => {
  return http.post<IEffectInfoResponse>(liftWarningEffectApi, params)
}

/* 电梯维修单申请 */
export const postLiftReport = (params: ReportParams) => {
  return http.post<ILiftReportResponse>(liftReportApi, params)
}

/* 获取电梯维修单列表 */
export const getLiftReportList = (params: ILiftReportListParams) => {
  return http.post<ILiftReportListResponse>(liftReportListApi, params)
}

/* 获取电梯维修单详情 */
export const getLiftReportDetail = (params: ILiftReportDetailRequest) => {
  return http.post<ILiftReportDetailResponse>(liftReportDetailApi, params)
}

/* 提交审核（更新）接口 */
export const postLiftReportUpdate = (params: ILiftReportUpdateRequest) => {
  return http.post<ILiftReportUpdateResponse>(liftReportUpdateApi, params)
}

/* 电梯维修单审核记录 */
export const getLiftReportGetLogs = (params: ILiftReportGetLogsRequest) => {
  return http.post<ILiftReportGetLogsResponse>(liftReportGetLogsApi, params)
}

/* 获取诊断结果 */
export const getAlgorithmResult = (params: IGetAlgorithmResultRequest) => {
  // 从环境变量获取 baseURL 并去掉 /api
  const baseUrl =
    import.meta.env.VITE_SERVER_BASEURL?.replace('/api', '') || 'https://sharemarttech.com'
  return http.post<IGetAlgorithmResultResponse>(`${baseUrl}/algorithm/Algorithm/result`, params)
}
