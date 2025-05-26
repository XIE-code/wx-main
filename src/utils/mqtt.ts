// utils/mqtt.ts
import mqtt, { MqttClient, IClientOptions } from 'mqtt/dist/mqtt'

let client: MqttClient | null = null

export const createMQTTClient = (deviceID: string, onMessage: (payload: any) => void) => {
  if (client) {
    client.end(true) // 关闭旧连接，避免重复连接
  }

  const options: IClientOptions = {
    username: import.meta.env.VITE_MQTT_USERNAME,
    password: import.meta.env.VITE_MQTT_PASSWORD,
    clientId: 'vue_mqtt_' + Math.random().toString(16).slice(2, 10),
    reconnectPeriod: 3000, // 自动重连间隔
    clean: true,
  }

  // 适配平台
  const mqttUrl =
    typeof window !== 'undefined'
      ? import.meta.env.VITE_MQTT_URL
      : 'wxs://sharemarttech.com:8084/mqtt'

  client = mqtt.connect(mqttUrl, options)

  client.on('connect', () => {
    console.log('MQTT连接成功')
    client?.subscribe(deviceID, (err) => {
      if (err) console.error('订阅失败', err)
      else console.log(`订阅主题成功: ${deviceID}`)
    })
  })

  client.on('message', (topic, message) => {
    try {
      const payload = JSON.parse(message.toString())
      onMessage(payload)
    } catch (e) {
      console.error('MQTT 消息处理错误', e)
    }
  })

  client.on('error', (err) => {
    console.error('MQTT 错误：', err)
  })

  client.on('reconnect', () => {
    console.log('MQTT 重连中...')
  })

  client.on('close', () => {
    console.log('MQTT 连接关闭')
  })

  return client
}

export const disconnectMQTT = () => {
  if (client) {
    client.end(true)
    console.log('MQTT 已断开')
  }
}
