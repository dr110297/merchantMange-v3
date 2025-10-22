import type { RouteRecordRaw } from "vue-router"
import { pinia } from "@/pinia"
import { constantRoutes, dynamicRoutes } from "@/router"
import { routerConfig } from "@/router/config"
import { flatMultiLevelRoutes } from "@/router/helper"

function hasPermission(roles: string[], route: RouteRecordRaw) {
  const routeRoles = route.meta?.roles
  return routeRoles ? roles.some(role => routeRoles.includes(role)) : true
}

function filterDynamicRoutes(routes: RouteRecordRaw[], roles: string[]) {
  const res: RouteRecordRaw[] = []
  routes.forEach((route) => {
    const tempRoute = { ...route }
    if (hasPermission(roles, tempRoute)) {
      if (tempRoute.children) {
        tempRoute.children = filterDynamicRoutes(tempRoute.children, roles)
      }
      res.push(tempRoute)
    }
  })
  return res
}

// 定义与 user store 中相同的接口，确保类型一致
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

// 预加载所有视图组件
const modules = import.meta.glob("@/views/**/index.vue")

export const usePermissionStore = defineStore("permission", () => {
  // 可访问的路由
  const routes = ref<RouteRecordRaw[]>([])

  // 有访问权限的动态路由
  const addRoutes = ref<RouteRecordRaw[]>([])

  // 按钮权限列表
  const buttons = ref<Button[]>([])

  // 根据角色生成可访问的 Routes（可访问的路由 = 常驻路由 + 有访问权限的动态路由）
  const setRoutes = (roles: string[]) => {
    const accessedRoutes = filterDynamicRoutes(dynamicRoutes, roles)
    set(accessedRoutes)
  }

  // 所有路由 = 所有常驻路由 + 所有动态路由
  const setAllRoutes = () => {
    set(dynamicRoutes)
  }

  // 根据 menus 数组生成路由
  const setRoutesByMenus = (menus: MenuItem[]) => {
    const accessedRoutes = transformMenusToRoutes(menus)
    console.log("转换后的动态路由:", accessedRoutes)
    set(accessedRoutes)
  }

  // 设置按钮权限
  const setButtons = (buttonsList: Button[]) => {
    buttons.value = buttonsList
  }

  // 检查按钮权限
  const hasButtonPermission = (buttonCode: string): boolean => {
    return buttons.value.some(button => button.code === buttonCode)
  }

  // 统一设置
  const set = (accessedRoutes: RouteRecordRaw[]) => {
    routes.value = constantRoutes.concat(accessedRoutes)
    addRoutes.value = routerConfig.thirdLevelRouteCache ? flatMultiLevelRoutes(accessedRoutes) : accessedRoutes
  }

  // 将 menus 数组转换为路由
  const transformMenusToRoutes = (menus: MenuItem[]): RouteRecordRaw[] => {
    const routes: RouteRecordRaw[] = []

    menus.forEach((menu) => {
      // 转换菜单为路由
      const menuRoutes = transformMenuToRoute(menu)
      if (menuRoutes) {
        routes.push(menuRoutes)
      }
    })

    return routes
  }

  // 将单个菜单转换为路由
  const transformMenuToRoute = (menu: MenuItem): RouteRecordRaw | null => {
    console.log(`转换菜单: ${menu.name}, 路径: ${menu.path}, 组件: ${menu.component}, 子菜单数量: ${menu.children?.length || 0}`)

    // 创建基础路由对象
    const route: any = {
      path: menu.path,
      name: menu.name,
      meta: {
        title: menu.meta.title,
        icon: menu.meta.icon,
        noCache: menu.meta.noCache,
        affix: menu.meta.affix
      }
    }

    // 关键修复：如果菜单有子菜单，设置 alwaysShow 为 true
    if (menu.children && menu.children.length > 0) {
      route.meta.alwaysShow = true // 强制显示父级菜单
    }

    // 特殊处理：对于首页路由，设置特殊标记但不隐藏
    if (menu.path === "/merchantList" && menu.name === "首页") {
      route.meta.isHomepageParent = true // 标记为首页父级，用于特殊处理
      console.log(`特殊处理首页路由: ${menu.name}，标记为首页父级`)
    }

    // 处理组件
    if (menu.component === "Layout") {
      // 如果是布局组件，使用 Layout
      route.component = () => import("@/layouts/index.vue")
      console.log(`菜单 ${menu.name} 设置为Layout组件`)
    } else if (menu.component) {
      // 如果是页面组件
      const component = getComponent(menu.component)
      if (component) {
        route.component = component
        console.log(`菜单 ${menu.name} 设置为页面组件: ${menu.component}`)
      }
    }

    // 处理重定向
    if (menu.redirect) {
      route.redirect = menu.redirect
    } else if (menu.children && menu.children.length > 0) {
      // 自动重定向到第一个子路由
      const firstChild = menu.children[0]
      route.redirect = firstChild.path
      console.log(`菜单 ${menu.name} 自动重定向到: ${firstChild.path}`)
    }

    // 处理子菜单
    if (menu.children && menu.children.length > 0) {
      const childRoutes: RouteRecordRaw[] = []

      menu.children.forEach((child) => {
        // 使用相对路径而不是绝对路径
        const childRoute = transformChildMenuToRoute(child, menu.path)
        if (childRoute) {
          childRoutes.push(childRoute)
        }
      })

      // 如果当前路由是布局路由，设置 children
      if (route.component && route.component.toString().includes("Layout")) {
        route.children = childRoutes
        console.log(`菜单 ${menu.name} 添加了 ${childRoutes.length} 个子路由`)
      } else if (childRoutes.length > 0) {
        // 如果当前路由不是布局路由但有子路由，需要特殊处理
        console.warn(`菜单 ${menu.name} 有子路由但不是布局路由，可能需要调整数据结构`)
        route.children = childRoutes
      }
    }

    return route as RouteRecordRaw
  }

  // 转换子菜单为路由
  const transformChildMenuToRoute = (child: MenuItem, parentPath: string): RouteRecordRaw | null => {
    // 创建子路由对象
    const childRoute: any = {
      path: getChildPath(child.path, parentPath),
      name: child.name,
      meta: {
        title: child.meta.title,
        icon: child.meta.icon,
        noCache: child.meta.noCache,
        affix: child.meta.affix
      }
    }

    // 设置组件
    if (child.component && child.component !== "Layout") {
      const component = getComponent(child.component)
      if (component) {
        childRoute.component = component
        console.log(`子菜单 ${child.name} 设置为页面组件: ${child.component}`)
      } else {
        console.error(`无法为子菜单 ${child.name} 找到组件: ${child.component}`)
        return null
      }
    } else if (child.children && child.children.length > 0) {
      // 如果子菜单还有子菜单，递归处理
      const grandChildRoutes: RouteRecordRaw[] = []
      child.children.forEach((grandChild) => {
        const grandChildRoute = transformChildMenuToRoute(grandChild, child.path)
        if (grandChildRoute) {
          grandChildRoutes.push(grandChildRoute)
        }
      })
      childRoute.children = grandChildRoutes
    }

    return childRoute as RouteRecordRaw
  }

  // 获取子路由路径（将绝对路径转换为相对路径）
  const getChildPath = (childPath: string, parentPath: string): string => {
    // 如果子路径以父路径开头，提取相对路径
    if (childPath.startsWith(parentPath)) {
      let relativePath = childPath.slice(parentPath.length)
      // 移除开头的斜杠
      if (relativePath.startsWith("/")) {
        relativePath = relativePath.slice(1)
      }
      return relativePath || "index" // 如果相对路径为空，使用 'index'
    }
    // 如果不以父路径开头，直接使用（这种情况应该避免）
    console.warn(`子路径 ${childPath} 不以父路径 ${parentPath} 开头`)
    return childPath.replace(/^\//, "") // 移除开头的斜杠
  }

  // 根据组件路径获取组件 - 使用 import.meta.glob 预加载
  const getComponent = (componentPath: string): (() => Promise<any>) | null => {
    if (!componentPath) {
      console.warn("组件路径为空")
      return null
    }

    // 处理布局组件
    if (componentPath === "Layout") {
      return () => import("@/layouts/index.vue")
    }

    // 处理页面组件 - 移除开头的斜杠
    let normalizedPath = componentPath
    if (normalizedPath.startsWith("/")) {
      normalizedPath = normalizedPath.slice(1)
    }

    console.log(`查找组件: ${componentPath}, 标准化路径: ${normalizedPath}`)

    // 查找匹配的组件
    for (const [path, component] of Object.entries(modules)) {
      // 更精确的匹配逻辑
      if (path.includes(normalizedPath) && path.endsWith("/index.vue")) {
        console.log(`找到匹配的组件: ${path}`)
        return component as () => Promise<any>
      }
    }

    console.error(`未找到组件: ${componentPath}, 查找的标准化路径: ${normalizedPath}`)
    console.log(`可用的组件路径:`, Object.keys(modules))

    // 如果找不到组件，返回一个默认的404页面
    return () => import("@/pages/error/404.vue")
  }

  return {
    routes,
    addRoutes,
    buttons,
    setRoutes,
    setAllRoutes,
    setRoutesByMenus,
    setButtons,
    hasButtonPermission
  }
})

/**
 * @description 在 SPA 应用中可用于在 pinia 实例被激活前使用 store
 * @description 在 SSR 应用中可用于在 setup 外使用 store
 */
export function usePermissionStoreOutside() {
  return usePermissionStore(pinia)
}
