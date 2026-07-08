import {
  safetyMonthlyScheduleListApi,
  safetyMonthlyScheduleDetailApi,
  safetyMonthlyScheduleSubmitApi,
} from '@/common/api'
import { http } from '@/utils/http'
import type {
  ISafetyListParams,
  ISafetyListResponse,
  ISafetyDetailParams,
  ISafetyDetailResponse,
  ISafetySubmitParams,
} from './type'

export const postMonthlyScheduleList = (params: ISafetyListParams) => {
  return http.post<ISafetyListResponse>(safetyMonthlyScheduleListApi, params)
}

export const postMonthlyScheduleDetail = (params: ISafetyDetailParams) => {
  return http.post<ISafetyDetailResponse>(safetyMonthlyScheduleDetailApi, params)
}

export const postMonthlyScheduleSubmit = (params: ISafetySubmitParams) => {
  return http.post<unknown>(safetyMonthlyScheduleSubmitApi, params)
}
