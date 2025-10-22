<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import { Edit, Plus } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { userApi } from "@/common/apis/userList"

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const formRef = ref<FormInstance>()

// 对话框类型：create-创建，edit-编辑
const dialogType = ref<"create" | "edit">("create")

// 查询表单
const searchForm = reactive({
  nameSearches: {
    searchType: 0,
    content: ""
  },
  baseStatus: "",
  skipCount: 1,
  maxResultCount: 25
})

// 表单数据
const formData = reactive({
  id: "", // 编辑时使用
  userName: "",
  name: ""
})

// 表单验证规则
const formRules: FormRules = {
  userName: [
    { required: true, message: "请输入英文名", trigger: "blur" },
    { min: 2, max: 50, message: "英文名长度在 2 到 50 个字符", trigger: "blur" }
  ],
  name: [
    { required: true, message: "请输入中文名", trigger: "blur" },
    { min: 2, max: 20, message: "中文名长度在 2 到 20 个字符", trigger: "blur" }
  ]
}

// 表格数据
const tableData = ref<any[]>([])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 25,
  total: 0
})

// 状态类型映射
function getStatusType(status: string) {
  return status === "enabled" ? "success" : "danger"
}

// 状态文本映射
function getStatusText(status: string) {
  return status === "enabled" ? "启用" : "禁用"
}

// 格式化日期
function formatDate(dateString: string) {
  if (!dateString) return ""
  const date = new Date(dateString)
  return date.toLocaleString("zh-CN")
}

// 获取用户列表
async function fetchUserList() {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      skipCount: (pagination.currentPage - 1) * pagination.pageSize,
      maxResultCount: pagination.pageSize
    }

    const response: any = await userApi.getmerchantaccounts(params)
    tableData.value = response?.items || response || []
    pagination.total = response?.totalCount || response?.total || 0
  } catch (error) {
    console.error("获取用户列表失败:", error)
    ElMessage.error("获取用户列表失败")
    tableData.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

// 查询
function handleSearch() {
  pagination.currentPage = 1
  fetchUserList()
}

// 重置
function handleReset() {
  searchForm.nameSearches.searchType = 0
  searchForm.nameSearches.content = ""
  searchForm.baseStatus = ""
  pagination.currentPage = 1
  fetchUserList()
}

// 分页大小改变
function handleSizeChange(val: number) {
  pagination.pageSize = val
  pagination.currentPage = 1
  fetchUserList()
}

// 当前页改变
function handleCurrentChange(val: number) {
  pagination.currentPage = val
  fetchUserList()
}

// 打开创建对话框
function handleCreate() {
  dialogType.value = "create"
  dialogVisible.value = true
  // 重置表单数据
  Object.assign(formData, {
    id: "",
    userName: "",
    name: ""
  })
}

// 打开编辑对话框
function handleEdit(row: any) {
  dialogType.value = "edit"
  dialogVisible.value = true
  // 填充表单数据
  Object.assign(formData, {
    id: row.id,
    userName: row.userName,
    name: row.name
  })
}

// 关闭对话框
function handleDialogClose() {
  dialogVisible.value = false
  formRef.value?.resetFields()
}

// 获取对话框标题
function getDialogTitle() {
  return dialogType.value === "create" ? "创建账号" : "编辑账号"
}

// 提交表单
async function handleSubmit() {
  if (!formRef.value) return

  const valid = await formRef.value.validate()
  if (!valid) return

  dialogLoading.value = true
  try {
    if (dialogType.value === "create") {
      await userApi.createmerchantaccount({
        userName: formData.userName,
        name: formData.name
      })
      ElMessage.success("创建账号成功")
    } else {
      // 编辑账号 - 这里需要根据实际接口调整
      // 假设编辑接口为 userApi.updatemerchantaccount
      await userApi.createmerchantaccount({
        id: formData.id,
        userName: formData.userName,
        name: formData.name
      })
      ElMessage.success("编辑账号成功")
    }

    handleDialogClose()
    fetchUserList() // 刷新列表
  } catch (error) {
    console.error(`${getDialogTitle()}失败:`, error)
    ElMessage.error(`${getDialogTitle()}失败`)
  } finally {
    dialogLoading.value = false
  }
}

// 初始化加载
onMounted(() => {
  fetchUserList()
})
</script>

<template>
  <div class="user-list-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span class="header-title">用户列表</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            创建账号
          </el-button>
        </div>
      </template>

      <!-- 查询条件 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="姓名搜索">
            <el-select v-model="searchForm.nameSearches.searchType" style="width: 120px">
              <el-option label="中文名" :value="0" />
              <el-option label="英文名" :value="1" />
            </el-select>
            <el-input
              v-model="searchForm.nameSearches.content"
              placeholder="请输入搜索内容"
              style="width: 200px; margin-left: 10px"
            />
          </el-form-item>

          <el-form-item label="状态">
            <el-select style="width: 180px;" v-model="searchForm.baseStatus" placeholder="请选择状态" clearable>
              <el-option label="启用" :value="1" />
              <el-option label="禁用" :value="2" />
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              查询
            </el-button>
            <el-button @click="handleReset">
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 用户列表 -->
      <el-table
        :data="tableData"
        v-loading="loading"
        border
        style="width: 100%"
      >
        <el-table-column prop="userName" label="英文名" />
        <el-table-column prop="name" label="中文名" />
        <el-table-column prop="roleName" label="角色" width="150" />
        <el-table-column prop="baseStatus" label="状态" width="150">
          <template #default="scope">
            <el-tag
              :type="getStatusType(scope.row.baseStatus)"
              effect="light"
            >
              {{ getStatusText(scope.row.baseStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creationTime" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.creationTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button
              size="small"
              type="primary"
              :icon="Edit"
              link
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 25, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 创建/编辑账号对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="getDialogTitle()"
      width="500px"
      :before-close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="英文名" prop="userName">
          <el-input
            v-model="formData.userName"
            placeholder="请输入英文名"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="中文名" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入中文名"
            maxlength="20"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button
            type="primary"
            :loading="dialogLoading"
            @click="handleSubmit"
          >
            {{ dialogType === 'create' ? '创建' : '保存' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.user-list-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: 18px;
  font-weight: bold;
}

.search-form {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

:deep(.el-table .cell) {
  text-align: center;
}

:deep(.el-table th > .cell) {
  text-align: center;
}
</style>
