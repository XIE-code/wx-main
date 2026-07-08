<!-- 自定义组件 -->

<template>
  <view class="tab-bar">
    <view
      v-for="item in tabBars"
      :key="item.idx"
      :class="['item', item.idx === tabBarIdx ? 'currentItem' : '']"
      @tap="handleChangeItem(item)"
    >
      <image :src="item.idx === tabBarIdx ? item.selectSvg : item.svg" class="item-svg"></image>
      <view v-if="item.idx === tabBarIdx">{{ item.text }}</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
/* store */
import { useSystemStore } from '@/store/system'
import { useUserStore } from '@/store'
import { isPropertySafetyOfficer } from '@/common/company-type'
/* svg */
import { tabbarStatic } from '@/common/static'
import {
  indexPage,
  maintenancePage,
  personalPage,
  forewarningPage,
  safetyIndexPage,
  safetyTodoPage,
} from '@/common/pages'

interface TabBarItem {
  idx: number
  svg: string
  selectSvg: string
  path: string
  text: string
  useRedirect?: boolean
}

const systemStore = useSystemStore()
const userStore = useUserStore()

const tabBarIdx = ref(systemStore.getTabBarIdx())

watch(
  () => systemStore.getTabBarIdx(),
  (newIdx) => {
    tabBarIdx.value = newIdx
  },
  { immediate: true },
)

const maintainerTabs: TabBarItem[] = [
  {
    idx: 0,
    svg: tabbarStatic.home,
    selectSvg: tabbarStatic.homeSelect,
    path: indexPage,
    text: '首页',
  },
  {
    idx: 1,
    svg: tabbarStatic.maintenance,
    selectSvg: tabbarStatic.maintenanceSelect,
    path: maintenancePage,
    text: '保养',
  },
  {
    idx: 2,
    svg: tabbarStatic.urgentRepair,
    selectSvg: tabbarStatic.urgentRepairSelect,
    path: forewarningPage,
    text: '急修',
  },
  {
    idx: 3,
    svg: tabbarStatic.personal,
    selectSvg: tabbarStatic.personalSelect,
    path: personalPage,
    text: '个人',
  },
]

const safetyTabs: TabBarItem[] = [
  {
    idx: 0,
    svg: tabbarStatic.home,
    selectSvg: tabbarStatic.homeSelect,
    path: safetyIndexPage,
    text: '首页',
  },
  {
    idx: 1,
    svg: tabbarStatic.maintenance,
    selectSvg: tabbarStatic.maintenanceSelect,
    path: safetyTodoPage,
    text: '待办',
    useRedirect: true,
  },
  {
    idx: 2,
    svg: tabbarStatic.personal,
    selectSvg: tabbarStatic.personalSelect,
    path: personalPage,
    text: '我的',
  },
]

const tabBars = computed(() =>
  isPropertySafetyOfficer(userStore.userInfo.companyType) ? safetyTabs : maintainerTabs,
)

const handleChangeItem = (item: TabBarItem) => {
  systemStore.setTabBarIdx(item.idx)
  if (item.useRedirect) {
    uni.redirectTo({ url: item.path })
  } else {
    uni.switchTab({ url: item.path })
  }
}
</script>

<script lang="ts">
export default {}
</script>

<style scoped lang="scss">
$rpx-42: px2rpx(42);
$rpx-105: px2rpx(105);

.tab-bar {
  position: fixed;
  bottom: 0;
  gap: $rpx-16;
  justify-content: space-around;
  width: 100%;
  height: $rpx-90;
  padding: $rpx-16 $rpx-24;
  background: white;
  @extend %flex-center;

  .item {
    width: $rpx-60;
    height: $rpx-60;
    padding: $rpx-16;

    .item-svg {
      width: $rpx-24;
      height: $rpx-24;
    }
    .item-text {
      font-size: $rpx-14;
      color: #666;
    }
  }
  .currentItem {
    @extend %flex-center;
    gap: $rpx-8;
    width: $rpx-105;
    height: $rpx-42;
    padding: $rpx-9 $rpx-16;
    color: rgb(83, 157, 243);
    background: rgba(83, 157, 243, 0.37);
    border-radius: $rpx-16;
  }
}
</style>
