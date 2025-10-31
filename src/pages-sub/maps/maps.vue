<route lang="json5" type="home">
{
  style: {
    navigationBarTitleText: '地图监控',
  },
}
</route>

<template>
  <view class="page">
    <!-- #ifdef MP-WEIXIN || APP-PLUS -->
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
    >
      <view class="centered-search" :style="{ top: safeTop + 'px' }">
        <view class="back-btn" @click="goBack">
          <wd-icon name="arrow-left" size="24" />
        </view>
        <wd-search
          v-model="search"
          light
          placeholder-left
          @search="handleSearch"
          @clear="handleClearSearch"
        />
      </view>
    </map>
    <!-- #endif -->

    <!-- #ifdef H5 -->
    <view class="map-container">
      <tlbs-map
        ref="h5MapRef"
        class="map"
        id="h5Map"
        api-key="7UNBZ-IZUK7-SDIXP-HMZ4D-D-LIZK-QBBFN"
        :center="h5Center"
        :zoom="h5Zoom"
        @markerTap="handleMarkerTapH5"
        @map_inited="onH5MapInited"
      >
        <tlbs-multi-marker
          ref="h5MarkerRef"
          :geometries="h5Geometries"
          :styles="h5Styles"
          :options="h5Options"
          @click="onH5MarkerClick"
        />
      </tlbs-map>

      <view class="centered-search" :style="{ top: safeTop + 'px' }">
        <view class="back-btn" @click="handleClickBack">
          <wd-icon name="arrow-left" size="24" />
        </view>
        <wd-search
          v-model="search"
          light
          placeholder-left
          @search="handleSearch"
          @clear="handleClearSearch"
        />
      </view>
    </view>
    <!-- #endif -->

    <!-- 底部面板 -->
    <view
      class="bottom-sheet"
      :style="{ height: panelHeight + 'px' }"
      @touchend="onTouchEnd"
      @touchstart.stop.prevent="onTouchStart"
      @touchmove.stop.prevent="onTouchMove"
    >
      <view class="drag-handle"></view>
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
          <view class="elevator-card" :class="{ 'active-card': currentIndex === index }">
            <view class="card-header">
              <h1 class="card-title">{{ item.name }}</h1>
            </view>
            <view class="card-body">
              <view class="card-row">
                <wd-icon name="location" size="18" color="#FF0000" />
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
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, getCurrentInstance } from 'vue'
import QQMapWX from 'qqmap-wx-jssdk'
import { postLiftList } from '@/pages-sub/service/lift/lift'
import { indexPage } from '@/common/pages'
import { useSystemStore } from '@/store/system'

const systemStore = useSystemStore()

const qqmapsdk = new QQMapWX({ key: 'ND2BZ-7BL3U-6JKV7-GSGY3-QBI57-VHF7R' })
const platform = process.env.UNI_PLATFORM
console.log('当前平台：', platform)

const longitude = ref(0)
const latitude = ref(0)
const scale = ref(5)
const markers = ref<any[]>([])
const filteredLiftList = ref<any[]>([])
const mapCtx = ref<any>(null)
const selectedMarkerInfo = ref(null)

// 底部面板
const startY = ref(0)
const startHeight = ref(0)
const panelHeight = ref(300)
const minHeight = 80
const maxHeight = 500

const search = ref('')
const currentIndex = ref(0)
const safeTop = ref(0)

// H5端地图
const h5Center = ref({ lat: 0, lng: 0 })
const h5Zoom = ref(2)
const h5Geometries = ref<Array<any>>([])
const h5Styles = {
  marker: {
    width: 24,
    height: 30,
    anchor: { x: 12, y: 30 },
  },
}
const h5Options = {
  gridSize: 60,
  maxZoom: 15,
  minZoom: 3,
}

onMounted(() => {
  uni.getSystemInfo({
    success(res) {
      safeTop.value = res.statusBarHeight + 40
    },
  })
  initMap()
})

function initMap() {
  uni.getLocation({
    type: 'gcj02',
    success(res) {
      latitude.value = res.latitude
      longitude.value = res.longitude
      fetchLiftData()
    },
    fail() {
      latitude.value = 22.543099
      longitude.value = 114.057868
      fetchLiftData()
    },
  })
}

function fetchLiftData() {
  postLiftList({ mode: '', lift_name: '', limit: '9999999', page: '1' })
    .then((result) => {
      filteredLiftList.value = result.map((item) => ({
        latitude: item.latitude,
        longitude: item.longitude,
        address: item.address,
        realname: item.realname,
        name: item.name,
        phone: item.phone,
      }))

      markers.value = [
        {
          id: 0,
          latitude: latitude.value,
          longitude: longitude.value,
          title: '当前位置',
          width: 20,
          height: 30,
        },
        ...filteredLiftList.value.map((itm, idx) => ({
          id: idx + 1,
          latitude: itm.latitude,
          longitude: itm.longitude,
          title: itm.name,
          width: 20,
          height: 30,
        })),
      ]

      const geoms = filteredLiftList.value.map((itm, idx) => ({
        styleId: 'marker',
        position: {
          lat: itm.latitude,
          lng: itm.longitude,
        },
        id: String(idx + 1),
      }))
      h5Geometries.value = geoms

      if (filteredLiftList.value.length > 0) {
        h5Center.value = {
          lat: filteredLiftList.value[0].latitude,
          lng: filteredLiftList.value[0].longitude,
        }
        h5Zoom.value = 12
      }

      nextTick(() => {
        if (process.env.UNI_PLATFORM === 'mp-weixin' || process.env.UNI_PLATFORM === 'app-plus') {
          mapCtx.value = uni.createMapContext('map', getCurrentInstance())
        }
      })
    })
    .catch((err) => {
      console.error('postLiftList 错误：', err)
    })
}

// 小程序标记点点击
function handleMarkerTap(e: any) {
  const mid = e.markerId
  const found = markers.value.find((m) => m.id === mid)
  if (found) {
    selectedMarkerInfo.value = found
    focusOn(found)
  }
}

// H5 marker点击
function handleMarkerTapH5(evt: any) {
  console.log('H5 markerTap：', evt)
}
function onH5MarkerClick(evt: any) {
  console.log('H5 multiMarker click：', evt)
}
function onH5MapInited() {
  console.log('H5 地图初始化完毕')
}

// 点击卡片 -> 聚焦地图
function handleCardClick(item: any, idx: number) {
  currentIndex.value = idx
  focusOn(item)
}

// swiper 滑动切换 -> 聚焦地图
function onSwiperChange(e: any) {
  currentIndex.value = e.detail.current
  const it = filteredLiftList.value[currentIndex.value]
  if (it) focusOn(it)
}

// 核心函数：聚焦地图标记（小程序 + H5 通用）
function focusOn(item: any) {
  if (!item.latitude || !item.longitude) return

  if (process.env.UNI_PLATFORM === 'h5') {
    // H5
    h5Center.value = { lat: item.latitude, lng: item.longitude }
    h5Zoom.value = 15
  } else {
    // 小程序
    if (!mapCtx.value) {
      mapCtx.value = uni.createMapContext('map', getCurrentInstance())
    }
    latitude.value = item.latitude
    longitude.value = item.longitude
    scale.value = 18
    mapCtx.value.moveToLocation({
      latitude: item.latitude,
      longitude: item.longitude,
      success: () => console.log('地图跳转成功'),
      fail: (err: any) => console.error('地图跳转失败:', err),
    })
  }
}

// 拖拽面板
function onTouchStart(e: any) {
  startY.value = e.touches[0].clientY
  startHeight.value = panelHeight.value
}
function onTouchMove(e: any) {
  const delta = startY.value - e.touches[0].clientY
  let newH = startHeight.value + delta
  panelHeight.value = Math.max(minHeight, Math.min(maxHeight, newH))
}
function onTouchEnd() {
  if (panelHeight.value < minHeight + 100) panelHeight.value = minHeight
  else if (panelHeight.value > maxHeight - 100) panelHeight.value = maxHeight
}

// 搜索功能
function handleSearch() {
  if (!search.value.trim()) {
    fetchLiftData()
    return
  }
  postLiftList({ mode: '', lift_name: search.value, limit: '9999999', page: '1' })
    .then((result) => {
      filteredLiftList.value = result.map((item) => ({
        latitude: item.latitude,
        longitude: item.longitude,
        address: item.address,
        realname: item.realname,
        name: item.name,
        phone: item.phone,
      }))

      markers.value = [
        {
          id: 0,
          latitude: latitude.value,
          longitude: longitude.value,
          title: '当前位置',
          width: 20,
          height: 30,
        },
        ...filteredLiftList.value.map((itm, idx) => ({
          id: idx + 1,
          latitude: itm.latitude,
          longitude: itm.longitude,
          title: itm.name,
          width: 20,
          height: 30,
        })),
      ]

      const geoms2 = filteredLiftList.value.map((itm, idx) => ({
        styleId: 'marker',
        position: {
          lat: itm.latitude,
          lng: itm.longitude,
        },
        id: String(idx + 1),
      }))
      h5Geometries.value = geoms2

      if (filteredLiftList.value.length > 0) {
        focusOn(filteredLiftList.value[0])
      }
    })
    .catch((err) => {
      console.error('搜索出错', err)
    })
}

function handleClearSearch() {
  search.value = ''
  fetchLiftData()
}

// 返回上一页
// 导航栏
function handleClickBack() {
  systemStore.resetTabBarIdx()
  uni.switchTab({ url: indexPage })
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

.map-container {
  position: relative;
  height: 100vh;
  width: 100%;
}

.centered-search {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 8px;
}

.back-btn {
  padding: 5px;
  cursor: pointer;
  z-index: 10000;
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
  z-index: 1000;
}

.drag-handle {
  width: 60px;
  height: 6px;
  background: #ccc;
  border-radius: 3px;
  margin: 8px auto;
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
  transition: box-shadow 0.3s ease, transform 0.3s ease;
  box-shadow: rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px;
  transform: scale(0.9);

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
