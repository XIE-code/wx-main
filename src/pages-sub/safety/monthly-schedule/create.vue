<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '新建月调度',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">新建月调度</view>
      </view>
      <view class="header-sub">创建草稿后将自动汇总本月运行与隐患数据</view>
    </view>

    <view class="scroll-box">
      <wd-loading v-if="loadingVillages" />

      <template v-else>
        <view class="form-card">
          <view class="form-item" @click="openVillagePicker">
            <text class="form-label required">所属小区</text>
            <view class="form-value">
              <text :class="selectedVillage ? '' : 'placeholder'">
                {{ selectedVillage?.name || '请选择小区' }}
              </text>
              <wd-icon name="arrow-right" :size="px2rpx(16)" color="#999" />
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">年份</text>
            <view class="form-input-wrap">
              <input class="form-input" type="number" v-model="yearStr" placeholder="默认当年" />
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">月份</text>
            <view class="form-input-wrap">
              <input class="form-input" type="number" v-model="monthStr" placeholder="默认当月" />
            </view>
          </view>
        </view>

        <button class="submit-btn" :disabled="submitting" @click="handleCreate">
          {{ submitting ? '创建中...' : '创建草稿' }}
        </button>
      </template>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import { postDailyDashboard } from '@/service/safety/daily-control'
import { postMonthlyScheduleCreateDraft } from '@/service/safety/monthly-schedule'
import { safetyMonthlyScheduleDetailPage } from '@/common/pages'

interface IVillageOption {
  id: number
  name: string
}

const now = new Date()
const currentYear = now.getFullYear()
const currentMonth = now.getMonth() + 1

const loadingVillages = ref(true)
const submitting = ref(false)
const villageOptions = ref<IVillageOption[]>([])
const selectedVillageId = ref<number | null>(null)
const yearStr = ref(String(currentYear))
const monthStr = ref(String(currentMonth))

const selectedVillage = computed(() =>
  villageOptions.value.find((item) => item.id === selectedVillageId.value),
)

const loadVillages = async () => {
  loadingVillages.value = true
  try {
    const res = await postDailyDashboard()
    const map = new Map<number, string>()
    for (const item of res.elevators || []) {
      if (item.villageId && item.villageName) {
        map.set(item.villageId, item.villageName)
      }
    }
    villageOptions.value = Array.from(map.entries()).map(([id, name]) => ({ id, name }))
    if (villageOptions.value.length === 1) {
      selectedVillageId.value = villageOptions.value[0].id
    }
  } catch {
    villageOptions.value = []
  } finally {
    loadingVillages.value = false
  }
}

const openVillagePicker = () => {
  if (villageOptions.value.length === 0) {
    uni.showToast({ title: '暂无可选小区', icon: 'none' })
    return
  }
  uni.showActionSheet({
    itemList: villageOptions.value.map((item) => item.name),
    success: (res) => {
      selectedVillageId.value = villageOptions.value[res.tapIndex].id
    },
  })
}

const handleBack = () => uni.navigateBack()

const handleCreate = async () => {
  if (!selectedVillageId.value) {
    uni.showToast({ title: '请选择小区', icon: 'none' })
    return
  }

  const year = yearStr.value.trim() ? Number(yearStr.value) : undefined
  const month = monthStr.value.trim() ? Number(monthStr.value) : undefined

  if (yearStr.value.trim() && (!Number.isInteger(year) || year! < 2000 || year! > 2100)) {
    uni.showToast({ title: '年份格式不正确', icon: 'none' })
    return
  }
  if (monthStr.value.trim() && (!Number.isInteger(month) || month! < 1 || month! > 12)) {
    uni.showToast({ title: '月份应为 1-12', icon: 'none' })
    return
  }

  submitting.value = true
  try {
    const res = await postMonthlyScheduleCreateDraft({
      villageId: selectedVillageId.value,
      year,
      month,
    })
    uni.showToast({ title: '创建成功', icon: 'success' })
    setTimeout(() => {
      uni.redirectTo({ url: `${safetyMonthlyScheduleDetailPage}?id=${res.id}` })
    }, 500)
  } catch (err: any) {
    uni.showToast({ title: err?.msg || err?.message || '创建失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onLoad(() => loadVillages())
</script>

<style lang="scss" scoped>
.header {
  padding: $rpx-16 $rpx-24;
  color: $color-white;

  .header-nav {
    @extend %flex-center;
    gap: $rpx-12;
    justify-content: flex-start;

    .title {
      @extend %font-size-lg;
      font-weight: 600;
    }
  }

  .header-sub {
    @extend %font-size-sm;
    margin-top: $rpx-8;
    opacity: 0.9;
  }
}

.scroll-box {
  flex: 1;
  padding: $rpx-16;
  overflow: scroll;
  background: #f5f5f5;
  border-radius: $rpx-16 $rpx-16 0 0;
}

.form-card {
  padding: $rpx-16;
  background: $color-white;
  border-radius: $rpx-8;
}

.form-item {
  @extend %flex-between;
  gap: $rpx-12;
  padding: $rpx-16 0;
  border-bottom: $rpx-1 solid $color-border;

  &:last-of-type {
    border-bottom: none;
  }

  .form-label {
    flex-shrink: 0;
    @extend %font-size-base;
    color: $color-gray-90;

    &.required::before {
      margin-right: $rpx-4;
      color: $color-secondary;
      content: '*';
    }
  }

  .form-value {
    @extend %flex-center;
    flex: 1;
    gap: $rpx-4;
    justify-content: flex-end;
    text-align: right;
    @extend %font-size-base;

    .placeholder {
      color: $color-gray-70;
    }
  }

  .form-input-wrap {
    flex: 1;
  }

  .form-input {
    width: 100%;
    @extend %font-size-base;
    text-align: right;
  }
}

.submit-btn {
  width: 100%;
  margin-top: $rpx-24;
  color: $color-white;
  background: $color-secondary;
  border-radius: $rpx-8;
}
</style>
