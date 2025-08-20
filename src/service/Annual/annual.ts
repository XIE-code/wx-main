import { annualAuditListApi } from '@/common/api'
import { http } from '@/utils/http'
import { IAnnualAuditParams, IAnnualAuditResponse } from './type'

/* 年审排班 */
export const postAnnualAudit = (params: IAnnualAuditParams) => {
  return http.post<IAnnualAuditResponse>(annualAuditListApi, params)
}
