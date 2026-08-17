import {
  maintenanceListApi,
  propertyMaintenanceListApi,
  maintenanceDetailApi,
  maintenanceSignInApi,
  maintenanceSignatureApi,
  maintenanceImgUploadApi,
  maintenanceCalibrateAddressApi,
  maintenancePropertyShareTicketApi,
  maintenanceSignatureShareApi,
  maintenanceSignatureCheckShareApi,
  maintenanceMainProjectShareApi,
  TodayMaintenanceApi,
  maintenanceFaultInfoApi,
  liftWarningFeedbackApi,
  mainDetailApi,
  mainProjectApi,
  maintenanceAdjustPlanTimeApi,
  maintenanceBatchSignatureApi,
  maintenanceGetPlanTimeRangeApi,
} from '@/common/api'
import { http } from '@/utils/http'
import {
  IMaintenanceListParams,
  IPropertyMaintenanceListParams,
  IMaintenanceListResponse,
  IMaintenanceDetailParams,
  IMaintenanceDetailResponse,
  ICalibrateAddressParams,
  IPropertyShareTicketParams,
  IPropertyShareTicketData,
  IPropertySignatureShareParams,
  IPropertySignatureCheckShareParams,
  IPropertySignatureCheckShareData,
  IMaintenanceProjectShareParams,
  IMaintenanceProjectShareData,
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
  IMaintenanceProjectParams,
  IMaintenanceProjectResponse,
  IUpdatePlanTimeParams,
  IUpdatePlanTimeResponse,
  IPropertySignatureBatchShareParams,
  IPropertySignatureBatchShareResponse,
  IGetPlanTimeRangeParams,
  IGetPlanTimeRangeResponse,
} from './type'

/* 维修工单列表 */
export const postMaintenanceList = (params: IMaintenanceListParams) => {
  return http.post<IMaintenanceListResponse>(maintenanceListApi, params)
}

/** 物业端维保工单列表（按74号令绑定电梯） */
export const postPropertyMaintenanceList = (params: IPropertyMaintenanceListParams) => {
  const body: Record<string, unknown> = {
    limit: params.limit,
    page: params.page,
  }
  if (params.time) body.time = params.time
  if (params.type) body.type = params.type
  if (params.villageId) body.village_id = params.villageId
  return http.post<IMaintenanceListResponse>(propertyMaintenanceListApi, body)
}

/* 维修详情 */
export const postMaintenanceDetail = (params: IMaintenanceDetailParams) => {
  return http.post<IMaintenanceDetailResponse>(maintenanceDetailApi, params)
}

/* 电梯定位校准：将当前经纬度同步为电梯坐标 */
export const postCalibrateElevatorAddress = (params: ICalibrateAddressParams) => {
  return http.post<unknown>(maintenanceCalibrateAddressApi, params)
}

/* 维保签到 */
export const postMaintenanceSignIn = (params: IMaintenanceSignInParams) => {
  return http.post<IMaintenanceSignInResponse>(maintenanceSignInApi, params)
}

/* 维保订单签字 */
export const postMaintenanceSignature = (params: IMaintenanceSignatureParams) => {
  return http.post<IMaintenanceSignatureResponse>(maintenanceSignatureApi, params)
}

/** 维保员获取物业分享签字用 sign_token */
export const postPropertyShareTicket = (params: IPropertyShareTicketParams) => {
  return http.post<IPropertyShareTicketData>(maintenancePropertyShareTicketApi, params)
}

/** 物业免登录提交 type=3 签字（后端校验 sign_token） */
export const postPropertySignatureShare = (params: IPropertySignatureShareParams) => {
  return http.post<IMaintenanceSignatureResponse>(maintenanceSignatureShareApi, params)
}

/** 分享场景判断是否已物业签字 */
export const postPropertySignatureCheckShare = (params: IPropertySignatureCheckShareParams) => {
  return http.post<IPropertySignatureCheckShareData>(maintenanceSignatureCheckShareApi, params)
}

/** 分享场景物业批量签字 */
export const postMaintenanceBatchSignature = (params: IPropertySignatureBatchShareParams) => {
  return http.post<IPropertySignatureBatchShareResponse>(maintenanceBatchSignatureApi, params)
}

/** 分享场景维保明细 */
export const postMaintenanceMainProjectShare = (params: IMaintenanceProjectShareParams) => {
  return http.post<IMaintenanceProjectShareData>(maintenanceMainProjectShareApi, params)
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

//  获取维保计划详情
export const postMainDetail = (params: IMaintenanceDetailParams) => {
  return http.post<IMaintenanceDetailResponse>(mainDetailApi, params)
}

/**
 * 获取维保明细列表
 * @param params 请求参数 { maint_id: 维保单ID }
 * @returns Promise<IMaintenanceProjectResponse>
 */
export const postMaintenanceProject = (params: IMaintenanceProjectParams) => {
  return http.post<IMaintenanceProjectResponse>(mainProjectApi, params)
}

// 维保工单调整计划时间
export const postUpdatePlanTime = (params: IUpdatePlanTimeParams) => {
  return http.post<IUpdatePlanTimeResponse>(maintenanceAdjustPlanTimeApi, params)
}

/**
 * 查询维保计划可调整日期范围
 * @param params 请求参数
 * @returns 可调整日期范围信息
 */
export const getPlanTimeRange = (params: IGetPlanTimeRangeParams) => {
  return http.post<IGetPlanTimeRangeResponse>(maintenanceGetPlanTimeRangeApi, params)
}
