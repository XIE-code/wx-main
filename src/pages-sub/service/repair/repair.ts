import { http } from '@/utils/http'
import {
  liftReportApplyApi,
  liftReportStatusDictApi,
  liftReportApproveApi,
  liftReportQuoteApi,
  liftReportRejectApi,
  liftReportConfirmApi,
  liftApplyApi,
  liftArriveApi,
  liftCompleteApi,
} from '@/common/api'
import {
  IRepairApplyParams,
  IRepairApplyResponse,
  IGetRepairStatusMapResponse,
  IRepairLeaderAuditParams,
  IRepairLeaderAuditResponse,
  IRepairClerkQuoteParams,
  IRepairClerkQuoteResponse,
  IRepairClerkRejectParams,
  IRepairClerkRejectResponse,
  IRepairMaintainerDecisionParams,
  IRepairMaintainerDecisionResponse,
  IRepairClerkSaveProcurementParams,
  IRepairClerkSaveProcurementResponse,
  IRepairClerkPartsArrivedParams,
  IRepairClerkPartsArrivedResponse,
  IRepairMaintainerCompleteInstallParams,
  IRepairMaintainerCompleteInstallResponse,
} from './type'

/* 发起维修单申请 */
export const postRepairApply = (params: IRepairApplyParams) => {
  return http.post<IRepairApplyResponse>(liftReportApplyApi, params)
}

/* 获取维修单状态字典 */
export const getRepairStatusMap = () => {
  return http.post<IGetRepairStatusMapResponse>(liftReportStatusDictApi, {})
}

/* 小组长审核 */
export const postRepairLeaderAudit = (params: IRepairLeaderAuditParams) => {
  return http.post<IRepairLeaderAuditResponse>(liftReportApproveApi, params)
}

/* 文员提交报价 */
export const postRepairClerkQuote = (params: IRepairClerkQuoteParams) => {
  return http.post<IRepairClerkQuoteResponse>(liftReportQuoteApi, params)
}

/* 文员驳回 */
export const postRepairClerkReject = (params: IRepairClerkRejectParams) => {
  return http.post<IRepairClerkRejectResponse>(liftReportRejectApi, params)
}

/* 维保人员确认 */
export const postRepairMaintainerDecision = (params: IRepairMaintainerDecisionParams) => {
  return http.post<IRepairMaintainerDecisionResponse>(liftReportConfirmApi, params)
}

/* 文员填写采购说明 */
export const postRepairClerkSaveProcurement = (params: IRepairClerkSaveProcurementParams) => {
  return http.post<IRepairClerkSaveProcurementResponse>(liftApplyApi, params)
}

/* 文员确认配件到货 */
export const postRepairClerkPartsArrived = (params: IRepairClerkPartsArrivedParams) => {
  return http.post<IRepairClerkPartsArrivedResponse>(liftArriveApi, params)
}

/* 维保人员确认安装完成 */
export const postRepairMaintainerCompleteInstall = (
  params: IRepairMaintainerCompleteInstallParams,
) => {
  return http.post<IRepairMaintainerCompleteInstallResponse>(liftCompleteApi, params)
}
