import mqtt from 'wx-mqtt'

export function createMqttClient({ host, port, url, clientId, username, password }) {
  const connectOptions: any = {
    clientId,
    username,
    password,
    reconnectPeriod: 3000,
    clean: true,
    keepalive: 60,
  }

  const client = url
    ? mqtt.connect(url, connectOptions)
    : mqtt.connect({ protocol: 'wss', host, port, ...connectOptions })

  client.on('connect', () => {
    console.log('MQTT connected')
  })

  client.on('error', (err) => {
    console.error('MQTT error', err)
  })

  client.on('reconnect', () => {
    console.log('MQTT reconnecting...')
  })

  client.on('close', () => {
    console.log('MQTT connection closed')
  })

  return client
}
