<script setup lang="ts">
import { ShoppingCart, TrendCharts, User } from "@element-plus/icons-vue"
</script>

<template>
  <div class="homepage-container">
    <el-card class="welcome-card">
      <template #header>
        <div class="card-header">
          <span class="welcome-title">首页</span>
        </div>
      </template>

      <div class="welcome-content">
        <h2>欢迎来到后台管理系统</h2>
        <p>这是一个基于 Vue3 + Vite + Element Plus 的后台管理系统</p>

        <el-row :gutter="20" style="margin-top: 20px;">
          <el-col :span="8">
            <el-card shadow="hover">
              <template #header>
                <div style="text-align: center;">
                  <el-icon size="24">
                    <User />
                  </el-icon>
                </div>
              </template>
              <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: bold; color: #409EFF;">
                  1,234
                </div>
                <div style="color: #909399; margin-top: 8px;">
                  今日访问
                </div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="8">
            <el-card shadow="hover">
              <template #header>
                <div style="text-align: center;">
                  <el-icon size="24">
                    <ShoppingCart />
                  </el-icon>
                </div>
              </template>
              <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: bold; color: #67C23A;">
                  56
                </div>
                <div style="color: #909399; margin-top: 8px;">
                  新增订单
                </div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="8">
            <el-card shadow="hover">
              <template #header>
                <div style="text-align: center;">
                  <el-icon size="24">
                    <TrendCharts />
                  </el-icon>
                </div>
              </template>
              <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: bold; color: #E6A23C;">
                  89%
                </div>
                <div style="color: #909399; margin-top: 8px;">
                  转化率
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.homepage-container {
  padding: 20px;
}

.welcome-card {
  min-height: 400px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-title {
  font-size: 18px;
  font-weight: bold;
}

.welcome-content {
  padding: 20px;
  text-align: center;
}

.welcome-content h2 {
  color: #303133;
  margin-bottom: 10px;
}

.welcome-content p {
  color: #606266;
  font-size: 14px;
}
</style>
