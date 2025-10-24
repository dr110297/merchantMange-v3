import type { App } from "vue"
import { installElementPlusIcons } from "./element-plus-icons"
import { installPermissionDirective } from "./permission-directive"
import { installSvgIcon } from "./svg-icon"
import { installVxeTable } from "./vxe-table"

export function installPlugins(app: App) {
  installElementPlusIcons(app)// 装 Element Plus 图标
  installPermissionDirective(app)// 安装权限指令
  installSvgIcon(app)// svg-icon
  installVxeTable(app)// 安装vxe-table
}
