import type { App, Directive } from "vue"
import { isArray } from "@@/utils/validate"
import { useUserStore } from "@/pinia/stores/user"

/**
 * @name 权限指令
 * @description 和权限判断函数 checkPermission 功能类似
 */
const permission: Directive = {
  mounted(el, binding) {
    // 从绑定值中获取权限角色数组，这里将binding.value重命名为permissionRoles
    const { value: permissionRoles } = binding
    // 从用户存储中获取当前用户的角色列表
    const { roles } = useUserStore()
    // 判断传入的权限角色是否是一个非空数组
    if (isArray(permissionRoles) && permissionRoles.length > 0) {
      // 检查当前用户的角色列表中是否有至少一个角色在传入的权限角色数组中
      const hasPermission = roles.some(role => permissionRoles.includes(role))
      // 如果没有权限，则从父节点中移除该元素
      hasPermission || el.parentNode?.removeChild(el)
    } else {
      // 如果传入的参数不是非空数组，则抛出错误
      throw new Error(`参数必须是一个数组且长度大于 0，参考：v-permission="['admin', 'editor']"`)
    }
  }
}

// 导出安装指令的函数，供Vue应用使用
export function installPermissionDirective(app: App) {
  app.directive("permission", permission)
}
