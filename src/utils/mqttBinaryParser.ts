/**
 * 二进制 MQTT 数据解析（对应 PHP MqttSol）
 * system=1 物联网设备使用
 */

/** 功能码 01：电梯状态显示 */
export interface MqttFcode01 {
  code: 1
  floor: number // 物理楼层 1-99
  lfloor: number
  hfloor: number
  afloor: number
  arrow: number // 36=上箭头 37=下箭头
  errcode: number
  state0: number // 上方向
  state1: number // 下方向
  state2: number // 箭头移动
  state3: number // 门状态 1开0关
  state4: number // 满载灯
  state5: number // 超载灯
  state6: number // 锁梯灯
  state7: number // 消防灯
  state8: number // 司机灯
  state9: number // 专用灯
  state10: number // 检修灯
  state11: number // 故障灯
  state12: number // 联控
  state13: number // 门锁状态
  state14: number // 上平层
  state15: number // 平层
  state16: number // 下平层
  state17: number // 安全回路
  state18: number // 1有人 0无人
  state19: number
  state20: number // 断电
  state21: number
  state22: number // 开门限位
  state23: number // 关门限位
  state24: number // 意外移动
  state25: number
  state26: number
  state27: number // 应急电源
  state28: number // 地震
  state29: number // 报警
  state30: number // 开门故障
  state31: number // 关门故障
}

/** 功能码 05：运行数据显示 */
export interface MqttFcode05 {
  code: 5
  rumnumber: number
  runtime: number
  rundistance: number
}

/** 功能码 06：当前运行状态 */
export interface MqttFcode06 {
  code: 6
  speed: number
  dcvoltage: number
  currents: string
  involtage: number
  temperature: number
  err1: number
  err2: number
}

/** 功能码 09：环境状况 */
export interface MqttFcode09 {
  code: 9
  emachineT: number
  controlT: number
  roomT: number
  roomH: number
  carT: number
  depth: number
}

export type MqttParsedData = MqttFcode01 | MqttFcode05 | MqttFcode06 | MqttFcode09 | false

/** 将 Buffer/ArrayBuffer/Uint8Array/string 转为 number[] */
function toByteArray(msg: Buffer | ArrayBuffer | Uint8Array | string): number[] {
  if (typeof msg === 'string') {
    const arr: number[] = []
    for (let i = 0; i < msg.length; i++) {
      arr.push(msg.charCodeAt(i) & 0xff)
    }
    return arr
  }
  if (msg instanceof ArrayBuffer) {
    return Array.from(new Uint8Array(msg))
  }
  if (msg instanceof Uint8Array) {
    return Array.from(msg)
  }
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer?.(msg)) {
    return Array.from(msg as Buffer)
  }
  if (msg && typeof (msg as any).length === 'number' && (msg as any)[0] !== undefined) {
    return Array.from(msg as ArrayLike<number>)
  }
  return []
}

function readFcode01(dataA: number[]): MqttFcode01 | false {
  if (dataA.length < 10) return false
  const state = (dataA[6] | (dataA[7] << 8)) >>> 0
  const states = (dataA[8] | (dataA[9] << 8)) >>> 0
  return {
    code: 1,
    floor: dataA[0],
    lfloor: dataA[1],
    hfloor: dataA[2],
    afloor: dataA[3],
    arrow: dataA[4],
    errcode: dataA[5],
    state0: state & 1,
    state1: (state >> 1) & 1,
    state2: (state >> 2) & 1,
    state3: (state >> 3) & 1,
    state4: (state >> 4) & 1,
    state5: (state >> 5) & 1,
    state6: (state >> 6) & 1,
    state7: (state >> 7) & 1,
    state8: (state >> 8) & 1,
    state9: (state >> 9) & 1,
    state10: (state >> 10) & 1,
    state11: (state >> 11) & 1,
    state12: (state >> 12) & 1,
    state13: (state >> 13) & 1,
    state14: (state >> 14) & 1,
    state15: (state >> 15) & 1,
    state16: states & 1,
    state17: (states >> 1) & 1,
    state18: (states >> 2) & 1,
    state19: (states >> 3) & 1,
    state20: (states >> 4) & 1,
    state21: (states >> 5) & 1,
    state22: (states >> 6) & 1,
    state23: (states >> 7) & 1,
    state24: (states >> 8) & 1,
    state25: (states >> 9) & 1,
    state26: (states >> 10) & 1,
    state27: (states >> 11) & 1,
    state28: (states >> 12) & 1,
    state29: (states >> 13) & 1,
    state30: (states >> 14) & 1,
    state31: (states >> 15) & 1,
  }
}

function readFcode05(dataA: number[]): MqttFcode05 | false {
  if (dataA.length < 12) return false
  const rumnumber = (dataA[0] | (dataA[1] << 8) | (dataA[2] << 16) | (dataA[3] << 24)) >>> 0
  const runtime = (dataA[4] | (dataA[5] << 8) | (dataA[6] << 16) | (dataA[7] << 24)) >>> 0
  const rundistance = (dataA[8] | (dataA[9] << 8) | (dataA[10] << 16) | (dataA[11] << 24)) >>> 0
  return { code: 5, rumnumber, runtime, rundistance }
}

function readFcode06(dataA: number[]): MqttFcode06 | false {
  if (dataA.length < 14) return false
  const speed = (dataA[0] | (dataA[1] << 8)) >>> 0
  const dcvoltage = (dataA[2] | (dataA[3] << 8)) >>> 0
  const current = (dataA[4] | (dataA[5] << 8)) >>> 0
  const involtage = (dataA[6] | (dataA[7] << 8)) >>> 0
  const temperature = (dataA[8] | (dataA[9] << 8)) >>> 0
  const err1 = (dataA[10] | (dataA[11] << 8)) >>> 0
  const err2 = (dataA[12] | (dataA[13] << 8)) >>> 0

  let currents = '0.00'
  if (current !== 0) {
    const s = String(current)
    if (s.length <= 2) {
      currents = s + '.00'
    } else if (s.length === 3) {
      currents = s.slice(0, 2) + '.' + s.slice(-1)
    } else {
      currents = s.slice(0, 2) + '.' + s.slice(-2)
    }
  }

  return {
    code: 6,
    speed,
    dcvoltage,
    currents,
    involtage,
    temperature,
    err1,
    err2,
  }
}

function readFcode09(dataA: number[]): MqttFcode09 | false {
  if (dataA.length < 6) return false
  return {
    code: 9,
    emachineT: dataA[0],
    controlT: dataA[1],
    roomT: dataA[2],
    roomH: dataA[3],
    carT: dataA[4],
    depth: dataA[5],
  }
}

/**
 * 解析二进制 MQTT 消息
 */
export function parseMqttBinary(msg: Buffer | ArrayBuffer | Uint8Array | string): MqttParsedData {
  const msgA = toByteArray(msg)
  if (msgA.length <= 4) return false
  if (msgA.length >= 2048) return false

  const removedArray = msgA.slice(5)
  const fcode = msgA[4]

  switch (fcode) {
    case 0:
      return false
    case 1:
      return readFcode01(removedArray)
    case 5:
      return readFcode05(removedArray)
    case 6:
      return readFcode06(removedArray)
    case 9:
      return readFcode09(removedArray)
    default:
      return false
  }
}

/** runInfo 结构（与 monitor-info 的 runInfoData 对应） */
export interface RunInfoUpdate {
  status?: 'stop' | 'running' | 'door' | null
  direction?: 'up' | 'down' | '' | null
  floor?: number | null
  mqttFloor?: number | null // 原始 mqtt 楼层（1-99），用于映射 show_floor
  distance?: number | null
  maxSpeed?: number | null
  doorTimes?: number | null
  runningUpTimes?: number | null
  runningDownTimes?: number | null
}

/**
 * 将二进制解析结果转换为 runInfo 可合并的增量对象
 * 参考 solmqtt / onMessageArrived 逻辑
 */
export function binaryToRunInfo(parsed: MqttParsedData): Partial<RunInfoUpdate> {
  if (!parsed) return {}

  const update: Partial<RunInfoUpdate> = {}

  if (parsed.code === 1) {
    const m = parsed as MqttFcode01
    // 原始物理楼层 1-99，由 file.vue 根据 floorMap 映射为 display floor
    update.mqttFloor = m.floor
    // 方向：state0=上 state1=下（参考 onMessageArrived）
    if (m.state0 && !m.state1) update.direction = 'up'
    else if (m.state1 && !m.state0) update.direction = 'down'
    else update.direction = ''
    // 状态：state2=箭头移动(运行) state3=门 open（参考 onMessageArrived）
    if (m.state2) update.status = 'running'
    else if (m.state3) update.status = 'door'
    else update.status = 'stop'
  } else if (parsed.code === 5) {
    const m = parsed as MqttFcode05
    update.distance = m.rundistance
  } else if (parsed.code === 6) {
    const m = parsed as MqttFcode06
    // speed 通常为 0.01 m/s 单位，如 150 表示 1.50 m/s
    update.maxSpeed = m.speed / 100
  }

  return update
}
