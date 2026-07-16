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
          v-model="searchValue"
        />
        <button class="search-btn">
          <wd-icon name="search" color="white" :size="px2rpx(12)" @click="handleSearch"></wd-icon>
        </button>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="scroll-box">
      <view class="container">
        <!-- 一级列表 -->
        <template v-if="currentLevel === LEVEL.FIRST">
          <!-- 空状态 -->
          <view v-if="liftList.length === 0" class="empty-state">
            <text class="empty-icon">🏢</text>
            <text class="empty-title">暂无电梯数据</text>
            <text class="empty-desc">当前没有电梯数据</text>
          </view>
          <!-- 列表 -->
          <view
            v-else
            class="card-item-first"
            v-for="(item, idx) in liftList"
            :key="idx"
            @click="SecondClickItem(item)"
          >
            <view class="item-title-container">
              <view class="item-title">{{ item.name }}</view>
              <wd-icon name="arrow-right" color="#999" :size="px2rpx(20)"></wd-icon>
            </view>
            <view class="content-bottom">
              <view class="item-text">
                <wd-icon name="note" color="rgb(255, 176, 23)" :size="px2rpx(16)"></wd-icon>
                公司名称：{{ item.companyName }}
              </view>
              <view class="item-text">
                <wd-icon name="phone" color="rgb(255, 176, 23)" :size="px2rpx(16)"></wd-icon>
                电梯数量：
                <span>{{ item.elevatorCount }}</span>
              </view>
            </view>
          </view>
        </template>

        <!-- 二级列表 -->
        <template v-if="currentLevel === LEVEL.SECOND">
          <!-- 空状态 -->
          <view v-if="SecondList.length === 0" class="empty-state">
            <text class="empty-icon">📍</text>
            <text class="empty-title">暂无小区</text>
            <text class="empty-desc">当前没有小区数据</text>
          </view>
          <!-- 列表 -->
          <view
            v-else
            class="card-item"
            v-for="(item, idx) in SecondList"
            :key="idx"
            @click="ThreeClickItem(item)"
          >
            <view class="item-title">
              {{ item.villageName }}
              <wd-icon name="arrow-right" color="#999" :size="px2rpx(20)"></wd-icon>
            </view>
            <view class="item-text">
              <wd-icon name="lenovo" color="rgb(255, 176, 23)" :size="px2rpx(16)"></wd-icon>
              小区名称: {{ item.villageName }}
            </view>
            <view class="item-text">
              <wd-icon name="read" color="rgb(255, 176, 23)" :size="px2rpx(16)"></wd-icon>
              电梯数量: {{ item.elevatorCount }}
            </view>
          </view>
        </template>

        <!-- 三级列表 -->
        <template v-if="currentLevel === LEVEL.THIRD">
          <!-- 空状态 -->
          <view v-if="ThreeList.length === 0" class="empty-state">
            <text class="empty-icon">🔍</text>
            <text class="empty-title">{{ searchQuery ? '未找到电梯' : '暂无电梯' }}</text>
            <text class="empty-desc">
              {{ searchQuery ? '请尝试其他关键词' : '当前没有电梯数据' }}
            </text>
          </view>
          <!-- 列表 -->
          <view
            v-else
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
            <view class="item-text">
              <wd-icon name="note" color="rgb(255, 176, 23)" :size="px2rpx(16)"></wd-icon>
              公司名称：{{ item.companyName }}
            </view>
            <view class="item-text">
              <wd-icon name="star-on" color="rgb(255, 176, 23)" :size="px2rpx(16)"></wd-icon>
              维保人：{{ item.realname }}
            </view>
            <view class="item-text">
              <wd-icon name="phone" color="rgb(255, 176, 23)" :size="px2rpx(16)"></wd-icon>
              维保人电话：{{ item.phone }}
            </view>
          </view>
        </template>
      </view>
    </view>
    <!-- 添加电梯按钮 -->
    <view class="add-elevator-btn-container" v-if="flag === 'file'">
      <button class="add-elevator-btn" @click="handleAddElevator">
        <wd-icon name="add" :size="px2rpx(16)" color="white"></wd-icon>
        添加电梯
      </button>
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
import { liftMonitorPage, liftFilePage, liftEnterPage } from '@/common/pages'

const systemStore = useSystemStore()

/* 搜索 */
const searchValue = ref('')
// 真正用来搜索的请求条件
const searchQuery = ref('')

const flag = ref('')
onLoad((options) => {
  flag.value = options.flag
  if (options.search) {
    searchQuery.value = options.search
    searchValue.value = options.search
    currentLevel.value = LEVEL.THIRD
    fetchLiftList()
  } else {
    fetchDefaultList()
  }
})

// 导航栏
function handleClickBack() {
  systemStore.resetTabBarIdx()
  uni.navigateBack()
}

// 搜索电梯名称
function handleSearch() {
  searchQuery.value = searchValue.value.trim()
  if (!searchQuery.value) {
    fetchDefaultList()
    return
  }
  // 搜索电梯默认跳转到三级列表
  currentLevel.value = LEVEL.THIRD
  fetchLiftList()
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
// 三级
const ThreeList = ref<ILiftListResponse[]>([])

// 一级点击调用接口
const fetchDefaultList = () => {
  currentLevel.value = LEVEL.FIRST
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
}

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

// 添加跳转方法
const handleAddElevator = () => {
  uni.navigateTo({
    url: liftEnterPage,
  })
}

// searchValue 搜索获取电梯名称
const fetchLiftList = () => {
  postLiftList({
    limit: '100',
    mode: 'elevator',
    page: '1',
    lift_name: searchQuery.value,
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
$rpx-48: px2rpx(48);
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

// 添加电梯按钮容器样式
.add-elevator-btn-container {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  justify-content: center;
  padding: $rpx-16;
  background-color: white; // 根据需要设置背景色
  box-shadow: 0 $rpx-2 $rpx-4 rgba(0, 0, 0, 0.1); // 添加阴影
}

// 添加电梯按钮样式
.add-elevator-btn {
  display: flex;
  gap: $rpx-8;
  align-items: center;
  justify-content: center;
  width: 80%;
  height: $rpx-48;
  font-size: $rpx-16;
  color: white;
  background-color: $color-secondary;
  border: none;
  border-radius: $rpx-24;
  box-shadow: 0 $rpx-4 $rpx-8 rgba(0, 122, 255, 0.2);
  transition: all 0.3s ease;

  &:active {
    background-color: #0056b3;
    transform: scale(0.98);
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
    padding-bottom: $rpx200;
    overflow: scroll;
    background: $color-white;
    border-radius: $rpx-20 $rpx-20 0 0;
    @extend %padding-base;

    .card-item-first {
      position: relative;
      gap: $rpx-6;
      justify-content: flex-start;
      height: $rpx150;
      padding: $rpx-12 $rpx-16 $rpx-12 $rpx-14;
      cursor: pointer;
      background: $color-white;
      border-color: $color-secondary;
      border-style: solid;
      border-width: $rpx-4 $rpx-1 $rpx-1 $rpx-3;
      border-radius: $rpx-20 $rpx-12 $rpx-20 $rpx-12;
      box-shadow: 0px $rpx-6 $rpx-20 0px $color-card-item-box-shadow;
      // 添加过渡效果，让放大过程更平滑
      transition: transform 0.3s ease;
      @extend %flex-column;
      // 鼠标悬停时放大 1.05 倍
      &:hover {
        transform: scale(1.05) translateX(10px); // 放大 1.05 倍并向右平移 10px
      }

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
        margin-top: 26rpx;
        margin-bottom: 8rpx; // 增加文本间距
        font-family: Lato;
        font-size: $rpx-16;
        font-weight: 400;
        color: rgb(88, 90, 102);
        text-align: left;
        letter-spacing: 0px;
      }
      // 鼠标悬停时放大 1.05 倍
      &:hover {
        transform: scale(1.05);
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
      border-width: $rpx-4 $rpx-1 $rpx-1 $rpx-3;
      border-radius: $rpx-20 $rpx-12 $rpx-20 $rpx-12;
      box-shadow: 0px $rpx-4 $rpx-8 0px $color-card-item-box-shadow;
      // 添加过渡效果，让放大过程更平滑
      transition: transform 0.3s ease;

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
      // 鼠标悬停时放大 1.05 倍
      &:hover {
        transform: scale(1.05);
      }
    }
  }
}
.item-title-container {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}
// 定义新的卡片样式类
.new-card-style {
  padding: 1.25rem; // 对应 p-5
  cursor: pointer; // 对应 cursor-pointer
  background-color: white; // 对应 bg-white
  border: 1px solid #f3f4f6; // 对应 border border-gray-100
  border-radius: 1rem; // 对应 rounded-xl，1rem 约等于 16px
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06); // 对应 shadow-md
  transition: all 0.3s ease; // 对应 transition-all

  &:hover {
    box-shadow:
      0 20px 25px -5px rgba(0, 0, 0, 0.1),
      0 10px 10px -5px rgba(0, 0, 0, 0.04); // 对应 hover:shadow-xl
    transform: translateY(-2px); // 对应 hover:-translate-y-0.5
  }
}
// ===== 空状态 =====
.empty-state {
  display: flex;
  flex-direction: column;
  gap: $rpx-12;
  align-items: center;
  justify-content: center;
  padding: $rpx-80 $rpx-20;
  background: $color-white;
  border-radius: $rpx-16;

  .empty-icon {
    font-size: 80rpx;
    line-height: 1.2;
  }

  .empty-title {
    @extend %font-size-base;
    margin-top: $rpx-4;
    font-weight: 600;
    color: $gray-90;
  }

  .empty-desc {
    @extend %font-size-sm;
    color: $gray-70;
  }
}
</style>
