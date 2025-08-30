import {
  maintenanceListApi,
  maintenanceDetailApi,
  maintenanceSignInApi,
  maintenanceSignatureApi,
  maintenanceImgUploadApi,
  TodayMaintenanceApi,
  maintenanceFaultInfoApi,
  liftWarningFeedbackApi,
} from '@/common/api'
import { http } from '@/utils/http'
import {
  IMaintenanceListParams,
  IMaintenanceListResponse,
  IMaintenanceDetailParams,
  IMaintenanceDetailResponse,
  IMaintenanceSignInParams,
  IMaintenanceSignInResponse,
  IMaintenanceSignatureParams,
  IMaintenanceSignatureResponse,
  ITodayFaultRecordParams,
  ITodayFaultRecordResponse,
  IMaintenanceFaultParams,
  IMaintenanceFaultResponse,
  ILiftWarningFeedbackParams,
  ILiftWarningFeedbackResponse,
} from './type'

/* 维修列表 */
export const postMaintenanceList = (params: IMaintenanceListParams) => {
  return http.post<IMaintenanceListResponse>(maintenanceListApi, params)
}

/* 维修详情 */
export const postMaintenanceDetail = (params: IMaintenanceDetailParams) => {
  return http.post<IMaintenanceDetailResponse>(maintenanceDetailApi, params)
}

/* 维保签到 */
export const postMaintenanceSignIn = (params: IMaintenanceSignInParams) => {
  return http.post<IMaintenanceSignInResponse>(maintenanceSignInApi, params)
}

/* 维保订单签字 */
export const postMaintenanceSignature = (params: IMaintenanceSignatureParams) => {
  return http.post<IMaintenanceSignatureResponse>(maintenanceSignatureApi, params)
}

/* 今日故障记录统计 */
export const getTodayMaintenance = (params: ITodayFaultRecordParams) => {
  return http.post<ITodayFaultRecordResponse>(TodayMaintenanceApi, params)
}

/* 电梯故障处理 */
export const postMaintenanceFault = (params: IMaintenanceFaultParams) => {
  return http.post<IMaintenanceFaultResponse>(maintenanceFaultInfoApi, params)
}

/* 年审排班 */
export const postAnnualAudit = (params: IMaintenanceFaultParams) => {
  return http.post<IMaintenanceFaultResponse>(maintenanceFaultInfoApi, params)
}

// 电梯反馈请求函数
export const postLiftWarningFeedback = (params: ILiftWarningFeedbackParams) => {
  return http.post<ILiftWarningFeedbackResponse>(liftWarningFeedbackApi, params)
}
