import { request } from "@/http/axios"

// 用户相关接口
export const userApi = {

  // 获取商家列表
  getmerchantaccounts: (data: any) => {
    return request({
      url: "/api/app/products/productpurchasemerchant/getmerchantaccounts",
      method: "post",
      data
    })
  },
  // 商家创建账号
  createmerchantaccount: (data: any) => {
    return request({
      url: "/api/app/products/productpurchasemerchant/createmerchantaccount",
      method: "post",
      data
    })
  },
  // 获取商家用户详情
  getInfo: (id: string) => {
    return request({
      url: `/api/app/users/user/get?id=${id}`,
      method: "get"
    })
  },
  // 修改商家用户详情
  modifyUser: (data: any) => {
    return request({
      url: "/api/app/users/user/modify",
      method: "post",
      data
    })
  },
  // 改变用户状态
  changeStatus: (data: any) => {
    return request({
      url: "/api/app/users/user/changestatus",
      method: "post",
      data
    })
  },
  // 重置密码
  resetPassword: (id: string) => {
    return request({
      url: `/api/app/users/user/resetpassword?Id=${id}`,
      method: "post"
    })
  },

  // 获取日志列表
  getLogListPaged: (data: any) => {
    return request({
      url: "/api/app/users/user/getloglistpaged",
      method: "post",
      data
    })
  },
  // 获取所有角色
  getAllRoles: (params?: string) => {
    return request({
      url: `/api/app/users/role/getall${params || ""}`,
      method: "get"
    })
  },
  // 获取用户角色
  getRolesByUser: (userId: string) => {
    return request({
      url: `/api/app/users/user/getrolesbyuser?userId=${userId}`,
      method: "get"
    })
  },
  // 设置角色（批量）
  setRole: (data: any) => {
    return request({
      url: "/api/app/users/user/setrole",
      method: "post",
      data
    })
  },

  // 设置角色（单个）
  setRoleSingle: (data: any) => {
    return request({
      url: "/api/app/users/user/setrolesingle",
      method: "post",
      data
    })
  },
  ////////////////////////////////////////////////////////////////////////
  ////////////////////////////////////////////////////////////////////////
  ////////////////////////////////////////////////////////////////////////
  // 获取商家列表
  getMerchantListPaged: (data: any) => {
    return request({
      url: "/user/getmerchantlistpaged",
      method: "post",
      data
    })
  },

  // 获取所有用户
  getAllUsers: () => {
    return request({
      url: "/user/getall",
      method: "get"
    })
  },

  // 创建用户
  createUser: (data: any) => {
    return request({
      url: "/user/create",
      method: "post",
      data
    })
  },

  // 删除角色
  deleteRole: (data: any) => {
    return request({
      url: "/user/deleterole",
      method: "post",
      data
    })
  },

  // 获取当前用户菜单（按系统）
  getCurrentUserMenuBySystem: (data: any) => {
    return request({
      url: "/user/getcurrentusermenubysystem",
      method: "post",
      data
    })
  }
}

// 菜单相关接口
export const menuApi = {
  // 获取所有菜单
  getAllMenus: (params?: string) => {
    return request({
      url: `/menu/getall${params || ""}`,
      method: "get"
    })
  }
}

// ERP系统相关接口
export const erpSystemApi = {
  // 获取所有ERP系统
  getAllErpSystems: (params?: string) => {
    return request({
      url: `/erpsystem/getall${params || ""}`,
      method: "get"
    })
  }
}
