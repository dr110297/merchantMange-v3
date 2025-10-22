export interface LoginRequestData {
  username: string
  /** 密码 */
  password: string
  /** 验证码 */
  identifyCode: string
  client_id: string
  client_secret: string
  grant_type: string
  validateCode: string
}

export type CaptchaResponseData = ApiResponseData<string>

export type LoginResponseData = ApiResponseData<{ token: string }>
