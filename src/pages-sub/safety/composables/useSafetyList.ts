import { ref } from 'vue'
import type { ISafetyListItem, ISafetyListParams, SafetyOrderStatus } from '@/service/safety/type'

type ListFetcher = (
  params: ISafetyListParams,
) => Promise<{ list: ISafetyListItem[]; total: number }>

export function useSafetyList(fetchList: ListFetcher) {
  const list = ref<ISafetyListItem[]>([])
  const total = ref(0)
  const currentPage = ref(1)
  const pageSize = ref(10)
  const status = ref<SafetyOrderStatus | undefined>(undefined)
  const loading = ref(false)

  const loadList = async () => {
    loading.value = true
    try {
      const params: ISafetyListParams = {
        page: currentPage.value,
        limit: pageSize.value,
      }
      if (status.value !== undefined) {
        params.status = status.value
      }
      const res = await fetchList(params)
      list.value = res.list || []
      total.value = res.total || 0
    } catch {
      list.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  const handlePageChange = (page: number | { value: number }) => {
    currentPage.value = typeof page === 'number' ? page : page.value
    loadList()
  }

  const handleStatusChange = (val: SafetyOrderStatus | '') => {
    status.value = val === '' ? undefined : val
    currentPage.value = 1
    loadList()
  }

  return {
    list,
    total,
    currentPage,
    pageSize,
    status,
    loading,
    loadList,
    handlePageChange,
    handleStatusChange,
  }
}
