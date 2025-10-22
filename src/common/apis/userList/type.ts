// 用户相关类型
export interface User {
  id: string
  name: string
  userName: string
  baseStatus: number
  statusDesc: string
  createUserName: string
  creationTime: string
  updateUserName: string
  lastModificationTime: string
  roleNames: string
  systemCode?: string
  baseStatusEnumBool?: boolean
}

export interface Role {
  id: string
  name: string
}

export interface ErpSystem {
  id: string
  systemName: string
}

export interface Menu {
  id: string
  name: string
  children?: Menu[]
}

// 表单相关类型
export interface NameSearch {
  searchType: number
  content: string | null
}

export interface TimeSearch {
  searchType: number
  beginTime: string | null
  endTime: string | null
}

export interface QueryForm {
  nameSearch: NameSearch
  timeSearch: TimeSearch
  creatorId: string | null
  updatorId: string | null
  roleId: string | null
  sorting: string | null
  skipCount: number
  maxResultCount: number
}

export interface AddDialogForm {
  id?: string
  name: string
  userName: string
  baseStatusEnumBool?: boolean
  systemCode?: string
  roleNames?: string[]
}

// API响应类型
export interface ListResponse<T> {
  totalCount: number
  items: T[]
}

export interface LogItem {
  id: string
  operation: string
  operationTime: string
  operator: string
  // 其他日志字段...
}

// 组件Props类型
export interface MenuBySystemProps {
  systems: ErpSystem[]
  form: {
    systemId: string
    userId: string
  }
  title?: string
  visible: boolean
  data: Menu[]
  checkedKeys: string[]
  props?: {
    children: string
    label: string
    id: string
    disabled?: () => boolean
  }
}
