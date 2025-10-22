import type { Router } from "vue-router"
import type { UserInfo } from "@/pinia/stores/user"
import { setRouteChange } from "@@/composables/useRouteListener"
import { useTitle } from "@@/composables/useTitle"
import { getToken } from "@@/utils/cache/cookies"
import NProgress from "nprogress"
import { usePermissionStore } from "@/pinia/stores/permission"
import { useUserStore } from "@/pinia/stores/user"
import { routerConfig } from "@/router/config"
import { isWhiteList } from "@/router/whitelist"

NProgress.configure({ showSpinner: false })

const { setTitle } = useTitle()

const LOGIN_PATH = "/login"

// 添加全局标志，避免重复请求
let isFetchingUserInfo = false

export function registerNavigationGuard(router: Router) {
  // 全局前置守卫
  router.beforeEach(async (to, _from) => {
    NProgress.start()
    const userStore = useUserStore()
    const permissionStore = usePermissionStore()

    // 如果没有登录
    if (!getToken()) {
      // 如果在免登录的白名单中，则直接进入
      if (isWhiteList(to)) return true
      // 其他没有访问权限的页面将被重定向到登录页面
      return `${LOGIN_PATH}?redirect=${encodeURIComponent(to.fullPath)}`
    }

    // 如果已经登录，并准备进入 Login 页面，则重定向到主页
    if (to.path === LOGIN_PATH) return "/"

    // 如果用户信息已经存在且动态路由已添加，直接放行
    if (userStore.userInfo && permissionStore.addRoutes.length > 0) {
      return true
    }

    // 如果正在获取用户信息，等待完成
    if (isFetchingUserInfo) {
      // 等待一小段时间后重试
      await new Promise(resolve => setTimeout(resolve, 100))
      return { ...to, replace: true }
    }

    // 否则要重新获取权限角色
    try {
      isFetchingUserInfo = true
      await userStore.getInfo()
      console.log("guardTS=>userStore:", userStore.userInfo)

      // 使用类型断言确保 TypeScript 知道 userInfo 的类型
      const userInfo = userStore.userInfo as UserInfo

      // 只有在动态路由尚未添加时才生成和添加路由
      if (permissionStore.addRoutes.length === 0) {
        // 根据 userInfo.menus 生成动态路由
        if (userInfo && userInfo.menus) {
          console.log("路由守卫中生成动态路由，菜单数据:", userInfo.menus)
          // 调用 permissionStore 的方法，基于 menus 数组生成路由
          permissionStore.setRoutesByMenus(userInfo.menus)
          // 设置按钮权限
          permissionStore.setButtons(userInfo.buttons || [])
        } else {
          // 如果没有 menus 数据，使用默认路由
          permissionStore.setAllRoutes()
        }

        // 将 "有访问权限的动态路由" 添加到 Router 中
        console.log("路由守卫中添加动态路由:", permissionStore.addRoutes)
        permissionStore.addRoutes.forEach((route) => {
          console.log("添加路由:", route)
          router.addRoute(route)
        })

        // 设置 replace: true, 因此导航将不会留下历史记录
        return { ...to, replace: true }
      }

      return true
    } catch (error) {
      // 过程中发生任何错误，都直接重置 Token，并重定向到登录页面
      userStore.resetToken()
      ElMessage.error((error as Error).message || "路由守卫发生错误")
      return LOGIN_PATH
    } finally {
      isFetchingUserInfo = false
    }
  })

  // 全局后置钩子
  router.afterEach((to) => {
    setRouteChange(to)
    setTitle(to.meta.title)
    NProgress.done()
  })
}
