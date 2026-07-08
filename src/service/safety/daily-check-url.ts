import { safetyDailyControlDetailPage } from '@/common/pages'
import type { IDailyDashboardElevator } from './type'

export function buildDailyCheckDetailUrl(item: IDailyDashboardElevator, checkDate: string) {
  const params = [
    `elevatorId=${item.elevatorId}`,
    `elevatorName=${encodeURIComponent(item.elevatorName)}`,
    `checkDate=${checkDate}`,
    `checkStatus=${item.checkStatus}`,
  ]
  if (item.dailyCheckId > 0) {
    params.push(`dailyCheckId=${item.dailyCheckId}`)
  }
  return `${safetyDailyControlDetailPage}?${params.join('&')}`
}
