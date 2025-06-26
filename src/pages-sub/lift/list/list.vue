<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '电梯列表',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon
          name="arrow-left"
          @click="handleClickBack"
          :size="px2rpx(24)"
          color="white"
        ></wd-icon>
        <view class="title">{{ flag === 'file' ? '电梯档案' : '电梯监控' }}</view>
      </view>
      <view class="search-bar">
        <input
          confirm-type="search"
          @confirm="handleSearch"
          class="search-input"
          placeholder="请输入"
          :disable-default-padding="true"
          :adjust-position="false"
        />
        <button class="search-btn">
          <wd-icon name="search" color="white" :size="px2rpx(12)"></wd-icon>
        </button>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="scroll-box">
      <view class="container">
        <!-- 一级 -->
        <view
          v-if="currentLevel === LEVEL.FIRST"
          class="card-item-first"
          v-for="(item, idx) in liftList"
          :key="idx"
          @click="SecondClickItem(item)"
        >
          <view class="item-title">{{ item.name }}</view>
          <!-- 电梯在线状态 -->
          <!-- <view class="item-status">
            <wd-icon
              :name="getItemOnline(item, 'icon')"
              :size="px2rpx(16)"
              :color="getItemOnline(item, 'color')"
            ></wd-icon>
            <text :class="['item-status-text', getItemOnline(item, 'class')]">
              {{ getItemOnline(item, 'text') }}
            </text>
          </view> -->
          <view class="content-bottom">
            <view class="item-text">公司名称：{{ item.companyName }}</view>
            <view class="item-text">
              电梯数量：
              <span>{{ item.elevatorCount }}</span>
            </view>
          </view>
        </view>
        <!-- 二级 -->
        <view
          v-if="currentLevel === LEVEL.SECOND"
          class="card-item"
          v-for="(item, idx) in SecondList"
          :key="idx"
          @click="ThreeClickItem(item)"
        >
          <view class="item-title">{{ item.villageName }}</view>
          <view class="item-text">小区名称: {{ item.villageName }}</view>
          <view class="item-text">电梯数量: {{ item.elevatorCount }}</view>
        </view>
        <!-- 三级 -->
        <view
          v-if="currentLevel === LEVEL.THIRD"
          class="card-item"
          v-for="(item, idx) in ThreeList"
          :key="idx"
          @click="handleClickItem(item)"
        >
          <view class="item-title">{{ item.name }}</view>
          <!-- 电梯在线状态 -->
          <view class="item-status">
            <wd-icon
              :name="getItemOnline(item, 'icon')"
              :size="px2rpx(16)"
              :color="getItemOnline(item, 'color')"
            ></wd-icon>
            <text :class="['item-status-text', getItemOnline(item, 'class')]">
              {{ getItemOnline(item, 'text') }}
            </text>
          </view>
          <view class="item-text">公司名称：{{ item.companyName }}</view>
          <view class="item-text">维保人：{{ item.realname }}</view>
          <view class="item-text">维保人电话：{{ item.phone }}</view>

          <!-- <view class="elevator-count-container">
            <text>电梯数量：</text>
            <text class="elevator-count-number">{{ item.elevatorCount }}</text>
          </view> -->
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
/* components */
import wrapper from '@/layouts/wrapper.vue'
/* store */
import { useSystemStore } from '@/store'
/* service */
import { postLiftList } from '@/pages-sub/service/lift/lift'
import { ILiftListResponse } from '@/pages-sub/service/lift/type'
/* utils */
import { px2rpx } from '@/utils/tools'
/* constant */
import { COLOR_SECONDARY } from '@/common/constant'
import { indexPage, liftMonitorPage, liftFilePage } from '@/common/pages'

const systemStore = useSystemStore()

const flag = ref('')

onLoad((options) => {
  flag.value = options.flag
})

// 导航栏
function handleClickBack() {
  systemStore.resetTabBarIdx()
  uni.switchTab({ url: indexPage })
}

function handleSearch() {
  console.log('触发搜索事件 :>> ')
}

// 定义层级状态
const LEVEL = {
  FIRST: 1,
  SECOND: 2,
  THIRD: 3,
}

const currentLevel = ref(LEVEL.FIRST) // 当前层级状态

// 维修公司一级
const liftList = ref<ILiftListResponse[]>([])
// 二级
const SecondList = ref<ILiftListResponse[]>([])
console.log('SecondList :>> ', SecondList)
// 三级
const ThreeList = ref<ILiftListResponse[]>([])
console.log('ThreeList :>> ', ThreeList)

postLiftList({
  limit: '10',
  mode: 'group',
  page: '1',
})
  .then((result) => {
    liftList.value = result
  })
  .catch((err) => {
    console.log('postLiftList err :>> ', err)
  })

/* 根据 is_online 获取颜色、文字 */
const getItemOnline = (item: ILiftListResponse, type: 'color' | 'text' | 'class' | 'icon') => {
  const isOnline = item.isOnline === '1'
  switch (type) {
    case 'color':
      return isOnline ? 'rgb(83, 157, 243)' : 'rgb(171, 171, 171)'
    case 'class':
      return isOnline ? 'item-online' : 'item-offline'
    case 'icon':
      return isOnline ? 'check-circle-filled' : 'close-circle-filled'
    case 'text':
      return isOnline ? '在线' : '离线'
    default:
      return '' // 防止未知类型的意外情况
  }
}

/* 点击电梯信息、跳转电梯详情页 */
const handleClickItem = (item: ILiftListResponse) => {
  if (flag.value === 'file') {
    console.log('addElevator :>> click item', item)
    uni.navigateTo({ url: `${liftFilePage}?elevatorId=${item.elevatorId}` })
  } else {
    uni.navigateTo({ url: `${liftMonitorPage}?elevatorId=${item.elevatorId}` })
  }
}

// 二级点击调用接口
const SecondClickItem = (item: ILiftListResponse) => {
  if (!item.groupId) {
    console.log('缺少数据')
    return
  }
  currentLevel.value = LEVEL.SECOND
  postLiftList({
    limit: '100',
    mode: 'village',
    page: '1',
    group_id: item.groupId,
  })
    .then((result) => {
      SecondList.value = result
    })
    .catch((err) => {
      console.log('postLiftList err :>> ', err)
    })
}

// 三级点击调用接口
const ThreeClickItem = (item: ILiftListResponse) => {
  currentLevel.value = LEVEL.THIRD
  postLiftList({
    limit: '100',
    mode: 'elevator',
    village_id: item.villageId,
    group_id: item.groupId,
  })
    .then((result) => {
      ThreeList.value = result
    })
    .catch((err) => {
      console.log('postLiftList err :>> ', err)
    })
}
</script>

<style lang="scss" scoped>
$rpx-11: px2rpx(11);
$rpx-16: px2rpx(16);
$rpx-17: px2rpx(17);
$rpx-19: px2rpx(19);

$rpx-92: px2rpx(92);
$rpx150: px2rpx(150);
$rpx200: px2rpx(200);

.header {
  @extend %flex-column;
  gap: $rpx-10;
  padding: 0 $rpx-24 $rpx-10;

  .header-nav {
    @extend %flex-center;
    gap: $rpx-16;
    justify-content: flex-start;
    height: $rpx-32;
    background: $color-secondary;

    .title {
      @extend %font-size-xl;
      @extend %flex-center;
      height: $rpx-28;
      color: $color-white;
    }
  }

  .search-bar {
    @extend %flex-center;
    height: $rpx-40;
    padding: $rpx-8 $rpx-12;
    background: $color-white;
    border: $rpx-1 solid $color-border;
    border-radius: $rpx-20;

    .search-input {
      @extend %font-size-xs;
      flex-grow: 1;
      height: $rpx-24;
      color: $color-placeholder;
    }

    .search-btn {
      @extend %btn-reset;
      @extend %flex-center;
      flex-shrink: 0;
      width: $rpx-24;
      height: $rpx-24;
      background: $color-primary;
      border-radius: $rpx-8;
    }
  }
}

.scroll-box {
  flex-grow: 1;
  overflow: hidden;
  /* 内容区域 */
  .container {
    @extend %flex-column;
    gap: $rpx-16;
    justify-content: flex-start;
    height: 100%;
    overflow: scroll;
    background: $color-white;
    border-radius: $rpx-20 $rpx-20 0 0;
    @extend %padding-base;

    .card-item-first {
      position: relative;
      @extend %flex-column;
      gap: $rpx-6;
      justify-content: flex-start;
      padding: $rpx-12 $rpx-16 $rpx-12 $rpx-14;
      height: $rpx150;
      background: $color-white;
      border-color: $color-secondary;
      border-style: solid;
      border-width: $rpx-1 $rpx-1 $rpx-1 $rpx-3;
      border-radius: $rpx-14 $rpx-12 $rpx-12 $rpx-14;
      box-shadow: 0px $rpx-4 $rpx-8 0px $color-card-item-box-shadow;

      .content-bottom {
        margin-top: 16rpx; // 添加顶部间距使内容下移
      }
      .item-title {
        height: $rpx-19;
        font-size: 17px;
        font-weight: 700;
        line-height: 120%;
        color: rgb(0, 0, 0);
        text-align: left;
        letter-spacing: 0px;
      }
      .item-text {
        @extend %ellipsis;
        font-family: Lato;
        font-size: $rpx-16;
        font-weight: 400;
        color: rgb(88, 90, 102);
        text-align: left;
        letter-spacing: 0px;
        margin-bottom: 8rpx; // 增加文本间距
      }
    }

    .card-item {
      position: relative;
      @extend %flex-column;
      gap: $rpx-6;
      justify-content: flex-start;
      padding: $rpx-12 $rpx-16 $rpx-12 $rpx-14;

      background: $color-white;
      border-color: $color-secondary;
      border-style: solid;
      border-width: $rpx-1 $rpx-1 $rpx-1 $rpx-3;
      border-radius: $rpx-14 $rpx-12 $rpx-12 $rpx-14;
      box-shadow: 0px $rpx-4 $rpx-8 0px $color-card-item-box-shadow;

      .item-title {
        height: $rpx-19;
        font-size: 16px;
        font-weight: 700;
        line-height: 120%;
        color: rgb(0, 0, 0);
        text-align: left;
        letter-spacing: 0px;
      }
      .item-status {
        @extend %flex-between;
        position: absolute;
        top: $rpx-14;
        right: $rpx-24;
        gap: $rpx-8;
        .item-online {
          color: rgb(83, 157, 243);
        }

        .item-offline {
          color: rgb(171, 171, 171);
        }
        .item-status-text {
          font-family: Lato;
          font-size: 12px;
          font-weight: 400;
          line-height: 140%;
          text-align: left;
          letter-spacing: 0px;
        }
      }

      .item-text {
        @extend %ellipsis;
        height: $rpx-18;
        font-family: Lato;
        font-size: 12px;
        font-weight: 400;
        line-height: 140%;
        color: rgb(88, 90, 102);
        text-align: left;
        letter-spacing: 0px;
      }
    }
  }
}
</style>
