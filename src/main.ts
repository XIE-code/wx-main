import { createSSRApp } from 'vue'
import App from './App.vue'
import store from './store'
import { requestInterceptor, prototypeInterceptor } from './interceptors'
import TlbsMap from 'tlbs-map-vue'
import 'virtual:uno.css'
// import 'weconsole/dist/npm/main/init'

export function createApp() {
  const app = createSSRApp(App)
  app.use(store)
  app.use(requestInterceptor)
  app.use(TlbsMap)
  app.use(prototypeInterceptor)
  return {
    app,
  }
}
