<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '电梯档案',
  },
}
</route>
<!-- 日历部分，显示一周的日期 -->
<!-- <view class="week">
        <view
          :class="`day ${idx === curDayIdx ? 'day-selected' : ''}`"
          v-for="(item, idx) in calendar"
          :key="idx"
          @click="handleClickDate(idx)"
        >
          <span class="day-date">{{ item.week }}</span>
          <span class="day-num">{{ item.day }}</span>
        </view>
      </view> -->
<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <!-- 导航栏区域 -->
    <view class="navigation">
      <wd-icon
        name="arrow-left"
        @click="handleClickBack"
        :size="px2rpx(24)"
        color="white"
      ></wd-icon>
      <view class="title">{{ liftInfo.name }}</view>
    </view>
    <!-- 页面内容区域 -->
    <view class="content">
      <view class="scroll-box">
        <view :class="`state ${liftInfo.isOnline == '1' ? '' : 'offline'}`">
          {{ liftInfo.isOnline == '1' ? '在线' : '离线' }}
        </view>
        <view class="header">
          <view>
            <text>运行方向</text>
            <view class="custom-view-button">
              {{ changeDirection === 'up' ? '上行' : changeDirection === 'down' ? '下行' : '停止' }}
              <!-- {{ getRunInfo('direction') || '停止' }} -->
            </view>
          </view>

          <ElevatorComponent
            :elevatorData="elevatorData"
            @floorChanged="handleFloorChanged"
            @directionChanged="handleDirectionChanged"
          />
          <view>
            <span style="white-space: nowrap">所在楼层</span>
            <view class="custom-view-button-right">
              {{ receivedFloor }}
            </view>
          </view>

          <!-- <view class="img">
            <wd-img width="100%" height="100%" :src="imageStatic.lift" />
            <view class="img-floor-num">
              <text ref="imgFloor" class="img-floor-text">{{ getRealFloor(runInfo.floor) }}</text>
            </view>
          </view> -->
          <!-- <view class="head-info">
            <view class="head-info-top">
              <text class="info-name">{{ liftInfo.name }}</text>
              <text class="info-project">项目:</text>
              <text class="info-code">编号: {{ liftInfo.elevatorNumber }}</text>
            </view>
            <view class="info-decoration"></view>
            <view class="run-bar">
              <view class="run-bar-item" v-for="item in showInfo" :key="item.icon">
                <wd-icon :name="item.icon" size="22px"></wd-icon>
                <view class="run-bar-data">
                  {{ item.type === 'time' ? '0' : getRunInfo(item.type) }}
                </view>
                <view class="run-bar-txt">{{ item.text }}</view>
              </view>
            </view>
          </view> -->
        </view>

        <!-- 按钮列表区域 -->
        <view class="btn-list">
          <wd-button
            size="small"
            :type="`${showBtnContent === item.type ? 'default' : 'info'}`"
            :class="`${showBtnContent === item.type ? 'active' : ''}`"
            v-for="item in fileList"
            :key="item.type"
            @click="handleClickBtn(item)"
            plain
          >
            {{ item.name }}
          </wd-button>
        </view>

        <!-- 电梯维修单申请 -->
        <wd-button type="success" @click="goReport()">维修单申请</wd-button>
        <!-- 当showBtnContent为其他显示不同的按钮 -->
        <wd-cell-group v-if="showBtnContent === 'info'" border>
          <wd-cell
            :title="value"
            customClass="custom-info"
            :value="liftInfo[key]"
            v-for="(value, key) in lift"
            :key="key"
          />
        </wd-cell-group>

        <wd-cell-group customClass="custom-run" v-if="showBtnContent === 'run'" border>
          <wd-cell
            :title="value"
            :value="getRunInfo(key)"
            v-for="(value, key) in runInfoText"
            :key="key"
          />
        </wd-cell-group>

        <wd-table
          v-if="showBtnContent === 'maintenance'"
          border
          :data="maintenanceList"
          height="400"
          customClass="custom-maintenance"
        >
          <wd-table-col align="center" width="50%" prop="maintTime" label="维保时间"></wd-table-col>
          <!-- 维保状态列 -->
          <wd-table-col
            align="center"
            width="50%"
            prop="isMaintain"
            label="维保状态"
          ></wd-table-col>
        </wd-table>

        <wd-table v-if="showBtnContent === 'warning'" border :data="warningList" height="400">
          <wd-table-col align="center" width="25%" prop="troubleName" label="预警类型" />
          <wd-table-col align="center" width="25%" prop="createdAt" label="最新推送时间" />
          <wd-table-col align="center" width="25%" prop="times" label="累计出现次数" />
          <wd-table-col align="center" prop="pillRemark" label="操作" width="25%">
            <template #value="{ row }">
              <wd-button type="text" @click="handleWarningAction(row)">查看</wd-button>
            </template>
          </wd-table-col>
        </wd-table>

        <wd-table v-if="showBtnContent === 'breakdown'" border :data="errorList" height="400">
          <wd-table-col
            align="center"
            width="34%"
            prop="faultStartTime"
            label="开始时间"
          ></wd-table-col>

          <wd-table-col align="center" width="33%" prop="faultSyn" label="故障描述"></wd-table-col>
          <!-- <wd-table-col align="center" width="25%" prop="faultCode" label="故障码"></wd-table-col> -->
          <wd-table-col align="center" width="33%" prop="repairType" label="状态"></wd-table-col>
        </wd-table>

        <view v-if="showBtnContent === 'effect'" class="card">
          <!-- 头部标题 -->
          <view class="card-header">
            <wd-icon name="view"></wd-icon>
            {{ liftInfo.name }}
          </view>
          <!-- 按钮区域 -->
          <view class="card-footer">
            <wd-button type="success" size="large" @click="linkEffect">查看维保效果</wd-button>
          </view>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
/* components */
import wrapper from '@/layouts/wrapper.vue'
/* API */
// import mqtt from 'mqtt/dist/mqtt'
import { createMqttClient } from '@/utils/mqttClient'
import { parseMqttBinary, binaryToRunInfo } from '@/utils/mqttBinaryParser'
import { http } from '@/utils/http'
/* service */
import { postGetLiftFloor, postLiftOneInfo } from '@/pages-sub/service/lift/lift'
import { ILiftOneInfoResponse, IFloorInfo } from '@/pages-sub/service/lift/type'
/* utils */
import { px2rpx } from '@/utils/tools'
/* constant */
import { COLOR_SECONDARY } from '@/common/constant'

import ElevatorComponent from '@/pages-sub/lift/monitor/elevatorComponent.vue'
import {
  btnListData,
  btnType,
  maintenanceBtnEnum,
  maintenanceBtnType,
  monitorInfo,
  runInfoText,
  runInfoData,
  showInfo,
  fileListData,
} from '../monitor/monitor-info'
/* static */

// 返回上一页
function handleClickBack() {
  uni.navigateBack()
}

// 定义电梯信息配置数据响应式变量
const lift = ref(monitorInfo)
console.log('电梯数据', lift)
const liftInfo = ref<Partial<ILiftOneInfoResponse>>({
  name: null,
  elevatorNumber: null,
})
console.log('liftInfo', liftInfo)
// 接收子组件传递的楼层数据
const receivedFloor = ref(1)

const handleFloorChanged = (floor) => {
  // 更新接收到的楼层数据
  receivedFloor.value = floor
}
// 定义电梯运行信息响应式变量
const runInfo = ref(runInfoData)
// 定义楼层列表响应式变量
const floorList = ref([])
// 楼层映射 mqttFloor->showFloor，用于 system=1 的楼层显示
const floorMapList = ref<IFloorInfo[]>([])

// 定义 elevatorData 响应式变量，将 runInfo 中的数据传递给它
// targetFloor 为 1-based 显示值（system=1 时 floor 已是显示值，system=3 时 getRealFloor 做 +1）
const elevatorData = computed(() => {
  const floor = runInfo.value.floor ?? runInfo.value.floorEnd
  const displayFloor = floor != null ? Number(getRealFloor(floor)) : ''
  // doorStatus: 'open'=门开 'closed'=门关，供电梯动画使用
  const doorStatus =
    runInfo.value.status === 'door' ? 'open' : runInfo.value.status === 'stop' ? 'closed' : 'closed'
  return {
    doorStatus,
    targetFloor: displayFloor,
    direction: runInfo.value.direction || '',
    isMoving: runInfo.value.status === 'running',
  }
})

// const getRealFloor = (floor: number) => {
//   if (floor === null) return ''
//   return floorList.value.length !== 0 ? floorList.value[floor] : floor + 1
// }

const getRealFloor = (floor: number | null) => {
  if (floor === null) return ''
  // system=1 时 floor 已是显示值，不进行 +1
  if (liftInfo.value.system === 1) return floor
  return floor + 1
}

// const getRunInfo = (key: string) => {
//   const runInfoValue = runInfo.value

//   /**
//    * 处理按钮点击事件
//    * @param item - 按钮信息
//    */
//   const handlers = new Map<string, (value: any) => any>([
//     ['status', (value) => (value === 'running' ? '运行' : value === 'stop' ? '停止' : '')],
//     [
//       'direction',
//       (value) =>
//         value === 'open' ? '开门' : value === 'up' ? '上行' : value === 'down' ? '下行' : '',
//     ],
//     ['floor', (value) => getRealFloor(value)],
//     ['distance', (value) => (value ? value.toFixed(2) + 'm' : '0m')],
//     [
//       'maxSpeed',
//       (value) => {
//         return value ? value.toFixed(2) + 'm/s' : '0m/s'
//       },
//     ],
//     ['gmt', (value) => (value ? new Date(value).toLocaleString() : '')],
//   ])

//   const handler = handlers.get(key)
//   return handler ? handler(runInfoValue[key]) : runInfoValue[key]
// }

const getRunInfo = (key: string): string => {
  const data = runInfo.value ?? {}

  const formatter: Record<string, (val: any) => string> = {
    tid: (val) => val ?? '',
    status: (val) => {
      switch (val) {
        case 'stop':
          return '停止'
        case 'running':
          return '运行'
        case 'door':
          return '开关门'
        default:
          return val ?? ''
      }
    },
    stage: (val) => {
      switch (val) {
        case 'start':
          return '开始阶段'
        case 'running':
          return '运行阶段'
        case 'stop':
          return '结束阶段'
        default:
          return val ?? ''
      }
    },
    direction: (val) => {
      switch (val) {
        case 'up':
          return '上行'
        case 'down':
          return '下行'
        case 'open':
          return '开关门'
        case 'close':
          return '开关门'
        default:
          return val ?? ''
      }
    },
    floor: (val) => getRealFloor(val) ?? '',
    // floorStart: (val) => getRealFloor(val) ?? '',
    // floorEnd: (val) => (val !== undefined ? getRealFloor(val) : ''),
    distance: (val) => (val != null ? `${val.toFixed(2)} m` : '0 m'),
    maxSpeed: (val) => (val != null ? `${val.toFixed(2)} m/s` : '0 m/s'),
    gmt: (val) =>
      val
        ? new Date(val).toLocaleString('zh-CN', {
            hour12: false, // 强制使用24小时制
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        : '',
    doorTimes: (val) => String(val ?? '0'),
    runningUpTimes: (val) => String(val ?? '0'),
    runningDownTimes: (val) => String(val ?? '0'),
  }

  const value = data[key]
  return formatter[key] ? formatter[key](value) : value ?? ''
}

const maintenanceList = ref([])

const errorList = ref([])

const showBtnContent = ref<maintenanceBtnType>(fileListData[0].type)

//定义电梯监控的按钮列表
// const btnList = ref<btnType[]>(btnListData)
// 定义档案资料的按钮列表
const fileList = ref<btnType[]>(fileListData)
console.log('按钮列表', fileList)

const warningList = ref([])

// 对比数据差异，保证电梯点击按钮的时候不更新
const isDataChanged = (odlData: any, newData: any) => {
  for (const key in newData) {
    if (Object.prototype.hasOwnProperty.call(newData, key)) {
      if (newData[key] !== odlData[key]) {
        return true
      }
    }
  }
  return false
}

// 操作按钮事件处理
const handleWarningAction = (row: any) => {
  console.log(row)
  // uni.showToast({
  //   title: `查看：${row.troubleName}`,
  //   icon: 'none',
  // })
  uni.navigateTo({
    url:
      '/pages-sub/lift/monitor/warning-detail?troubleCode=' +
      row.troubleCode +
      '&register_code=' +
      liftInfo.value.registerCode +
      '&name=' +
      liftInfo.value.name +
      '&troubleName=' +
      row.troubleName,
  })
}

const handleClickBtn = (item: any) => {
  showBtnContent.value = item.type
  if (item.type === 'info') {
    // 当点击信息按钮时，确保liftInfo数据已填充
    if (!liftInfo.value || Object.keys(liftInfo.value).length === 0) {
      // 可以在这里添加获取电梯信息的逻辑
      console.log('显示电梯信息:', lift.value)
    }
  }
  if (item.type === 'maintenance') {
    http
      .post('/maint/maint_info', { elevator_id: liftInfo.value.elevatorId, limit: 10 })
      .then((res: any) => {
        console.log('maint_info res :>> ', res)
        res.list.forEach((element) => {
          const stateList = ['待维保', '已维保', '进行中', '逾期签到']
          element.isMaintain = stateList[element.isMaintain - 1]
        })

        maintenanceList.value = res.list
      })
  }

  if (item.type === 'breakdown') {
    http
      .post('/maint/fault_info', { elevator_id: liftInfo.value.elevatorId, limit: 10 })
      .then((res) => {
        console.log('fault_info res :>> ', res)
        res.list.forEach((element) => {
          const stateList = [
            '待审核',
            '待接警',
            '待处理',
            '到达现场处理中',
            '维修完成',
            '误报确认',
            '自动修复',
          ]
          element.repairType = stateList[element.repairType]
        })
        errorList.value = res.list
      })
  }
  if (item.type === 'warning') {
    http.post('/EarlyWarning/list', { register_code: liftInfo.value.registerCode }).then((res) => {
      console.log(res)
      warningList.value = res.list
    })
  }

  if (item.type === 'run') {
    // system=1 时使用 MQTT 实时数据，不调用 getStatus
    if (liftInfo.value.system === 1) {
      uni.showToast({
        title: '实时数据由 MQTT 推送',
        icon: 'none',
        duration: 1500,
      })
      return
    }
    const oldRunInfo = { ...runInfo.value }
    http
      .post('/lift/getStatus', { register_code: liftInfo.value.registerCode })
      .then((res) => {
        console.log('历史运行记录 =>', res)
        if (res && Object.keys(res).length > 0) {
          if (isDataChanged(oldRunInfo, res)) {
            runInfo.value = res
          }
        } else {
          runInfo.value = runInfoData // 使用默认值清空旧数据
          uni.showToast({
            title: '暂无运行数据',
            icon: 'none',
            duration: 2000,
          })
        }
      })
      .catch((error) => {
        console.error('获取运行信息失败', error)
        uni.showToast({
          title: '请求失败',
          icon: 'none',
          duration: 2000,
        })
      })
  }
  // 跳转到维保效果页面传递电梯id
  if (item.type === 'effect') {
    // uni.navigateTo({
    //   url: `/pages-sub/lift/file/effect?id=${encodeURIComponent(liftInfo.value.elevatorId)}`,
    // })
  }
}
const linkEffect = () => {
  uni.navigateTo({
    url: `/pages-sub/lift/file/effect?id=${encodeURIComponent(liftInfo.value.elevatorId)}`,
  })
}

let client: any = null

const connectToMQTT = () => {
  const clientId = 'vue_mqtt_client_' + Math.random().toString(16).substr(2, 8)
  const username = import.meta.env.VITE_MQTT_USERNAME
  const password = import.meta.env.VITE_MQTT_PASSWORD

  let host = ''
  let port = 0
  let url = ''

  // 微信小程序环境
  // #ifdef MP-WEIXIN
  url = 'wxs://sharemarttech.com:8084/mqtt' // ✅ 使用完整地址，符合 wx-mqtt 要求
  // #endif

  // H5环境
  // #ifdef H5
  const h5Url = new URL(import.meta.env.VITE_MQTT_URL)
  host = h5Url.hostname
  port = h5Url.port ? parseInt(h5Url.port) : h5Url.protocol === 'wss:' ? 443 : 80
  url = `${h5Url.protocol}//${host}:${port}/mqtt` // 添加H5的完整连接URL
  // #endif

  // 创建MQTT客户端
  client = createMqttClient({
    ...(url ? { url } : { host, port }),
    clientId,
    username,
    password,
    protocol: 'wss', // 明确指定协议为wss
    rejectUnauthorized: false, // 如果需要忽略证书验证
  })

  const system = liftInfo.value.system ?? 3
  const topic =
    system === 1
      ? `monitor/view/${liftInfo.value.elevatorNumber}`
      : `status/${liftInfo.value.registerCode}`

  // system=1 时需向 pageaccess 发布请求，设备才会推送数据
  const publishPageAccess = (code: '10' | '30') => {
    if (system !== 1 || !client || !client.publish) return
    const elevatorNumber = String(liftInfo.value.elevatorNumber ?? '')
    const payload = JSON.stringify({
      id: elevatorNumber,
      fcode: '1',
      code,
      version: [],
      pagecode: [1, 2, 3, 4],
      new: 0,
    })
    client.publish('pageaccess', payload)
  }

  // 监听连接事件并订阅主题
  client.on('connect', () => {
    console.log('[MQTT] ✅ 已连接服务器')
    client.subscribe(topic, (err) => {
      if (err) {
        console.error('[MQTT] ❌ 订阅失败', err)
      } else {
        console.log(`[MQTT] 📥 已订阅主题: ${topic} (system=${system})`)
      }
    })
    if (system === 1) {
      publishPageAccess('10')
      publishPageAccess('30')
      const t1 = setInterval(() => publishPageAccess('30'), 4000)
      const t2 = setInterval(() => publishPageAccess('10'), 5000)
      ;(client as any)._pageAccessTimers = [t1, t2]
      console.log('[MQTT] 📤 已发布 pageaccess 请求 (system=1)')
    }
  })

  client.on('message', (topic, message) => {
    if (system === 1) {
      // system=1: 二进制协议（小程序无 Buffer，避免直接引用）
      try {
        let msgBuffer: ArrayBuffer | Uint8Array | string | null = null
        if (message instanceof ArrayBuffer || message instanceof Uint8Array) {
          msgBuffer = message
        } else if (typeof message === 'string') {
          msgBuffer = message
        } else if (typeof Buffer !== 'undefined' && (message as any) instanceof Buffer) {
          msgBuffer = message as any
        } else if (message && typeof (message as any).byteLength === 'number') {
          msgBuffer = message as ArrayBuffer
        }
        if (!msgBuffer) {
          console.warn('[MQTT] system=1 无法识别的消息类型:', typeof message)
          return
        }
        const parsed = parseMqttBinary(msgBuffer)
        const update = binaryToRunInfo(parsed)
        if (Object.keys(update).length > 0) {
          for (const key in update) {
            if (key === 'mqttFloor') {
              const mqttFloor = update.mqttFloor
              if (mqttFloor != null) {
                const mapList = floorMapList.value
                const item = mapList?.find((f) => f.mqttFloor === mqttFloor)
                const displayFloor = item != null ? item.actualFloor : mqttFloor
                // system=1 时存显示值（1-based），getRealFloor 不再 +1
                runInfo.value.floor = displayFloor
              }
            } else if (
              key !== 'mqttFloor' &&
              Object.prototype.hasOwnProperty.call(update, key) &&
              update[key as keyof typeof update] !== null &&
              update[key as keyof typeof update] !== undefined
            ) {
              runInfo.value[key as keyof typeof runInfo.value] = update[key as keyof typeof update]
            }
          }
          runInfo.value.gmt = new Date().toISOString()
          console.log('[MQTT] 📩 二进制消息已解析并更新:', update)
        }
      } catch (error) {
        console.error('[MQTT] ❌ 二进制解析失败:', error)
      }
    } else {
      // system=3: JSON 协议
      try {
        const newData = JSON.parse(message.toString())
        for (const key in newData) {
          if (
            Object.prototype.hasOwnProperty.call(newData, key) &&
            newData[key] !== null &&
            newData[key] !== undefined
          ) {
            runInfo.value[key] = newData[key]
          }
        }
        console.log(`[MQTT] 📩 接收到消息：${topic} - ${message.toString()}`)
        console.log('[MQTT] 更新后的 runInfo 值:', runInfo.value)
      } catch (error) {
        console.error('[MQTT] ❌ JSON 解析消息失败:', error)
      }
    }
  })

  client.on('close', () => {
    console.warn('[MQTT] ⚠️ 连接已关闭（可能是异常断开）')
  })

  client.on('offline', () => {
    console.warn('[MQTT] ⚠️ 客户端处于离线状态')
  })

  client.on('error', (err) => {
    console.error('[MQTT] ❌ 连接出现错误:', err)
  })

  client.on('end', () => {
    console.log('[MQTT] ⛔ 连接已结束')
  })
}

onLoad((options) => {
  const elevatorId = options.elevatorId

  postLiftOneInfo({ elevator_id: elevatorId, is_archives: 1 })
    .then((result) => {
      liftInfo.value = result
      postGetLiftFloor({ id: elevatorId, ele_unmber: liftInfo.value.elevatorNumber }).then(
        (result) => {
          floorList.value = result.list.map((item) => item.actualFloor)
          floorMapList.value = result.list || []
          connectToMQTT()
        },
      )

      // system=1 时使用 MQTT 实时数据，不调用 getStatus
      if (liftInfo.value.system !== 1) {
        http
          .post('/lift/getStatus', { register_code: liftInfo.value.registerCode })
          .then((res) => {
            console.log('历史运行记录 =>', res)

            if (res && Object.keys(res).length > 0) {
              runInfo.value = res
            } else {
              runInfo.value = runInfoData // 使用默认值清空旧数据
              uni.showToast({
                title: '暂无运行数据',
                icon: 'none',
                duration: 2000,
              })
            }
          })
          .catch((error) => {
            console.error('获取运行信息失败', error)
            uni.showToast({
              title: '请求失败',
              icon: 'none',
              duration: 2000,
            })
          })
      }
    })
    .catch((err) => {
      console.log('postLiftOneInfo err:>> ', err)
    })
})

onHide(() => {
  if (client) {
    const timers = (client as any)._pageAccessTimers
    if (Array.isArray(timers)) {
      timers.forEach((t: number) => clearInterval(t))
    }
    client.end()
  }
})

const changeDirection = ref('')
const handleDirectionChanged = (direction: 'up' | 'down' | '') => {
  changeDirection.value = direction
}

// 跳转到电梯维保单申请
const goReport = () => {
  uni.navigateTo({
    url: `/pages-sub/lift/file/report?id=${encodeURIComponent(liftInfo.value.elevatorId)}`,
  })
}
</script>

<style lang="scss" scoped>
$rpx-17: px2rpx(17);
$rpx-60: px2rpx(60);

%font-size-12 {
  @extend %font-size-xs;
  color: $color-black;
}

// 导航栏
.navigation {
  @extend %flex-center;
  flex-shrink: 0;
  gap: $rpx-16;
  justify-content: flex-start;
  height: $rpx-32;
  padding: 0 $rpx-24;
  background: $color-secondary;

  .title {
    @extend %font-size-xl;
    @extend %flex-center;
    line-height: $rpx-28;
    color: $color-white;
  }
}
// 内容
.content {
  flex-grow: 1;
  margin-top: $rpx-10;
  overflow: scroll;
  background: #f8f9fa;
  .scroll-box {
    @extend %flex-column;
    position: relative;
    gap: $rpx-16;
    padding: $rpx-16 $rpx-24;

    .state {
      position: absolute;
      top: 0;
      right: $rpx-1;
      padding: $rpx-4 $rpx-20 $rpx-4 $rpx-20;
      color: $color-white;
      background: $color-primary;
      border-radius: 0 0 0 $rpx-30;
      @extend %font-size-sm;
    }

    .offline {
      background-color: rgb(171, 171, 171);
    }

    // .header {
    //   @extend %flex-center;
    //   gap: $rpx-6;
    //   justify-content: space-between;
    //   height: 30vh;

    //   .img {
    //     position: relative;
    //     flex: 1;
    //     height: 100%;

    //     .img-floor-num {
    //       position: absolute;
    //       top: $rpx-5;
    //       left: 50%;
    //       transform: translateX(calc(-50%));

    //       .img-floor-text {
    //         position: relative;
    //         font-size: $rpx-10;

    //         color: red;
    //         transition: all 1.3s;
    //       }
    //     }
    //   }

    //   .head-info {
    //     @extend %flex-column;
    //     flex: 2;
    //     gap: $rpx-6;
    //     justify-content: space-between;
    //     height: 100%;
    //     // border: $rpx-1 solid $color-primary;

    //     .head-info-top {
    //       @extend %flex-column;
    //       gap: $rpx-6;

    //       .info-name {
    //         @extend %font-size-lg;
    //         font: bold;
    //       }

    //       .info-project,
    //       .info-code {
    //         @extend %font-size;
    //       }
    //     }

    //     .info-decoration {
    //       width: 100%;
    //       height: $rpx-32;
    //       background: whitesmoke;
    //     }

    //     .run-bar {
    //       @extend %flex-center;
    //       gap: $rpx-6;

    //       .run-bar-item {
    //         @extend %flex-column;
    //         gap: $rpx-6;
    //         align-items: center;
    //         width: 100%;
    //         height: 100%;
    //         // border: $rpx-1 solid $color-primary;

    //         .run-bar-img {
    //           @extend %font-size;
    //         }

    //         .run-bar-data {
    //           @extend %font-size-lg;
    //         }

    //         .run-bar-view {
    //           @extend %font-size-xl;
    //         }
    //       }
    //     }
    //   }
    // }
    .header {
      @extend %flex-center;
      justify-content: space-between;
      align-items: center; // 垂直居中
      background: #faf0e6;
      .custom-view-button {
        // 自定义宽度，实现长方形效果
        width: 100rpx;
        // 自定义高度
        height: 80rpx;
        // 绿色背景
        background-color: #07c160;
        // 文字颜色
        color: white;
        // 文字居中
        text-align: center;
        // 垂直居中
        line-height: 70rpx;
        // 去除圆角，保持长方形
        border-radius: 0;
        margin-right: 20rpx;
        border-radius: 80%;
        // 鼠标指针样式
        cursor: pointer;
        box-shadow: rgba(0, 0, 0, 0.3) 0px 19px 38px, rgba(0, 0, 0, 0.22) 0px 15px 12px;
        transition: transform 0.3s ease; // 添加过渡效果，使放大更平滑

        &:hover {
          transform: scale(1.2); // 悬停时放大到 1.1 倍
        }
      }
      .custom-view-button-right {
        margin-left: 20rpx; // 最后一个按钮去除右边距
        // 自定义宽度，实现长方形效果
        width: 100rpx;
        // 自定义高度
        height: 80rpx;
        // 绿色背景
        background-color: #00bbff;
        // 文字颜色
        color: #ffffff;
        // 文字居中
        text-align: center;
        // 垂直居中
        line-height: 70rpx;
        // 去除圆角，保持长方形
        border-radius: 80%;
        // 鼠标指针样式
        cursor: pointer;
        box-shadow: rgba(0, 0, 0, 0.3) 0px 19px 38px, rgba(0, 0, 0, 0.22) 0px 15px 12px;
        transition: transform 0.3s ease; // 添加过渡效果，使放大更平滑

        &:hover {
          transform: scale(1.2); // 悬停时放大到 1.1 倍
        }
      }
    }

    .btn-list {
      @extend %flex-center;
      gap: $rpx-12;

      .btn-item {
        padding: $rpx-3 $rpx-6;
        @extend %font-size-base;
      }

      .active {
        border: $rpx-1 $color-primary solid;
      }
    }

    :deep(.custom-info) {
      .wd-cell__right {
        flex: 2;
      }
    }

    :deep(.custom-run) {
      .wd-cell__left {
        flex: 2;
      }
    }

    :deep(.custom-maintenance) {
      .wd-table__content {
        width: 100%;
      }

      .wd-table-cell {
        flex: 1;
      }
    }
  }
}

.card {
  width: 100%;
  height: 280rpx;
  background: linear-gradient(220.55deg, #8fff85 0%, #39a0ff 100%);
  border-radius: 60rpx; /* 四个角圆角 */
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1); /* 阴影 */
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between; /* 让内容和按钮分开上下 */
}

.card-header {
  font-weight: bold; /* 加重显示 */
  font-size: 32rpx;
  color: #333;
}

.card-footer {
  display: flex;
  justify-content: flex-end; /* 按钮靠右 */
}
</style>
