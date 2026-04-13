<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '维保人员实时位置',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" :size="px2rpx(24)" color="white" @click="handleClickBack" />
        <view class="title">维保人员实时位置</view>
      </view>
    </view>

    <view class="body">
      <view class="stats-row">
        <view class="stat-pill stat-pill--total">
          <text class="stat-num">{{ list.length }}</text>
          <text class="stat-label">有定位记录</text>
        </view>
        <view class="stat-pill stat-pill--loaded">
          <text class="stat-num stat-num--sm">{{ keywordTrimmed || '—' }}</text>
          <text class="stat-label">搜索关键词</text>
        </view>
        <view class="stat-pill stat-pill--more">
          <text class="stat-num stat-num--sm">{{ loading ? '…' : '单次' }}</text>
          <text class="stat-label">拉取方式</text>
        </view>
      </view>

      <view class="search-wrap">
        <wd-search
          v-model="keyword"
          light
          placeholder-left
          placeholder="姓名 / 手机 / 账号"
          hide-cancel
          @search="handleSearch"
          @clear="handleClear"
        />
      </view>

      <!-- #ifdef MP-WEIXIN || APP-PLUS -->
      <map
        v-if="staffForMap.length > 0"
        id="staffLocMap"
        class="staff-tencent-map"
        :latitude="mpCenterLat"
        :longitude="mpCenterLng"
        :scale="mpScale"
        :markers="mpMarkers"
        :include-points="mpIncludePoints"
        show-location
        enable-cluster
        @markertap="onMpMarkerTap"
      />
      <view v-else class="staff-map-empty">
        <text class="staff-map-empty-text">{{ loading ? '加载中…' : '暂无带坐标的定位点' }}</text>
      </view>
      <!-- #endif -->

      <!-- #ifdef H5 -->
      <view v-if="staffForMap.length > 0" class="staff-map-h5-wrap">
        <tlbs-map
          class="staff-tencent-map-inner"
          id="staffLocMapH5"
          :api-key="qqMapApiKey"
          :center="h5Center"
          :zoom="h5Zoom"
          @markerTap="handleMarkerTapH5Map"
          @map_inited="onH5MapInitedStaff"
        >
          <tlbs-multi-marker
            :geometries="h5Geometries"
            :styles="h5Styles"
            :options="h5Options"
            @click="onH5StaffMarkerClick"
          />
        </tlbs-map>
      </view>
      <view v-else class="staff-map-empty">
        <text class="staff-map-empty-text">{{ loading ? '加载中…' : '暂无带坐标的定位点' }}</text>
      </view>
      <!-- #endif -->

      <scroll-view class="list-scroll" scroll-y enhanced :show-scrollbar="false">
        <view v-if="loading && list.length === 0" class="state-block">
          <text class="state-text">加载中…</text>
        </view>

        <view
          v-for="item in list"
          :key="item.logId ?? `u-${item.userId}`"
          class="staff-card"
          :class="{ 'staff-card--active': isStaffSelected(item) }"
          @click="focusStaffOnMap(item)"
        >
          <view class="staff-card-top">
            <view class="avatar">
              <text class="avatar-text">{{ displayInitial(item) }}</text>
            </view>
            <view class="staff-meta">
              <view class="name-row">
                <text class="name">{{ displayName(item) }}</text>
                <view class="level-badge">最新</view>
              </view>
              <text class="sub sub--2">
                {{ item.phone || '—' }} · 账号 {{ item.userName || '—' }}
              </text>
            </view>
          </view>

          <view class="coord-block">
            <view class="coord-row">
              <wd-icon name="location" size="16" color="#1976d2" />
              <text class="coord-label">定位地址</text>
            </view>
            <text class="coord-value">
              {{ displayResolvedAddress(item) }}
            </text>
            <text class="coord-sub">
              经纬度：{{ formatLngLat(Number(item.latitude), Number(item.longitude)) ?? '—' }}
            </text>
            <text class="coord-sub">定位时间 {{ formatRecordTime(item.recordTime) }}</text>
          </view>

          <view class="card-foot">
            <text class="foot-time">
              log #{{ item.logId ?? '—' }} · user #{{ item.userId ?? '—' }} · 入库
              {{ formatRecordTime(item.addTime) }}
            </text>
          </view>
        </view>

        <view v-if="!loading && list.length === 0" class="empty">
          <wd-icon name="search" size="48" color="#bdbdbd" />
          <text class="empty-text">{{ emptyHint }}</text>
        </view>

        <view v-if="!loading && list.length > 0" class="load-more-tip load-more-tip--done">
          以上为每人一条最新定位记录
        </view>

        <view class="bottom-spacer" />
      </scroll-view>

      <view class="footer-bar">
        <wd-button
          type="primary"
          size="medium"
          block
          :loading="loading"
          loading-color="#ffffff"
          custom-class="staff-footer-refresh"
          @click="refresh"
        >
          <!-- 小程序 button 内文案需用 text 节点，否则可能不渲染 -->
          <text class="staff-footer-refresh__label">刷新列表</text>
        </wd-button>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import dayjs from 'dayjs'
import wrapper from '@/layouts/wrapper.vue'
import { COLOR_SECONDARY } from '@/common/constant'
import { px2rpx } from '@/utils/tools'
import QQMapWX from '@/pages-sub/sign-in/qqmap-wx-jssdk'
import {
  postMaintainerRealtimeLocations,
  type IMaintainerRealtimeItem,
} from '@/service/location/maintainer-realtime'

const DEFAULT_LAT = 22.543099
const DEFAULT_LNG = 114.057868
const qqMapApiKey = (import.meta.env.VITE_QQMAP_KEY as string) || ''
const qqmapsdk = new QQMapWX({
  // QQMap key 从环境变量读取，避免硬编码
  key: qqMapApiKey || '',
})

const keyword = ref('')
const list = ref<IMaintainerRealtimeItem[]>([])
const loading = ref(false)
const loadError = ref('')
/** 当前选中的维保人员（用于列表高亮，与标记联动） */
const selectedKey = ref<number | null>(null)

/** 逆地理编码结果：key 为坐标字符串，避免异步回调无法驱动视图更新 */
const addressByCoordKey = ref<Record<string, string>>({})
const geocodePendingKeys = new Set<string>()

function coordKeyForGeocode(lat: number, lng: number): string {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return ''
  return `${lat.toFixed(5)},${lng.toFixed(5)}`
}

function enqueueReverseGeocode(lat: number, lng: number) {
  const key = coordKeyForGeocode(lat, lng)
  if (!key) return
  if (addressByCoordKey.value[key] || geocodePendingKeys.has(key)) return
  geocodePendingKeys.add(key)
  qqmapsdk.reverseGeocoder({
    location: { latitude: lat, longitude: lng },
    success(res) {
      geocodePendingKeys.delete(key)
      const addr = res?.result?.address
      addressByCoordKey.value = {
        ...addressByCoordKey.value,
        [key]: typeof addr === 'string' && addr.trim() ? addr.trim() : '—',
      }
    },
    fail(err) {
      geocodePendingKeys.delete(key)
      console.error('获取地址失败', err)
      addressByCoordKey.value = { ...addressByCoordKey.value, [key]: '—' }
    },
  })
}

function displayResolvedAddress(item: IMaintainerRealtimeItem) {
  const la = Number(item.latitude)
  const lo = Number(item.longitude)
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return '—'
  const key = coordKeyForGeocode(la, lo)
  const cached = addressByCoordKey.value[key]
  if (cached) return cached
  if (geocodePendingKeys.has(key)) return '解析中…'
  return '解析中…'
}

watch(
  () => list.value,
  (items) => {
    for (const row of items) {
      const la = Number(row.latitude)
      const lo = Number(row.longitude)
      if (Number.isFinite(la) && Number.isFinite(lo)) enqueueReverseGeocode(la, lo)
    }
  },
  { deep: true },
)

const keywordTrimmed = computed(() => keyword.value.trim())

function displayName(item: IMaintainerRealtimeItem) {
  const n = item.realname?.trim()
  if (n) return n
  const u = item.userName?.trim()
  if (u) return u
  return '—'
}

function displayInitial(item: IMaintainerRealtimeItem) {
  const n = displayName(item)
  return n === '—' ? '?' : n.slice(0, 1)
}

function formatRecordTime(t: unknown): string {
  if (t == null || t === '') return '—'
  if (typeof t === 'string' && /^\d{4}-\d{2}-\d{2}/.test(t.trim())) {
    const d = dayjs(t.trim())
    return d.isValid() ? d.format('YYYY-MM-DD HH:mm:ss') : '—'
  }
  const n = Number(t)
  if (!Number.isFinite(n) || n <= 0) return '—'
  const ms = n > 1e12 ? n : n * 1000
  return dayjs(ms).format('YYYY-MM-DD HH:mm:ss')
}

function formatLngLat(lat: unknown, lng: unknown): string {
  const la = Number(lat)
  const lo = Number(lng)
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return '—'
  return `${la.toFixed(5)}, ${lo.toFixed(5)}`
}

const staffForMap = computed(() =>
  list.value.filter((item) => {
    const la = Number(item.latitude)
    const lo = Number(item.longitude)
    return Number.isFinite(la) && Number.isFinite(lo)
  }),
)

const mpCenterLat = ref(DEFAULT_LAT)
const mpCenterLng = ref(DEFAULT_LNG)
const mpScale = ref(12)

const mpMarkers = computed(() =>
  staffForMap.value.map((item, idx) => ({
    id: idx + 1,
    latitude: Number(item.latitude),
    longitude: Number(item.longitude),
    title: displayName(item),
    width: 28,
    height: 34,
  })),
)

const mpIncludePoints = computed(() =>
  staffForMap.value.map((item) => ({
    latitude: Number(item.latitude),
    longitude: Number(item.longitude),
  })),
)

const h5Center = ref({ lat: DEFAULT_LAT, lng: DEFAULT_LNG })
const h5Zoom = ref(11)
const h5Geometries = computed(() =>
  staffForMap.value.map((item, idx) => ({
    styleId: 'marker',
    position: { lat: Number(item.latitude), lng: Number(item.longitude) },
    id: String(idx + 1),
  })),
)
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

function staffKey(item: IMaintainerRealtimeItem): number {
  const u = item.userId
  const l = item.logId
  if (u != null && Number(u) > 0) return Number(u)
  if (l != null && Number(l) > 0) return Number(l)
  return 0
}

function isStaffSelected(item: IMaintainerRealtimeItem) {
  const k = staffKey(item)
  return selectedKey.value !== null && k !== 0 && k === selectedKey.value
}

function syncMapFromList() {
  const pts = staffForMap.value
  if (pts.length === 0) {
    mpCenterLat.value = DEFAULT_LAT
    mpCenterLng.value = DEFAULT_LNG
    mpScale.value = 11
    h5Center.value = { lat: DEFAULT_LAT, lng: DEFAULT_LNG }
    h5Zoom.value = 11
    return
  }
  if (pts.length === 1) {
    const p = pts[0]
    const la = Number(p.latitude)
    const lo = Number(p.longitude)
    mpCenterLat.value = la
    mpCenterLng.value = lo
    mpScale.value = 15
    h5Center.value = { lat: la, lng: lo }
    h5Zoom.value = 15
    return
  }
  const avgLat = pts.reduce((s, p) => s + Number(p.latitude), 0) / pts.length
  const avgLng = pts.reduce((s, p) => s + Number(p.longitude), 0) / pts.length
  mpCenterLat.value = avgLat
  mpCenterLng.value = avgLng
  mpScale.value = 12
  h5Center.value = { lat: avgLat, lng: avgLng }
  h5Zoom.value = 12
}

watch(
  () => list.value,
  () => {
    nextTick(() => syncMapFromList())
  },
  { deep: true },
)

function onMpMarkerTap(e: any) {
  const mid = e?.detail?.markerId ?? e?.markerId
  const idx = Number(mid) - 1
  if (idx >= 0 && idx < staffForMap.value.length) {
    const item = staffForMap.value[idx]
    selectedKey.value = staffKey(item) || null
  }
}

function handleMarkerTapH5Map() {}

function onH5MapInitedStaff() {}

function onH5StaffMarkerClick(evt: any) {
  const raw = evt?.detail?.geometry?.id ?? evt?.geometry?.id
  if (raw == null) return
  const idx = Number(String(raw)) - 1
  if (idx >= 0 && idx < staffForMap.value.length) {
    const item = staffForMap.value[idx]
    selectedKey.value = staffKey(item) || null
  }
}

function focusStaffOnMap(item: IMaintainerRealtimeItem) {
  const la = Number(item.latitude)
  const lo = Number(item.longitude)
  if (!Number.isFinite(la) || !Number.isFinite(lo)) {
    uni.showToast({ title: '该条无有效坐标', icon: 'none' })
    return
  }
  selectedKey.value = staffKey(item) || null
  mpCenterLat.value = la
  mpCenterLng.value = lo
  mpScale.value = 16
  if (process.env.UNI_PLATFORM === 'h5') {
    h5Center.value = { lat: la, lng: lo }
    h5Zoom.value = 16
  }
}

const emptyHint = computed(() =>
  loadError.value ? loadError.value : '暂无可展示的实时定位（或筛选范围内无上报记录）',
)

async function fetchRealtime() {
  if (loading.value) return
  loading.value = true
  loadError.value = ''
  selectedKey.value = null
  try {
    const res = await postMaintainerRealtimeLocations({
      keyword: keywordTrimmed.value || undefined,
    })
    list.value = Array.isArray(res.list) ? res.list : []
  } catch (e: any) {
    const msg = e?.msg ?? e?.message ?? '加载失败'
    loadError.value = typeof msg === 'string' ? msg : '加载失败'
    list.value = []
    uni.showToast({ icon: 'none', title: loadError.value })
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  fetchRealtime().catch(() => {})
}

function handleClear() {
  keyword.value = ''
  fetchRealtime().catch(() => {})
}

function refresh() {
  fetchRealtime().catch(() => {})
}

onMounted(() => {
  fetchRealtime().catch(() => {})
})

function handleClickBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.header {
  padding: 12px 16px 20px;
  background: linear-gradient(135deg, #1976d2 0%, #0d47a1 100%);
  border-radius: 0 0 20px 20px;
}

.header-nav {
  display: flex;
  gap: 12px;
  align-items: center;
}

.title {
  flex: 1;
  padding-right: 28px;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  text-align: center;
}

.body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 0 14px;
  margin-top: 10px;
}

.demo-banner {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 10px 12px;
  margin-bottom: 12px;
  background: #e3f2fd;
  border: 1px solid #90caf9;
  border-radius: 10px;
}

.demo-banner-text {
  flex: 1;
  font-size: 12px;
  line-height: 1.5;
  color: #0d47a1;
}

.stats-row {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}

.stat-pill {
  flex: 1;
  padding: 10px 8px;
  text-align: center;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stat-pill--total {
  border-top: 3px solid #1976d2;
}

.stat-pill--loaded {
  border-top: 3px solid #43a047;
}

.stat-pill--more {
  border-top: 3px solid #ffa726;
}

.stat-num {
  display: block;
  font-size: 20px;
  font-weight: 700;
  color: #263238;
}

.stat-num--sm {
  font-size: 15px;
  font-weight: 600;
}

.stat-label {
  font-size: 11px;
  color: #78909c;
}

.search-wrap {
  margin-bottom: 10px;
  overflow: hidden;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.staff-tencent-map {
  width: 100%;
  height: 220px;
  margin-bottom: 12px;
  overflow: hidden;
  border-radius: 12px;
}

.staff-map-h5-wrap {
  width: 100%;
  height: 220px;
  margin-bottom: 12px;
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
}

.staff-tencent-map-inner {
  width: 100%;
  height: 100%;
}

.staff-map-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100px;
  margin-bottom: 12px;
  background: #eceff1;
  border-radius: 12px;
}

.staff-map-empty-text {
  font-size: 13px;
  color: #78909c;
}

.list-scroll {
  flex: 1;
  height: 0;
  min-height: 200px;
}

.state-block {
  padding: 32px;
  text-align: center;
}

.state-text {
  font-size: 14px;
  color: #90a4ae;
}

.staff-card {
  padding: 16px;
  margin-bottom: 12px;
  background: #fff;
  border-left: 4px solid #1976d2;
  border-radius: 16px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.07);
}

.staff-card--active {
  border-left-color: #e53935;
  box-shadow: 0 4px 16px rgba(229, 57, 53, 0.2);
}

.staff-card-top {
  display: flex;
  gap: 12px;
  margin-bottom: 14px;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: linear-gradient(145deg, #42a5f5, #1976d2);
  border-radius: 50%;
}

.avatar-text {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.staff-meta {
  flex: 1;
  min-width: 0;
}

.name-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.name {
  font-size: 17px;
  font-weight: 600;
  color: #212121;
}

.level-badge {
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  color: #1565c0;
  background: #e3f2fd;
  border-radius: 20px;
}

.sub {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #78909c;
}

.sub--2 {
  margin-top: 2px;
}

.coord-block {
  padding: 10px 12px;
  margin-bottom: 12px;
  background: #f5f9ff;
  border-radius: 10px;
}

.coord-row {
  display: flex;
  gap: 6px;
  align-items: center;
  margin-bottom: 4px;
}

.coord-label {
  font-size: 12px;
  color: #546e7a;
}

.coord-value {
  font-family: ui-monospace, monospace;
  font-size: 13px;
  color: #1565c0;
  word-break: break-all;
}

.coord-sub {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #546e7a;
}

.card-foot {
  padding-top: 8px;
  border-top: 1px solid #f0f0f0;
}

.foot-time {
  font-size: 11px;
  color: #9e9e9e;
}

.empty {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  padding: 48px 24px;
}

.empty-text {
  font-size: 14px;
  line-height: 1.5;
  color: #9e9e9e;
  text-align: center;
}

.load-more-tip {
  padding: 8px 0 4px;
  font-size: 12px;
  color: #ffffff;
  text-align: center;
}

.load-more-tip--done {
  color: #ffffff;
}

.bottom-spacer {
  height: 88px;
}

.footer-bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
}
/* 小程序下保证主按钮文案颜色与字号（避免继承/隔离导致看不见） */
.footer-bar :deep(.staff-footer-refresh.wd-button.is-primary .wd-button__text) {
  font-size: 16px;
  line-height: 1.4;
  color: #fff !important;
}

.footer-bar :deep(.staff-footer-refresh__label) {
  color: #fff;
}
</style>
