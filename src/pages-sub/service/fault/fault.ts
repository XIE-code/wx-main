import { http } from '@/utils/http'
import {
  faultListApi,
  faultFailureListApi,
  faultAnalysisApi,
  faultAnalysisTemplateApi,
} from '@/common/api'
import type {
  IComponentListResponse,
  IFaultDetailRequestParams,
  ISaveAnalyzeRequest,
  ISaveAnalyzeResponse,
  IExtendedSaveAnalyzeResponse,
  IExtendedSaveAnalyzeRequest,
} from '@/service/fault/type'

export const postFaultList = () => {
  return http.post<IComponentListResponse>(faultListApi)
}

export const postFaultFailureList = (params: IFaultDetailRequestParams) => {
  return http.post<IComponentListResponse>(faultFailureListApi, params)
}

export const postFaultAnalysis = (params: ISaveAnalyzeRequest) => {
  return http.post<ISaveAnalyzeResponse>(faultAnalysisApi, params)
}

export const postFaultAnalysisTemplate = (params: IExtendedSaveAnalyzeRequest) => {
  return http.post<IExtendedSaveAnalyzeResponse>(faultAnalysisTemplateApi, params)
}
