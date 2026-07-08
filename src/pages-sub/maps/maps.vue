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
      <view class="map-top-controls" :style="{ top: safeTop + 'px' }">
        <view class="centered-search">
          <view class="back-btn" @click="handleClickBack">
            <wd-icon name="arrow-left" size="24" />
          </view>
          <wd-search
            v-model="search"
            light
            placeholder-left
            class="map-search"
            @search="handleSearch"
            @clear="handleClearSearch"
          />
        </view>
        <view v-if="showStaffLiveEntry" class="staff-live-entry" @click="goStaffLiveLocations">
          <view class="staff-live-entry-row">
            <view class="staff-live-entry-main">
              <wd-icon name="user" size="20" color="#1976d2" />
              <text class="staff-live-entry-title">维保人员实时位置</text>
            </view>
            <wd-icon name="arrow-right" size="18" color="#90a4ae" />
          </view>
          <text class="staff-live-entry-hint">查看维保人员实时位置</text>
        </view>
      </view>
    </map>
    <!-- #endif -->

    <!-- #ifdef H5 -->
    <view class="map-container">
      <tlbs-map
        ref="h5MapRef"
        class="map"
        id="h5Map"
        :api-key="qqMapApiKey"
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

      <view class="map-top-controls" :style="{ top: safeTop + 'px' }">
        <view class="centered-search">
          <view class="back-btn" @click="handleClickBack">
            <wd-icon name="arrow-left" size="24" />
          </view>
          <wd-search
            v-model="search"
            light
            placeholder-left
            class="map-search"
            @search="handleSearch"
            @clear="handleClearSearch"
          />
        </view>
        <view v-if="showStaffLiveEntry" class="staff-live-entry" @click="goStaffLiveLocations">
          <view class="staff-live-entry-row">
            <view class="staff-live-entry-main">
              <wd-icon name="user" size="20" color="#1976d2" />
              <text class="staff-live-entry-title">维保人员实时位置</text>
            </view>
            <wd-icon name="arrow-right" size="18" color="#90a4ae" />
          </view>
          <text class="staff-live-entry-hint">查看维保人员实时位置</text>
        </view>
      </view>
    </view>
    <!-- #endif -->

    <!-- 底部面板 -->
    <!-- 拖拽手势只绑在 drag-handle 上：整面板 touchstart.prevent 会冒泡吞掉子元素点击（如导航按钮） -->
    <view class="bottom-sheet" :style="{ height: panelHeight + 'px' }">
      <view
        class="drag-handle"
        @touchend="onTouchEnd"
        @touchstart.stop.prevent="onTouchStart"
        @touchmove.stop.prevent="onTouchMove"
      ></view>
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
        :circular="filteredLiftList.length > 1"
        @change="onSwiperChange"
      >
        <swiper-item
          class="panel-content"
          v-for="(item, index) in filteredLiftList"
          :key="item.elevatorId ?? `lift-${index}`"
          @click="handleCardClick(item, index)"
        >
          <view class="elevator-card" :class="{ 'active-card': currentIndex === index }">
            <view class="card-header">
              <h1 class="card-title">{{ item.name }}</h1>
              <view class="card-header-actions">
                <wd-button type="primary" size="small" plain @click.stop="openLiftNavigation(item)">
                  导航
                </wd-button>
              </view>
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
import { ref, computed, onMounted, nextTick, getCurrentInstance } from 'vue'
import { postLiftList } from '@/pages-sub/service/lift/lift'
import type { ILiftListResponse } from '@/pages-sub/service/lift/type'
import { indexPage } from '@/common/pages'
import { useUserStore } from '@/store'
import { useSystemStore } from '@/store/system'

const systemStore = useSystemStore()
const userStore = useUserStore()

/**
 * 企业账户（jobs === 2），或个人账户（jobs === 1）且在任一分组为维保小组长（level > 1，与报修详情权限一致）
 * 时显示「维保人员实时位置」入口
 */
const showStaffLiveEntry = computed(() => {
  const jobs = Number(userStore.userInfo.jobs)
  if (jobs === 2) return true
  if (jobs !== 1) return false
  const levelList = userStore.userInfo.level
  if (!Array.isArray(levelList) || levelList.length === 0) return false
  return levelList.some((item: { level?: number }) => Number(item?.level) > 1)
})

function goStaffLiveLocations() {
  uni.navigateTo({ url: '/pages-sub/maps/staff-live-locations' })
}

/** 无定位权限时的默认中心（深圳） */
const DEFAULT_LAT = 22.543099
const DEFAULT_LNG = 114.057868
/** 地图需一次拉全量时的上限（与后端约定） */
const LIFT_LIST_LIMIT = '9999999'
const MY_MARKER_ID = 0
const qqMapApiKey = (import.meta.env.VITE_QQMAP_KEY as string) || ''

type LiftMapItem = {
  elevatorId?: number
  latitude: number
  longitude: number
  address?: string
  realname?: string
  name?: string
  phone?: string | number
}

const longitude = ref(0)
const latitude = ref(0)
const scale = ref(5)
const markers = ref<any[]>([])
const filteredLiftList = ref<LiftMapItem[]>([])
const mapCtx = ref<any>(null)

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

function mapToLiftItems(list: ILiftListResponse[]): LiftMapItem[] {
  return list
    .map((item) => ({
      elevatorId: item.elevatorId,
      latitude: Number(item.latitude),
      longitude: Number(item.longitude),
      address: item.address,
      realname: item.realname,
      name: item.name,
      phone: item.phone,
    }))
    .filter((i) => Number.isFinite(i.latitude) && Number.isFinite(i.longitude))
}

function rebuildMarkers(lifts: LiftMapItem[]) {
  markers.value = [
    {
      id: MY_MARKER_ID,
      latitude: latitude.value,
      longitude: longitude.value,
      title: '我的位置',
      width: 20,
      height: 30,
    },
    ...lifts.map((itm, idx) => ({
      id: idx + 1,
      latitude: itm.latitude,
      longitude: itm.longitude,
      title: itm.name ?? '电梯',
      width: 20,
      height: 30,
    })),
  ]

  h5Geometries.value = lifts.map((itm, idx) => ({
    styleId: 'marker',
    position: { lat: itm.latitude, lng: itm.longitude },
    id: String(idx + 1),
  }))

  if (lifts.length > 0) {
    h5Center.value = { lat: lifts[0].latitude, lng: lifts[0].longitude }
    h5Zoom.value = 12
  }
}

function ensureMapContext() {
  if (process.env.UNI_PLATFORM === 'mp-weixin' || process.env.UNI_PLATFORM === 'app-plus') {
    mapCtx.value = uni.createMapContext('map', getCurrentInstance())
  }
}

function applyLiftListResult(
  result: ILiftListResponse[],
  opts?: { focusFirst?: boolean; resetSwiperIndex?: boolean },
) {
  const lifts = mapToLiftItems(result)
  filteredLiftList.value = lifts
  rebuildMarkers(lifts)
  if (opts?.resetSwiperIndex !== false) currentIndex.value = 0
  nextTick(ensureMapContext)
  if (opts?.focusFirst && lifts[0]) focusOn(lifts[0])
}

onMounted(() => {
  uni.getSystemInfo({
    success(res) {
      safeTop.value = (res.statusBarHeight ?? 0) + 40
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
      latitude.value = DEFAULT_LAT
      longitude.value = DEFAULT_LNG
      fetchLiftData()
    },
  })
}

function fetchLiftData() {
  postLiftList({ mode: '', lift_name: '', limit: LIFT_LIST_LIMIT, page: '1' })
    .then((result) => {
      applyLiftListResult(result, { focusFirst: false })
    })
    .catch((err) => {
      console.error('postLiftList 错误：', err)
    })
}

// 小程序标记点点击
function handleMarkerTap(e: any) {
  const mid = e.markerId
  const found = markers.value.find((m) => m.id === mid)
  if (!found || mid === MY_MARKER_ID) return
  const liftIdx = mid - 1
  if (liftIdx >= 0 && liftIdx < filteredLiftList.value.length) {
    currentIndex.value = liftIdx
  }
  focusOn({
    latitude: found.latitude,
    longitude: found.longitude,
  })
}

// H5 marker点击（tlbs 事件结构因版本可能不同，优先同步索引）
function handleMarkerTapH5() {}
function onH5MarkerClick(evt: any) {
  const raw = evt?.detail?.geometry?.id ?? evt?.geometry?.id
  if (raw == null) return
  const id = String(raw)
  const liftIdx = Number(id) - 1
  if (liftIdx >= 0 && liftIdx < filteredLiftList.value.length) {
    currentIndex.value = liftIdx
    focusOn(filteredLiftList.value[liftIdx])
  }
}
function onH5MapInited() {
  ensureMapContext()
}

// 点击卡片 -> 聚焦地图
function handleCardClick(item: any, idx: number) {
  currentIndex.value = idx
  focusOn(item)
}

/** 调起系统/微信地图，用户可在地图内选择导航至该电梯（坐标为 gcj02，与 getLocation 一致） */
function openLiftNavigation(item: LiftMapItem) {
  const lat = Number(item.latitude)
  const lng = Number(item.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    uni.showToast({ title: '暂无位置信息', icon: 'none' })
    return
  }
  uni.openLocation({
    latitude: lat,
    longitude: lng,
    name: String(item.name ?? '电梯位置'),
    address: String(item.address ?? ''),
    scale: 16,
    fail(err) {
      console.error('openLocation', err)
      uni.showToast({ title: '无法打开地图', icon: 'none' })
    },
  })
}

// swiper 滑动切换 -> 聚焦地图
function onSwiperChange(e: any) {
  currentIndex.value = e.detail.current
  const it = filteredLiftList.value[currentIndex.value]
  if (it) focusOn(it)
}

// 聚焦地图标记（小程序 + H5）
function focusOn(item: Pick<LiftMapItem, 'latitude' | 'longitude'>) {
  const lat = Number(item.latitude)
  const lng = Number(item.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return

  if (process.env.UNI_PLATFORM === 'h5') {
    h5Center.value = { lat, lng }
    h5Zoom.value = 15
    return
  }
  if (!mapCtx.value) ensureMapContext()
  latitude.value = lat
  longitude.value = lng
  scale.value = 18
  mapCtx.value?.moveToLocation?.({
    latitude: lat,
    longitude: lng,
  })
}

// 拖拽面板
function onTouchStart(e: any) {
  startY.value = e.touches[0].clientY
  startHeight.value = panelHeight.value
}
function onTouchMove(e: any) {
  const delta = startY.value - e.touches[0].clientY
  const newH = startHeight.value + delta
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
  postLiftList({
    mode: '',
    lift_name: search.value.trim(),
    limit: LIFT_LIST_LIMIT,
    page: '1',
  })
    .then((result) => {
      applyLiftListResult(result, { focusFirst: true })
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
  width: 100%;
  height: 100vh;
}

.map-top-controls {
  position: absolute;
  left: 50%;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 90%;
  padding-top: 8px;
  transform: translateX(-50%);
}

.centered-search {
  display: flex;
  gap: 10px;
  align-items: center;
  width: 100%;
}

.map-search {
  flex: 1;
  min-width: 0;
}

.staff-live-entry {
  width: 100%;
  padding: 12px 14px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(25, 118, 210, 0.15);
  border-radius: 14px;
  box-shadow:
    0 4px 14px rgba(25, 118, 210, 0.12),
    0 1px 3px rgba(0, 0, 0, 0.06);
}

.staff-live-entry-row {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}

.staff-live-entry-main {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: center;
  min-width: 0;
}

.staff-live-entry-title {
  font-size: 15px;
  font-weight: 600;
  color: #1565c0;
}

.staff-live-entry-hint {
  display: block;
  padding-left: 28px;
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.4;
  color: #78909c;
}

.back-btn {
  z-index: 10000;
  padding: 5px;
  cursor: pointer;
}

.bottom-sheet {
  position: absolute;
  bottom: 0;
  left: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
  background: #fff;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  transition: height 0.2s ease;
}

.panel-swiper {
  flex: 1;
  min-height: 0;
}

.drag-handle {
  box-sizing: content-box;
  width: 60px;
  height: 6px;
  padding: 12px 24px; /* 扩大可拖区域，手势已从整面板收束到此处 */
  margin: 0 auto;
  background-color: #ccc;
  background-clip: content-box;
  border-radius: 3px;
}

.elevator-card {
  width: 300px;
  height: 260px;
  padding: 20px;
  margin-bottom: 20px;
  background: #ffffff;
  border-right: 2px solid #6086a5;
  border-left: 8px solid #2196f3;
  border-radius: 16px;
  box-shadow:
    rgba(50, 50, 93, 0.25) 0px 6px 12px -2px,
    rgba(0, 0, 0, 0.3) 0px 3px 7px -3px;
  transition:
    box-shadow 0.3s ease,
    transform 0.3s ease;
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
    display: flex;
    flex-direction: row;
    gap: 12px;
    align-items: flex-start;
    justify-content: space-between;
    padding-bottom: 10px;
    margin-bottom: 16px;
    border-bottom: 1px solid #eee;

    .card-title {
      display: -webkit-box;
      flex: 1;
      min-width: 0;
      margin: 0;
      overflow: hidden;
      font-size: 18px;
      font-weight: 600;
      line-height: 1.35;
      color: #333;
      text-overflow: ellipsis;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .card-header-actions {
      flex-shrink: 0;
      padding-top: 2px;
    }
  }

  .card-body {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .card-row {
      display: flex;
      gap: 8px;
      align-items: center;

      .card-text {
        font-size: 14px;
        line-height: 20px;
        color: #555;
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
