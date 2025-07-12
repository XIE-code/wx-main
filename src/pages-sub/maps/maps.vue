<!-- 使用 type="home" 属性设置首页，其他页面不需要设置，默认为page；推荐使用json5，更强大，且允许注释 -->
<route lang="json5" type="home">
{
  style: {
    navigationBarTitleText: '地图监控',
  },
}
</route>

<template>
  <view class="page">
    <!-- 地图 -->
    <map
      id="map"
      :longitude="longitude"
      :latitude="latitude"
      :markers="markers"
      :scale="scale"
      class="map"
      show-location
      enable-cluster
      @markertap="handleMarkerTap"
      @ready="initMarkerCluster"
    >
      <view class="centered-search" :style="{ top: safeTop + 'px' }">
        <!-- 返回按钮 -->
        <view class="back-btn" @click="goBack">
          <wd-icon name="arrow-left" size="24" />
        </view>
        <!-- 搜索栏 -->
        <wd-search
          v-model="search"
          light
          placeholder-left
          @search="handleSearch"
          @clear="handleClearSearch"
        ></wd-search>
      </view>
    </map>

    <view
      class="bottom-sheet"
      :style="{ height: panelHeight + 'px' }"
      @touchend="onTouchEnd"
      @touchstart.stop.prevent="onTouchStart"
      @touchmove.stop.prevent="onTouchMove"
    >
      <!-- 顶部拖动指示条 -->
      <view class="drag-handle"></view>
      <!-- 添加无数据提示 -->
      <view v-if="filteredLiftList.length === 0 && search" class="no-data">
        <wd-icon name="search" size="48" color="#999" />
        <text class="no-data-text">暂无搜索结果</text>
      </view>
      <swiper
        class="panel-swiper"
        :current="currentIndex"
        :display-multiple-items="1.3"
        :next-margin="'3px'"
        :previous-margin="'3px'"
        circular
        @change="onSwiperChange"
      >
        <swiper-item
          class="panel-content"
          v-for="(item, index) in filteredLiftList"
          :key="index"
          @click="handleCardClick(item, index)"
        >
          <!-- 电梯信息卡片 -->
          <view class="elevator-card" :class="{ 'active-card': currentIndex === index }">
            <view class="card-header">
              <h1 class="card-title">{{ item.name }}</h1>
            </view>
            <view class="card-body">
              <view class="card-row">
                <wd-icon name="location" size="18" color="#FF0000 " />
                <text class="card-text">{{ item.address }}</text>
              </view>
              <view class="card-row">
                <wd-icon name="user" size="18" color="#008080" />
                <text class="card-text">维保人员：{{ item.realname }}</text>
              </view>
              <view class="card-row">
                <wd-icon name="phone" size="18" color="#33FFFF" />
                <text class="card-text">联系电话：{{ item.phone }}</text>
              </view>
            </view>
          </view>
        </swiper-item>
      </swiper>
      <!-- 内容区域 -->
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import QQMapWX from 'qqmap-wx-jssdk'

import { postLiftList } from '@/pages-sub/service/lift/lift'

const qqmapsdk = new QQMapWX({
  key: 'ND2BZ-7BL3U-6JKV7-GSGY3-QBI57-VHF7R',
})

const latitude = ref(0)
const longitude = ref(0)
const markers = ref([])
// 存储当前选中标记点的信息
const selectedMarkerInfo = ref(null)

const scale = ref(5) // 默认缩放级别

// 拖动相关
const startY = ref(0)
const startHeight = ref(0)
const panelHeight = ref(300) // 默认展开高度
const minHeight = 80
const maxHeight = 500

onMounted(() => {
  const isAndroid = uni.getSystemInfoSync().platform === 'android'

  if (isAndroid) {
    uni.authorize({
      scope: 'scope.userLocation',
      success: () => initMap(),
      fail: () => {
        uni.showModal({
          title: '提示',
          content: '需要位置权限才能使用地图功能',
          showCancel: false,
        })
      },
    })
  } else {
    initMap()
  }
})
const initMap = () => {
  mapCtx.value = uni.createMapContext('map', getCurrentInstance())

  // 检查网络状态
  uni.getNetworkType({
    success: (res) => {
      if (res.networkType === 'none') {
        uni.showToast({
          title: '网络不可用，请检查网络连接',
          icon: 'none',
        })
        return
      }
      loadMapData()
    },
  })
}

const loadMapData = (retryCount = 0) => {
  uni.getLocation({
    type: 'gcj02',
    success(res) {
      latitude.value = res.latitude
      longitude.value = res.longitude
      fetchLiftData()
    },
    fail() {
      if (retryCount < 3) {
        setTimeout(() => loadMapData(retryCount + 1), 1000)
      } else {
        // 使用默认位置
        latitude.value = 22.543099
        longitude.value = 114.057868
        fetchLiftData()
      }
    },
  })
}

// 处理标记点点击事件
const handleMarkerTap = (e) => {
  const markerId = e.markerId
  const clickedMarker = markers.value.find((marker) => marker.id === markerId)
  if (clickedMarker) {
    selectedMarkerInfo.value = clickedMarker
  }
}

function onTouchStart(e) {
  startY.value = e.touches[0].clientY
  startHeight.value = panelHeight.value
}

function onTouchMove(e) {
  const delta = startY.value - e.touches[0].clientY
  let newHeight = startHeight.value + delta
  panelHeight.value = Math.max(minHeight, Math.min(maxHeight, newHeight))
}

function onTouchEnd() {
  // 吸附逻辑
  if (panelHeight.value < minHeight + 100) {
    panelHeight.value = minHeight
  } else if (panelHeight.value > maxHeight - 100) {
    panelHeight.value = maxHeight
  }
}

// Search搜索
const search = ref('')
console.log(search.value)

// 返回上一页函数
const goBack = () => {
  uni.navigateBack({
    delta: 1,
    fail: (err) => {
      console.error('返回失败:', err)
    },
  })
}

// 顶部安全距离
const safeTop = ref(0)
onMounted(() => {
  uni.getSystemInfo({
    success: (res) => {
      // 获取状态栏高度
      const statusBarHeight = res.statusBarHeight
      // 自定义额外间距
      const extraPadding = 40
      safeTop.value = statusBarHeight + extraPadding
    },
    fail: (err) => {
      console.error('获取系统信息失败:', err)
    },
  })
})

// 定义一个新的类型来存储筛选后的数据
interface FilteredLiftInfo {
  longitude: number
  latitude: number
  address: string
  realname: string
  name: string
  phone: number
}

// 添加地图上下文引用
const mapCtx = ref<any>(null)
const filteredLiftList = ref<FilteredLiftInfo[]>([]) // 存储筛选后的电梯列表

function fetchLiftData() {
  postLiftList({
    mode: '',
    lift_name: '',
    limit: '9999999',
    page: '1',
  })
    .then((result) => {
      console.log('标记点数量:', result.length) // 确认数据量
      console.log(
        '标记点坐标示例:',
        result.slice(0, 3).map((i) => [i.latitude, i.longitude]),
      )
      filteredLiftList.value = result.map((item) => ({
        longitude: item.longitude,
        latitude: item.latitude,
        address: item.address,
        realname: item.realname,
        name: item.name,
        phone: item.phone,
      }))

      // 准备标记点数据
      markers.value = [
        {
          id: 0,
          latitude: latitude.value,
          longitude: longitude.value,
          title: '当前位置',
          width: 20,
          height: 30,
        },
        ...filteredLiftList.value.map((item, index) => ({
          id: index + 1,
          latitude: item.latitude,
          longitude: item.longitude,
          title: item.name,
          width: 20,
          height: 30,
        })),
      ]

      // 初始化聚合
      nextTick(() => {
        initMarkerCluster()
      })
    })
    .catch((err) => {
      console.log('postLiftList err :>> ', err)
    })
}

// 初始化聚合
const initMarkerCluster = () => {
  if (!mapCtx.value) {
    mapCtx.value = uni.createMapContext('map', getCurrentInstance())
  }

  // 确保地图已准备好
  nextTick(() => {
    if (markers.value.length > 0) {
      mapCtx.value.initMarkerCluster({
        enableDefaultStyle: false,
        zoomOnClick: true,
        gridSize: 10,
        minimumClusterSize: 2, // 建议设置为2或更大
        markers: markers.value,
        complete: (res: any) => {
          console.log('聚合初始化完成', res)
        },
        fail: (err) => {
          console.error('聚合初始化失败:', err)
        },
      })
    }
  })
}
// 当前显示的卡片索引
const currentIndex = ref(0)

// 卡片点击处理
const handleCardClick = (item: FilteredLiftInfo, index: number) => {
  currentIndex.value = index
  focusOnMarker(item)
}

// 聚焦到指定标记点
const focusOnMarker = (item: FilteredLiftInfo) => {
  if (!item.latitude || !item.longitude) return

  // 更新地图中心点
  latitude.value = item.latitude
  longitude.value = item.longitude

  scale.value = 18 // 设置合适的缩放级别

  if (!mapCtx.value) {
    mapCtx.value = uni.createMapContext('map', getCurrentInstance())
  }

  // 跳转到指定位置并设置缩放级别
  mapCtx.value.moveToLocation({
    latitude: item.latitude,
    longitude: item.longitude,
    duration: 300,
    scale: 18, // 设置合适的缩放级别
    success: () => {
      console.log('地图跳转成功')
    },
    fail: (err) => {
      console.error('地图跳转失败:', err)
    },
  })
}

// swiper切换回调
const onSwiperChange = (e) => {
  currentIndex.value = e.detail.current
  const currentItem = filteredLiftList.value[currentIndex.value]
  if (currentItem) {
    focusOnMarker(currentItem)
  }
}

// 搜索处理
const handleSearch = () => {
  if (!search.value.trim()) {
    // 如果搜索内容为空，恢复原始数据
    fetchLiftData()
    return
  }

  postLiftList({
    mode: '',
    lift_name: search.value,
    limit: '9999999',
    page: '1',
  })
    .then((result) => {
      filteredLiftList.value = result.map((item) => ({
        longitude: item.longitude,
        latitude: item.latitude,
        address: item.address,
        realname: item.realname,
        name: item.name,
        phone: item.phone,
      }))
      console.log('搜索结果数量:', filteredLiftList.value.length)

      // 更新标记点数据
      markers.value = [
        {
          id: 0,
          latitude: latitude.value,
          longitude: longitude.value,
          title: '当前位置',
          width: 20,
          height: 30,
        },
        ...filteredLiftList.value.map((item, index) => ({
          id: index + 1,
          latitude: item.latitude,
          longitude: item.longitude,
          title: item.name,
          width: 20,
          height: 30,
        })),
      ]

      // 如果有搜索结果，跳转到第一个结果的位置
      if (filteredLiftList.value.length > 0) {
        currentIndex.value = 0
        focusOnMarker(filteredLiftList.value[0])
      }
    })
    .catch((err) => {
      console.log('搜索失败:', err)
    })
}

// 清除搜索处理
const handleClearSearch = () => {
  search.value = ''
  resetSearchResults()
}

// 重置搜索结果
const resetSearchResults = () => {
  fetchLiftData() // 重新获取原始数据
  currentIndex.value = 0 // 重置当前选中索引
}
</script>

<style lang="scss" scoped>
.page {
  position: relative;
  height: 100vh;
  overflow: hidden;
}

.map {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
/* 新增搜索框样式 */
.centered-search {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}

.back-btn {
  padding: 5px;
  cursor: pointer;
}

.bottom-sheet {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background: #fff;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  overflow: hidden;
  transition: height 0.2s ease;
}

.drag-handle {
  width: 60px;
  height: 6px;
  background: #ccc;
  border-radius: 3px;
  margin: 8px auto;
}

.panel-scroll {
  height: calc(100% - 20px);
}

.elevator-card {
  width: 300px;
  height: 260px;
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  border-left: 8px solid #2196f3;
  border-right: 2px solid #6086a5;
  transition: box-shadow 0.3s ease;
  box-shadow: rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px;
  transform: scale(0.9);
  transition: all 0.3s ease;
  &.active-card {
    border-left: 8px solid #ff0000;
    transform: scale(1);
    .card-title {
      color: #ff0000;
    }
  }
  &:hover {
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
  }

  .swiper-item.active .elevator-card {
    transform: scale(1); // 当前卡片放大效果
  }

  .card-header {
    margin-bottom: 16px;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
    .card-title {
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }
  }

  .card-body {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .card-row {
      display: flex;
      align-items: center;
      gap: 8px;

      .card-text {
        font-size: 14px;
        color: #555;
        line-height: 20px;
      }
    }
  }
}

.no-data {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 40px;

  .no-data-text {
    margin-top: 16px;
    font-size: 16px;
    color: #999;
  }
}
</style>
