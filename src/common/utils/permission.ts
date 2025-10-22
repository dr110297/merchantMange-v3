import { isArray } from "@@/utils/validate"
import { useUserStore } from "@/pinia/stores/user"

/** 全局权限判断函数，和权限指令 v-permission 功能类似 */
export function checkPermission(permissionRoles: string[]): boolean {
  // 判断传入的权限角色是否是一个非空数组
  if (isArray(permissionRoles) && permissionRoles.length > 0) {
    // 从用户存储中获取当前用户的角色列表
    const { roles } = useUserStore()
    // 检查当前用户的角色列表中是否有至少一个角色在传入的权限角色数组中
    return roles.some(role => permissionRoles.includes(role))
  } else {
    // 如果传入的参数不是非空数组，则在控制台打印错误信息，并返回false
    console.error("参数必须是一个数组且长度大于 0，参考：checkPermission(['admin', 'editor'])")
    return false
  }
}
