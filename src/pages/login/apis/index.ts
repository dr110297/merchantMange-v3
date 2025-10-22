import type * as Auth from "./type"
import { request } from "@/http/axios"
import { request2 } from "@/http/axios2"

/** 获取登录验证码 */
export function getCaptchaApi() {
  return request<Auth.CaptchaResponseData>({
    url: "auth/captcha",
    method: "get"
  })
}

/** 登录并返回 Token */
export function loginApi(data: Auth.LoginRequestData) {
  return request<Auth.LoginResponseData>({
    url: "auth/login",
    method: "post",
    data
  })
}

// 单独的获取token接口
export function connectToken(data: Auth.LoginRequestData) {
  return request2<Auth.LoginResponseData>({
    url: "/connect/token",
    method: "post",
    data
  })
}
export function getloginuserinfonew() {
  return request({
    url: "/api/app/users/user/getmerchantloginuserinfo",
    method: "get"
  })
}
