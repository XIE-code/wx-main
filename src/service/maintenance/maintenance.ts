import {
  maintenanceListApi,
  maintenanceDetailApi,
  maintenanceSignInApi,
  maintenanceSignatureApi,
  maintenanceImgUploadApi,
  TodayMaintenanceApi,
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
