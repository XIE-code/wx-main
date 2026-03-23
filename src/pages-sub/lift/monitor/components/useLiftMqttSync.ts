import { type Ref } from 'vue'
import { createMqttClient } from '../utils/mqttClient'
import { parseMqttBinary, binaryToRunInfo } from '../utils/mqttBinaryParser'
import type { IFloorInfo } from '@/pages-sub/service/lift/type'

type LiftInfoLike = {
  system?: number
  elevatorNumber?: string | number
  registerCode?: string
}

type RunInfoLike = Record<string, any>

type UseLiftMqttSyncOptions = {
  liftInfo: Ref<LiftInfoLike>
  runInfo: Ref<RunInfoLike>
  floorMapList?: Ref<IFloorInfo[]>
}

const normalizeMessagePayload = (message: any): ArrayBuffer | Uint8Array | string | null => {
  if (
    message instanceof ArrayBuffer ||
    message instanceof Uint8Array ||
    typeof message === 'string'
  ) {
    return message
  }
  if (typeof Buffer !== 'undefined' && message instanceof Buffer) {
    return message
  }
  if (message && typeof message.byteLength === 'number') {
    return message as ArrayBuffer
  }
  return null
}

export function useLiftMqttSync({ liftInfo, runInfo, floorMapList }: UseLiftMqttSyncOptions) {
  let client: any = null

  const connect = () => {
    const clientId = `vue_mqtt_client_${Math.random().toString(16).slice(2, 10)}`
    const username = import.meta.env.VITE_MQTT_USERNAME
    const password = import.meta.env.VITE_MQTT_PASSWORD

    let host = ''
    let port = 0
    let url = ''

    // #ifdef MP-WEIXIN
    url = 'wxs://sharemarttech.com:8084/mqtt'
    // #endif

    // #ifdef H5
    const h5Url = new URL(import.meta.env.VITE_MQTT_URL)
    host = h5Url.hostname
    port = h5Url.port ? parseInt(h5Url.port) : h5Url.protocol === 'wss:' ? 443 : 80
    url = `${h5Url.protocol}//${host}:${port}/mqtt`
    // #endif

    client = createMqttClient({
      host,
      port,
      url,
      clientId,
      username,
      password,
    })

    const system = Number(liftInfo.value.system ?? 3)
    const topic =
      system === 1
        ? `monitor/view/${liftInfo.value.elevatorNumber ?? ''}`
        : `status/${liftInfo.value.registerCode ?? ''}`

    const publishPageAccess = (code: '10' | '30') => {
      if (system !== 1 || !client?.publish) return
      const elevatorNumber = String(liftInfo.value.elevatorNumber ?? '')
      if (!elevatorNumber) return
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

    client.on('connect', () => {
      client.subscribe(topic, (err) => {
        if (err) {
          console.error('[MQTT] 订阅失败:', err)
        }
      })

      if (system === 1) {
        publishPageAccess('10')
        publishPageAccess('30')
        const t1 = setInterval(() => publishPageAccess('30'), 4000)
        const t2 = setInterval(() => publishPageAccess('10'), 5000)
        ;(client as any)._pageAccessTimers = [t1, t2]
      }
    })

    client.on('message', (_topic, message) => {
      if (system === 1) {
        try {
          const msgBuffer = normalizeMessagePayload(message)
          if (!msgBuffer) return
          const parsed = parseMqttBinary(msgBuffer)
          const update = binaryToRunInfo(parsed)
          if (Object.keys(update).length === 0) return

          for (const key in update) {
            if (key === 'mqttFloor') {
              const mqttFloor = update.mqttFloor
              if (mqttFloor != null) {
                const mapList = floorMapList?.value ?? []
                const matched = mapList.find((f) => f.mqttFloor === mqttFloor)
                runInfo.value.floor = matched != null ? matched.actualFloor : mqttFloor
              }
              continue
            }

            const value = update[key as keyof typeof update]
            if (value !== null && value !== undefined) {
              runInfo.value[key] = value
            }
          }

          runInfo.value.gmt = new Date().toISOString()
        } catch (error) {
          console.error('[MQTT] 二进制解析失败:', error)
        }
        return
      }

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
      } catch (error) {
        console.error('[MQTT] JSON 解析失败:', error)
      }
    })
  }

  const disconnect = () => {
    if (!client) return
    const timers = (client as any)._pageAccessTimers
    if (Array.isArray(timers)) {
      timers.forEach((t: number) => clearInterval(t))
    }
    client.end()
    client = null
  }

  return {
    connect,
    disconnect,
  }
}
