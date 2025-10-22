// import { getCurrentUserApi } from "@@/apis/users"
import { setToken as _setToken, getToken, removeToken } from "@@/utils/cache/cookies"
import { getloginuserinfonew } from "@/pages/login/apis"
import { pinia } from "@/pinia"
import { resetRouter } from "@/router"
import { routerConfig } from "@/router/config"
import { useSettingsStore } from "./settings"
import { useTagsViewStore } from "./tags-view"

export const useUserStore = defineStore("user", () => {
  const token = ref<string>(getToken() || "")

  const roles = ref<string[]>([])

  const username = ref<string>("")

  const tagsViewStore = useTagsViewStore()

  const settingsStore = useSettingsStore()

  // 添加请求状态标志
  const isFetchingUserInfo = ref(false)

  // 设置 Token
  const setToken = (value: string) => {
    _setToken(value)
    token.value = value
  }

  interface MenuItem {
    path: string
    name: string
    code: string
    component: string
    redirect: string
    meta: {
      title: string
      icon: string
      noCache: boolean
      affix: boolean
    }
    children: MenuItem[]
    id: string
    parentId: string
    order: number
    isLeaf: boolean
    nodeType: any
  }

  interface Button {
    id: string
    parentId: string
    name: string
    code: string
  }

  interface UserInfo {
    id: string
    name: string
    userName: string
    imageUrl: string
    status: any
    menus: MenuItem[]
    buttons: Button[]
  }

  const userInfo = ref<UserInfo | null>(null)

  const setUserInfo = (info: UserInfo) => {
    userInfo.value = info
    console.log("setUserInfo:", userInfo.value)
  }

  // 获取用户详情（包含菜单权限）
  const getInfo = async () => {
    // 如果正在请求中，直接返回现有用户信息或等待
    if (isFetchingUserInfo.value) {
      if (userInfo.value) {
        return userInfo.value
      }
      // 等待请求完成
      await new Promise((resolve) => {
        const checkInterval = setInterval(() => {
          if (!isFetchingUserInfo.value) {
            clearInterval(checkInterval)
            resolve(true)
          }
        }, 50)
      })
      return userInfo.value
    }

    // 如果已经有用户信息，直接返回
    if (userInfo.value) {
      return userInfo.value
    }

    try {
      isFetchingUserInfo.value = true
      const userInfoData: any = await getloginuserinfonew()
      console.log("获取到的用户信息/user.tss:", userInfoData)

      setUserInfo(userInfoData)
      return userInfoData
    } catch (error) {
      console.error("获取用户信息失败:", error)
      throw error
    } finally {
      isFetchingUserInfo.value = false
    }
  }

  // 强制重新获取用户信息（用于手动刷新）
  const refreshUserInfo = async () => {
    userInfo.value = null
    isFetchingUserInfo.value = false
    return getInfo()
  }

  // 登出
  const logout = () => {
    removeToken()
    token.value = ""
    roles.value = []
    userInfo.value = null
    isFetchingUserInfo.value = false
    resetRouter()
    resetTagsView()
  }

  // 重置 Token
  const resetToken = () => {
    removeToken()
    token.value = ""
    roles.value = []
    userInfo.value = null
    isFetchingUserInfo.value = false
  }

  // 重置 Visited Views 和 Cached Views
  const resetTagsView = () => {
    if (!settingsStore.cacheTagsView) {
      tagsViewStore.delAllVisitedViews()
      tagsViewStore.delAllCachedViews()
    }
  }

  return {
    token,
    roles,
    username,
    userInfo,
    setUserInfo,
    setToken,
    getInfo,
    refreshUserInfo,
    logout,
    resetToken
  }
})

/**
 * @description 在 SPA 应用中可用于在 pinia 实例被激活前使用 store
 * @description 在 SSR 应用中可用于在 setup 外使用 store
 */
export function useUserStoreOutside() {
  return useUserStore(pinia)
}
