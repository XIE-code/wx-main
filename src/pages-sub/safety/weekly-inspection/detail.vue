<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '周排查详情',
  },
}
</route>

<template>
  <SafetyDetailPage
    title="周排查详情"
    :fetch-detail="postWeeklyInspectionDetail"
    :submit-detail="postWeeklyInspectionSubmit"
  />
</template>

<script lang="ts" setup>
import SafetyDetailPage from '../components/safety-detail-page.vue'
import {
  postWeeklyInspectionDetail,
  postWeeklyInspectionSubmit,
} from '@/service/safety/weekly-inspection'
</script>
