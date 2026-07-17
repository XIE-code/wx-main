import { safetyWeeklyInspectionDetailPage, safetyMonthlyScheduleDetailPage } from '@/common/pages'
import type { SafetyTodoModule } from '@/common/safety-role'
import { postDailyDashboard } from './daily-control'
import { buildDailyCheckDetailUrl } from './daily-check-url'
import { postWeeklyInspectionList } from './weekly-inspection'
import { postMonthlyScheduleList } from './monthly-schedule'
import type {
  IDailyDashboardElevator,
  IMonthlyMeetingListItem,
  ISafetyStatsResponse,
  ISafetyTodoItem,
  IWeeklyReportListItem,
  SafetyModuleType,
} from './type'
import {
  DAILY_CHECK_STATUS_TEXT,
  MONTHLY_MEETING_STATUS_TEXT,
  SAFETY_MODULE_LABEL,
  WEEKLY_REPORT_STATUS_TEXT,
} from './type'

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

function mapMonthlyToTodoItem(item: IMonthlyMeetingListItem): ISafetyTodoItem {
  return {
    id: item.id,
    moduleType: 'monthly',
    moduleLabel: SAFETY_MODULE_LABEL.monthly,
    elevatorName: item.villageName || item.meetingNo || '月调度',
    status: 0,
    statusText: MONTHLY_MEETING_STATUS_TEXT[item.status],
    deadline:
      item.year && item.month ? `${item.year}年${item.month}月` : item.meetingNo || undefined,
    detailPath: `${DETAIL_PATH_MAP.monthly}?id=${item.id}`,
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

async function fetchWeeklyPendingTodos(): Promise<ISafetyTodoItem[]> {
  try {
    const res = await postWeeklyInspectionList({ year: new Date().getFullYear() })
    return (res.list || [])
      .filter((item) => item.status === 0)
      .map((item) => mapWeeklyToTodoItem(item))
  } catch {
    return []
  }
}

async function fetchMonthlyPendingTodos(): Promise<ISafetyTodoItem[]> {
  try {
    const res = await postMonthlyScheduleList({ year: new Date().getFullYear() })
    return (res.list || [])
      .filter((item) => item.status === 0 || item.status === 1)
      .map((item) => mapMonthlyToTodoItem(item))
  } catch {
    return []
  }
}

/** 前端聚合日管控 / 周排查 / 月调度待办 */
export async function fetchSafetyTodoList(options?: {
  modules?: SafetyTodoModule[]
}): Promise<ISafetyTodoItem[]> {
  const modules = new Set(options?.modules ?? ['daily', 'weekly', 'monthly'])

  const [dailyTodos, weeklyTodos, monthlyTodos] = await Promise.all([
    modules.has('daily') ? fetchDailyPendingTodos() : Promise.resolve([] as ISafetyTodoItem[]),
    modules.has('weekly') ? fetchWeeklyPendingTodos() : Promise.resolve([] as ISafetyTodoItem[]),
    modules.has('monthly') ? fetchMonthlyPendingTodos() : Promise.resolve([] as ISafetyTodoItem[]),
  ])

  return [...dailyTodos, ...weeklyTodos, ...monthlyTodos].sort((a, b) =>
    a.deadline && b.deadline ? a.deadline.localeCompare(b.deadline) : 0,
  )
}

/** 首页统计：各模块待处理数量 */
export async function fetchSafetyStats(options?: {
  modules?: SafetyTodoModule[]
}): Promise<ISafetyStatsResponse> {
  const modules = new Set(options?.modules ?? ['daily', 'weekly', 'monthly'])
  const stats: ISafetyStatsResponse = {
    dailyPending: 0,
    weeklyPending: 0,
    monthlyPending: 0,
  }

  await Promise.all([
    (async () => {
      if (!modules.has('daily')) return
      try {
        const res = await postDailyDashboard()
        stats.dailyPending = (res.summary?.pendingCount ?? 0) + (res.summary?.draftCount ?? 0)
      } catch {
        stats.dailyPending = 0
      }
    })(),
    (async () => {
      if (!modules.has('weekly')) return
      try {
        const res = await postWeeklyInspectionList({ year: new Date().getFullYear() })
        stats.weeklyPending = (res.list || []).filter((item) => item.status === 0).length
      } catch {
        stats.weeklyPending = 0
      }
    })(),
    (async () => {
      if (!modules.has('monthly')) return
      try {
        const res = await postMonthlyScheduleList({ year: new Date().getFullYear() })
        stats.monthlyPending = (res.list || []).filter(
          (item) => item.status === 0 || item.status === 1,
        ).length
      } catch {
        stats.monthlyPending = 0
      }
    })(),
  ])

  return stats
}
