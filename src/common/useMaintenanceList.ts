import { ref } from 'vue'
import { postMaintenanceList } from '@/service/maintenance/maintenance'
import type { IMaintenanceItem } from '@/service/maintenance/type'
import dayjs from 'dayjs'

export function useMaintenanceList() {
  // 保养任务列表
  const maintenanceList = ref<IMaintenanceItem[]>([])

  // 获取今日日期
  const getTodayDate = () => {
    const currentDay = dayjs()
    return `${currentDay.year()}-${currentDay.month() + 1}-${currentDay.date()}`
  }

  // 获取保养任务列表，支持传入指定日期
  const getMaintenanceList = (dateString?: string) => {
    const targetDate = dateString || getTodayDate()
    postMaintenanceList({
      time: targetDate,
      limit: 99,
      page: 1,
    })
      .then((result) => {
        maintenanceList.value = result.list
      })
      .catch((err) => {
        console.log('postMaintenanceList err :>> ', err)
      })
  }

  return {
    maintenanceList,
    getMaintenanceList,
    getTodayDate,
  }
}
