import { safetyTodoListApi } from '@/common/api'
import { http } from '@/utils/http'
import { safetyWeeklyInspectionDetailPage, safetyMonthlyScheduleDetailPage } from '@/common/pages'
import { postDailyDashboard } from './daily-control'
import { buildDailyCheckDetailUrl } from './daily-check-url'
import { postWeeklyInspectionList } from './weekly-inspection'
import { postMonthlyScheduleList } from './monthly-schedule'
import type {
  IDailyDashboardElevator,
  ISafetyListItem,
  ISafetyStatsResponse,
  ISafetyTodoItem,
  ISafetyTodoListResponse,
  IWeeklyReportListItem,
  SafetyModuleType,
} from './type'
import { DAILY_CHECK_STATUS_TEXT, SAFETY_MODULE_LABEL, WEEKLY_REPORT_STATUS_TEXT } from './type'

const DETAIL_PATH_MAP: Record<Exclude<SafetyModuleType, 'daily'>, string> = {
  weekly: safetyWeeklyInspectionDetailPage,
  monthly: safetyMonthlyScheduleDetailPage,
}

function mapDailyToTodoItem(item: IDailyDashboardElevator, checkDate: string): ISafetyTodoItem {
  return {
    id: item.dailyCheckId || item.elevatorId,
    moduleType: 'daily',
    moduleLabel: SAFETY_MODULE_LABEL.daily,
    elevatorName: item.elevatorName,
    status: item.checkStatus === 1 ? 1 : 0,
    statusText: DAILY_CHECK_STATUS_TEXT[item.checkStatus],
    deadline: checkDate,
    detailPath: buildDailyCheckDetailUrl(item, checkDate),
  }
}

function mapWeeklyToTodoItem(item: IWeeklyReportListItem): ISafetyTodoItem {
  return {
    id: item.id,
    moduleType: 'weekly',
    moduleLabel: SAFETY_MODULE_LABEL.weekly,
    elevatorName: item.villageName || item.reportNo || '周排查',
    status: 0,
    statusText: WEEKLY_REPORT_STATUS_TEXT[item.status],
    deadline: item.weekStart && item.weekEnd ? `${item.weekStart} ~ ${item.weekEnd}` : undefined,
    detailPath: `${DETAIL_PATH_MAP.weekly}?id=${item.id}`,
  }
}

function mapToTodoItem(item: ISafetyListItem, moduleType: SafetyModuleType): ISafetyTodoItem {
  return {
    id: item.id,
    moduleType,
    moduleLabel: SAFETY_MODULE_LABEL[moduleType],
    elevatorName: item.elevatorName,
    status: item.status,
    statusText: item.statusText,
    deadline: item.deadline,
    detailPath: `${DETAIL_PATH_MAP[moduleType]}?id=${item.id}`,
  }
}

async function fetchDailyPendingTodos(): Promise<ISafetyTodoItem[]> {
  try {
    const res = await postDailyDashboard()
    return (res.elevators || [])
      .filter((item) => item.checkStatus === -1 || item.checkStatus === 0)
      .map((item) => mapDailyToTodoItem(item, res.checkDate))
  } catch {
    return []
  }
}

/** 优先调用统一待办接口，失败则前端聚合 */
export async function fetchSafetyTodoList(): Promise<ISafetyTodoItem[]> {
  try {
    const res = await http.post<ISafetyTodoListResponse>(safetyTodoListApi, { status: 0 })
    if (res?.list?.length) return res.list
  } catch {
    // 无统一接口时降级为前端聚合
  }

  const [dailyTodos, weeklyTodos, monthlyTodos] = await Promise.all([
    fetchDailyPendingTodos(),
    (async () => {
      try {
        const res = await postWeeklyInspectionList({ year: new Date().getFullYear() })
        return (res.list || [])
          .filter((item) => item.status === 0)
          .map((item) => mapWeeklyToTodoItem(item))
      } catch {
        return [] as ISafetyTodoItem[]
      }
    })(),
    (async () => {
      try {
        const res = await postMonthlyScheduleList({ page: 1, limit: 50, status: 0 })
        return (res.list || []).map((item) => mapToTodoItem(item, 'monthly'))
      } catch {
        return [] as ISafetyTodoItem[]
      }
    })(),
  ])

  return [...dailyTodos, ...weeklyTodos, ...monthlyTodos].sort((a, b) =>
    a.deadline && b.deadline ? a.deadline.localeCompare(b.deadline) : 0,
  )
}

/** 首页统计：各模块待处理数量 */
export async function fetchSafetyStats(): Promise<ISafetyStatsResponse> {
  const stats: ISafetyStatsResponse = {
    dailyPending: 0,
    weeklyPending: 0,
    monthlyPending: 0,
  }

  await Promise.all([
    (async () => {
      try {
        const res = await postDailyDashboard()
        stats.dailyPending = (res.summary?.pendingCount ?? 0) + (res.summary?.draftCount ?? 0)
      } catch {
        stats.dailyPending = 0
      }
    })(),
    (async () => {
      try {
        const res = await postWeeklyInspectionList({ year: new Date().getFullYear() })
        stats.weeklyPending = (res.list || []).filter((item) => item.status === 0).length
      } catch {
        stats.weeklyPending = 0
      }
    })(),
    (async () => {
      try {
        const res = await postMonthlyScheduleList({ page: 1, limit: 1, status: 0 })
        stats.monthlyPending = res.total ?? res.list?.length ?? 0
      } catch {
        stats.monthlyPending = 0
      }
    })(),
  ])

  return stats
}
