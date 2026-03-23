/**
 * system=1 二进制 MQTT 数据解析
 */

export interface MqttFcode01 {
  code: 1
  floor: number
  state0: number
  state1: number
  state2: number
  state3: number
}

export interface MqttFcode05 {
  code: 5
  rundistance: number
}

export interface MqttFcode06 {
  code: 6
  speed: number
}

export interface MqttFcode09 {
  code: 9
}

export type MqttParsedData = MqttFcode01 | MqttFcode05 | MqttFcode06 | MqttFcode09 | false

function toByteArray(msg: Buffer | ArrayBuffer | Uint8Array | string): number[] {
  if (typeof msg === 'string') return Array.from(msg).map((ch) => ch.charCodeAt(0) & 0xff)
  if (msg instanceof ArrayBuffer) return Array.from(new Uint8Array(msg))
  if (msg instanceof Uint8Array) return Array.from(msg)
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer?.(msg)) return Array.from(msg as Buffer)
  return []
}

function readU32(a: number[], start: number) {
  return (a[start] | (a[start + 1] << 8) | (a[start + 2] << 16) | (a[start + 3] << 24)) >>> 0
}

function readFcode01(data: number[]): MqttFcode01 | false {
  if (data.length < 10) return false
  const state = (data[6] | (data[7] << 8)) >>> 0
  return {
    code: 1,
    floor: data[0],
    state0: state & 1,
    state1: (state >> 1) & 1,
    state2: (state >> 2) & 1,
    state3: (state >> 3) & 1,
  }
}

function readFcode05(data: number[]): MqttFcode05 | false {
  if (data.length < 12) return false
  return { code: 5, rundistance: readU32(data, 8) }
}

function readFcode06(data: number[]): MqttFcode06 | false {
  if (data.length < 2) return false
  return { code: 6, speed: (data[0] | (data[1] << 8)) >>> 0 }
}

function readFcode09(data: number[]): MqttFcode09 | false {
  if (data.length < 1) return false
  return { code: 9 }
}

export function parseMqttBinary(msg: Buffer | ArrayBuffer | Uint8Array | string): MqttParsedData {
  const bytes = toByteArray(msg)
  if (bytes.length <= 5 || bytes.length >= 2048) return false
  const fcode = bytes[4]
  const payload = bytes.slice(5)
  switch (fcode) {
    case 1:
      return readFcode01(payload)
    case 5:
      return readFcode05(payload)
    case 6:
      return readFcode06(payload)
    case 9:
      return readFcode09(payload)
    default:
      return false
  }
}

export interface RunInfoUpdate {
  status?: 'stop' | 'running' | 'door' | null
  direction?: 'up' | 'down' | '' | null
  floor?: number | null
  mqttFloor?: number | null
  distance?: number | null
  maxSpeed?: number | null
}

export function binaryToRunInfo(parsed: MqttParsedData): Partial<RunInfoUpdate> {
  if (!parsed) return {}
  if (parsed.code === 1) {
    const update: Partial<RunInfoUpdate> = { mqttFloor: parsed.floor }
    if (parsed.state0 && !parsed.state1) update.direction = 'up'
    else if (parsed.state1 && !parsed.state0) update.direction = 'down'
    else update.direction = ''

    if (parsed.state2) update.status = 'running'
    else if (parsed.state3) update.status = 'door'
    else update.status = 'stop'
    return update
  }
  if (parsed.code === 5) return { distance: parsed.rundistance }
  if (parsed.code === 6) return { maxSpeed: parsed.speed / 100 }
  return {}
}
