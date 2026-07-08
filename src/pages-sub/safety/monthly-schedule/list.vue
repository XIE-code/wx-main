<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '月调度',
  },
}
</route>

<template>
  <SafetyListPage
    title="月调度"
    :detail-page="safetyMonthlyScheduleDetailPage"
    :fetch-list="postMonthlyScheduleList"
  />
</template>

<script lang="ts" setup>
import SafetyListPage from '../components/safety-list-page.vue'
import { postMonthlyScheduleList } from '@/service/safety/monthly-schedule'
import { safetyMonthlyScheduleDetailPage } from '@/common/pages'
</script>
