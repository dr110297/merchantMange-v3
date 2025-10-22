<script lang="ts" setup>
import type { FormRules } from "element-plus"
import type { LoginRequestData } from "./apis/type"
import ThemeSwitch from "@@/components/ThemeSwitch/index.vue"
import { Lock, User } from "@element-plus/icons-vue"
import axios from "axios"
import qs from "qs"
import { usePermissionStore } from "@/pinia/stores/permission" // 新增导入
import { useSettingsStore } from "@/pinia/stores/settings"
import { useUserStore } from "@/pinia/stores/user"
import Owl from "./components/Owl.vue"
import { useFocus } from "./composables/useFocus"

const route = useRoute()

const router = useRouter()

const userStore = useUserStore()

const permissionStore = usePermissionStore() // 新增权限store

const settingsStore = useSettingsStore()

const { isFocus, handleBlur, handleFocus } = useFocus()

/** 登录表单元素的引用 */
const loginFormRef = useTemplateRef("loginFormRef")

/** 登录按钮 Loading */
const loading = ref(false)

/** 验证码图片 URL */
const codeUrl = ref("")

/** 登录表单数据 */

const loginFormData: LoginRequestData = reactive({
  username: "patuoxun",
  password: "patuoxun123456",
  identifyCode: "",
  client_id: "basic-web",
  client_secret: "1q2w3e*",
  grant_type: "password",
  validateCode: ""
})

/** 登录表单校验规则 */
const loginFormRules: FormRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" }
  ]
}

/** 登录成功后处理动态路由 */
async function handleAfterLogin(userInfo: any) {
  console.log("获取到的用户信息:", userInfo)
  console.log("获取到的动态菜单:", userInfo.menus)
  console.log("获取到的登录人:", userInfo.name)
  console.log("获取到的登录人id:", userInfo.id)

  // 设置用户信息
  userStore.setUserInfo(userInfo)

  // 关键修复：立即生成并添加动态路由
  if (userInfo && userInfo.menus) {
    console.log("开始生成动态路由，菜单数据:", userInfo.menus)

    // 根据 menus 生成动态路由
    permissionStore.setRoutesByMenus(userInfo.menus)

    // 设置按钮权限
    permissionStore.setButtons(userInfo.buttons || [])

    // 将动态路由添加到路由器中
    console.log("准备添加到路由器的动态路由:", permissionStore.addRoutes)
    permissionStore.addRoutes.forEach((route) => {
      console.log("添加路由:", route)
      router.addRoute(route)
    })

    console.log("当前所有路由:", router.getRoutes())
  }

  // 跳转页面
  const redirectPath = route.query.redirect ? decodeURIComponent(route.query.redirect as string) : "/"
  console.log("跳转到:", redirectPath)
  router.push(redirectPath)
}

/** 登录 */
function handleLogin() {
  loginFormRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true

    // 使用 Promise 链确保顺序执行
    axios({
      method: "post",
      url: `${import.meta.env.VITE_APP_AUTH_API}/connect/token`,
      data: qs.stringify(loginFormData)
    })
      .then(({ data }) => {
        // 设置 token
        userStore.setToken(data.access_token)

        return userStore.getInfo()
      })
      .then((userInfo: any) => {
        return handleAfterLogin(userInfo)
      })
      .catch((error) => {
        console.error("登录失败:", error)
        ElMessage.error({
          message: "登录异常,请检查账号和密码",
          type: "error",
          duration: 5 * 1000
        })
      })
      .finally(() => {
        loading.value = false
      })
  })
}

/** 创建验证码 */
function createCode() {
  // 清空已输入的验证码
  // 清空验证图片
  codeUrl.value = ""
  // 获取验证码图片
}

// 初始化验证码
createCode()
</script>

<template>
  <div class="login-container">
    <ThemeSwitch v-if="settingsStore.showThemeSwitch" class="theme-switch" />
    <Owl :close-eyes="isFocus" />
    <div class="login-card">
      <div class="title">
        <img src="@@/assets/images/layouts/logo-text-2.png">
      </div>
      <div class="content">
        <el-form ref="loginFormRef" :model="loginFormData" :rules="loginFormRules" @keyup.enter="handleLogin">
          <el-form-item prop="username">
            <el-input
              v-model.trim="loginFormData.username"
              placeholder="用户名"
              type="text"
              tabindex="1"
              :prefix-icon="User"
              size="large"
            />
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model.trim="loginFormData.password"
              placeholder="密码"
              type="password"
              tabindex="2"
              :prefix-icon="Lock"
              size="large"
              show-password
              @blur="handleBlur"
              @focus="handleFocus"
            />
          </el-form-item>
          <el-button :loading="loading" type="primary" size="large" @click.prevent="handleLogin">
            登 录
          </el-button>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: 100%;
  .theme-switch {
    position: fixed;
    top: 5%;
    right: 5%;
    cursor: pointer;
  }
  .login-card {
    width: 480px;
    max-width: 90%;
    border-radius: 20px;
    box-shadow: 0 0 10px #dcdfe6;
    background-color: var(--el-bg-color);
    overflow: hidden;
    .title {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 150px;
      img {
        height: 100%;
      }
    }
    .content {
      padding: 20px 50px 50px 50px;
      :deep(.el-input-group__append) {
        padding: 0;
        overflow: hidden;
        .el-image {
          width: 100px;
          height: 40px;
          border-left: 0px;
          user-select: none;
          cursor: pointer;
          text-align: center;
        }
      }
      .el-button {
        width: 100%;
        margin-top: 10px;
      }
    }
  }
}
</style>
