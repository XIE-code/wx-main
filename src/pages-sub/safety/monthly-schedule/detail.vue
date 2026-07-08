<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '月调度详情',
  },
}
</route>

<template>
  <SafetyDetailPage
    title="月调度详情"
    :fetch-detail="postMonthlyScheduleDetail"
    :submit-detail="postMonthlyScheduleSubmit"
  />
</template>

<script lang="ts" setup>
import SafetyDetailPage from '../components/safety-detail-page.vue'
import {
  postMonthlyScheduleDetail,
  postMonthlyScheduleSubmit,
} from '@/service/safety/monthly-schedule'
</script>
