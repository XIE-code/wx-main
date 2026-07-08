import { indexPage, safetyIndexPage } from '@/common/pages'

export const COMPANY_TYPE = {
  PROPERTY_SAFETY: 5, // 物业安全员
} as const

export function isPropertySafetyOfficer(companyType: number) {
  return Number(companyType) === COMPANY_TYPE.PROPERTY_SAFETY
}

/** 根据公司类型返回登录后首页 Tab 路径 */
export function getHomePageByCompanyType(companyType: number) {
  return isPropertySafetyOfficer(companyType) ? safetyIndexPage : indexPage
}
