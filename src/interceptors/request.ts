/* eslint-disable no-param-reassign */
import qs from 'qs'
import { useSystemStore, useUserStore } from '@/store'
import { platform } from '@/utils/platform'
import { getEnvBaseUrl } from '@/utils'
import { loginPage } from '@/common/pages'

export type CustomRequestOptions = UniApp.RequestOptions & {
  query?: Record<string, any>
  /** 出错时是否隐藏错误提示 */
  hideErrorToast?: boolean
} & IUniUploadFileOptions // 添加uni.uploadFile参数类型

// 请求基准地址
const baseUrl = getEnvBaseUrl()

// 拦截器配置
const httpInterceptor = {
  // 拦截前触发
  invoke(options: CustomRequestOptions) {
    // 接口请求支持通过 query 参数配置 queryString
    if (options.query) {
      const queryStr = qs.stringify(options.query)
      if (options.url.includes('?')) {
        options.url += `&${queryStr}`
      } else {
        options.url += `?${queryStr}`
      }
    }
    // 非 http 开头需拼接地址
    if (!options.url.startsWith('http')) {
      // #ifdef H5
      options.url = import.meta.env.VITE_APP_PROXY_PREFIX + options.url
      // #endif
      // 非H5正常拼接
      // #ifndef H5
      options.url = baseUrl + options.url
      // #endif
      // TIPS: 如果需要对接多个后端服务，也可以在这里处理，拼接成所需要的地址
    }
    // 1. 请求超时
    options.timeout = 10000 // 10s
    // 2. （可选）添加小程序端请求头标识
    options.header = {
      platform, // 可选，与 uniapp 定义的平台一致，告诉后台来源
      ...options.header,
    }

    // 3. 添加 token 请求头标识
    const userStore = useUserStore()
    const { token } = userStore.userInfo as unknown as IUserInfo
    if (token) {
      options.header.token = token
    }
  },
  success(res: UniApp.RequestSuccessCallbackResult) {
    // 效仿axios
    if (res.statusCode >= 200 && res.statusCode < 300) {
      const data = res.data as { code: string }
      const msg = (res.data as any)?.msg ?? ''
      const needRelogin =
        data.code === '0' &&
        /(登录|token|失效|过期|未登录|认证)/i.test(String(msg))
      if (needRelogin) {
        const userStore = useUserStore()
        userStore.resetUserInfo()
        uni.navigateTo({ url: loginPage })
        return Promise.reject(res)
      }
    }

    return Promise.resolve(res)
  },
}

export const requestInterceptor = {
  install() {
    // 拦截 request 请求
    uni.addInterceptor('request', httpInterceptor)
    // 拦截 uploadFile 文件上传
    uni.addInterceptor('uploadFile', httpInterceptor)
  },
}
