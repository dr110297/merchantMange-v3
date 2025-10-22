import type { AxiosInstance, AxiosRequestConfig } from "axios"
import { getToken } from "@@/utils/cache/cookies"
import axios from "axios"
import { get, merge } from "lodash-es"
import { useUserStore } from "@/pinia/stores/user"

/** 创建请求实例 */
function createInstance() {
  // 创建一个 axios 实例命名为 instance
  const instance = axios.create()
  // 请求拦截器
  instance.interceptors.request.use(
    // 发送之前
    (config) => {
      // 添加请求日志
      return config
    },
    // 发送失败
    error => Promise.reject(error)
  )
  // 响应拦截器（可根据具体业务作出相应的调整）
  instance.interceptors.response.use(
    (response) => {
      // apiData 是 api 返回的数据
      const apiData = response.data

      console.log("✅ 请求成功:", {
        URL: response.config.url,
        完整URL: (response.config.baseURL || "") + (response.config.url || ""),
        状态码: response.status,
        状态文本: response.statusText,
        响应数据: apiData
      })

      return apiData
      // 二进制数据则直接返回
      // const responseType = response.config.responseType
      // if (responseType === "blob" || responseType === "arraybuffer") return apiData
    },
    (error) => {
      console.error("❌ 请求失败:", {
        URL: error.config?.url,
        基准地址: error.config?.baseURL,
        完整URL: (error.config?.baseURL || "") + (error.config?.url || ""),
        状态码: error.response?.status,
        状态文本: error.response?.statusText,
        错误信息: error.message,
        响应数据: error.response?.data
      })

      ElMessage.error(error.response?.data.message)
      return Promise.reject(error)
    }
  )
  return instance
}

/** 创建请求方法 */
function createRequest(instance: AxiosInstance) {
  return <T>(config: AxiosRequestConfig): Promise<T> => {
    const token = getToken()

    // 打印环境信息用于调试
    console.log("🔧 创建请求配置:", {
      当前模式: import.meta.env.MODE,
      开发环境: import.meta.env.DEV,
      代理目标: import.meta.env.VITE_APP_AUTH_API,
      传入配置: config
    })

    // 默认配置
    const defaultConfig: AxiosRequestConfig = {
      // 接口地址，设置为 /dev，这样所有请求都会走代理
      baseURL: import.meta.env.VITE_APP_BASE_API,
      // 请求头
      headers: {
        // 携带 Token
        "Authorization": token ? `Bearer ${token}` : undefined,
        "Content-Type": "application/json"
      },
      // 请求体
      data: {},
      // 请求超时
      timeout: 5000,
      // 跨域请求时是否携带 Cookies
      withCredentials: false
    }

    // 将默认配置 defaultConfig 和传入的自定义配置 config 进行合并成为 mergeConfig
    const mergeConfig = merge(defaultConfig, config)

    return instance(mergeConfig)
  }
}

/** 用于请求的实例 */
const instance = createInstance()

/** 用于请求的方法 */
export const request = createRequest(instance)
