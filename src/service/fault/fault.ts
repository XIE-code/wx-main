import { http } from '@/utils/http'
import {
  faultListApi,
  faultFailureListApi,
  faultAnalysisApi,
  faultAnalysisTemplateApi,
} from '@/common/api'
import {
  IComponentListResponse,
  IFaultDetailRequestParams,
  ISaveAnalyzeRequest,
  ISaveAnalyzeResponse,
  IExtendedSaveAnalyzeResponse,
  IExtendedSaveAnalyzeRequest,
} from './type'

/* 部件列表 */
export const postFaultList = () => {
  return http.post<IComponentListResponse>(faultListApi)
}

/* 部件故障列表 */
export const postFaultFailureList = (params: IFaultDetailRequestParams) => {
  return http.post<IComponentListResponse>(faultFailureListApi, params)
}

/* 提交故障分析 */
export const postFaultAnalysis = (params: ISaveAnalyzeRequest) => {
  return http.post<ISaveAnalyzeResponse>(faultAnalysisApi, params)
}

/* 匹配故障分析模板 */
export const postFaultAnalysisTemplate = (params: IExtendedSaveAnalyzeRequest) => {
  return http.post<IExtendedSaveAnalyzeResponse>(faultAnalysisTemplateApi, params)
}
