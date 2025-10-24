<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import { Edit, Plus, Refresh } from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import { userApi } from "@/common/apis/userList"

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const formRef = ref<FormInstance>()
const multipleSelection = ref<any[]>([]) // 多选选中的行数据
// 日志弹窗显示状态
const showLogDialog = ref(false)
// 分配/取消角色
const dialogRoleForm = reactive({
  RoleVisible: false,
  allRole: [],
  defaultCheckKeys: []
})
const defaultProps = reactive({
  defaultExpandAll: true,
  label: "name",
  value: "id"
})
// 处理节点变化
function checkNodes(nodes: any) {
  console.log("选中的节点:", nodes)
  // 处理节点变化的逻辑
}
// 日志查询表单
const logForm = reactive({
  skipCount: 1,
  maxResultCount: 25,
  relationId: ""
})

// 日志数据
const logData = reactive({
  items: [],
  totalCount: 0
})

// 打开日志对话框并初始化查询
async function handleLogQuery(row: any) {
  showLogDialog.value = true
  try {
    // 设置关联ID和分页参数
    Object.assign(logForm, {
      relationId: row.id,
      skipCount: 1,
      maxResultCount: 25
    })

    // 获取日志数据
    const response: any = await userApi.getLogListPaged(logForm)
    logData.items = response.items || []
    logData.totalCount = response.totalCount || 0
  } catch (error) {
    console.error("获取操作日志失败:", error)
    ElMessage.error("获取操作日志失败")
  }
}

// 处理日志查询事件（分页时触发）
async function handleLogQueryEvent(form: any) {
  try {
    // 保持relationId不变，只更新分页参数
    const queryParams = {
      ...form,
      relationId: logForm.relationId
    }

    const response: any = await userApi.getLogListPaged(queryParams)
    logData.items = response.items || []
    logData.totalCount = response.totalCount || 0

    // 更新表单数据
    Object.assign(logForm, form)
  } catch (error) {
    console.error("获取操作日志失败:", error)
    ElMessage.error("获取操作日志失败")
  }
}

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
  name: "",
  baseStatusEnumBool: true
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
function getStatusType(status: number) {
  return status === 1 ? "success" : "danger"
}

// 状态文本映射
function getStatusText(status: number) {
  return status === 1 ? "启用" : "禁用"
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
    name: "",
    baseStatusEnumBool: true
  })
}

// 重置密码
async function resetClcikPassword(row: any) {
  console.log(row)
  ElMessageBox.confirm(`是否确定重置该账号密码？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    userApi.resetPassword(row.id)
    ElMessage.success("账号密码重置成功")
  })
}

// 打开编辑对话框
async function handleEdit(row: any) {
  dialogType.value = "edit"
  dialogVisible.value = true
  try {
    const res: any = await userApi.getInfo(row.id)
    console.log(res, res[0].baseStatusEnumBool)
    Object.assign(formData, {
      id: res[0].id,
      userName: res[0].userName,
      name: res[0].name,
      baseStatusEnumBool: res[0].baseStatusEnumBool
    })
  } catch (error) {
    console.error("获取用户信息失败:", error)
    ElMessage.error("获取用户信息失败")
  }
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

// 提交分配角色表单
async function handleRoleSubmit() {
  console.log("提交分配角色表单")
  const obj: any = { roleIds: dialogRoleForm.defaultCheckKeys, userIds: multipleSelection, isCheckboxSelect: true }
  userApi.setRole(obj)
  dialogRoleForm.defaultCheckKeys = []
  dialogRoleForm.RoleVisible = false

  fetchUserList()
  ElMessage.success("分配成功！")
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
      // 编辑账号
      await userApi.modifyUser({
        id: formData.id,
        userName: formData.userName,
        name: formData.name,
        baseStatusEnumBool: formData.baseStatusEnumBool
      })
      ElMessage.success("编辑账号成功")
    }

    handleDialogClose()
    fetchUserList() // 刷新列表
  } catch {
    ElMessage.error(`${getDialogTitle()}失败`)
  } finally {
    dialogLoading.value = false
  }
}

// 表格多选处理
function handleSelectionChange(val: any[]) {
  multipleSelection.value = val
}
// 批量设置角色
async function assignRoles() {
  console.log("assignRoles")
  const response: any = await userApi.getAllRoles("?isExternalSystem=true")
  //   const RolesUser: any = await userApi.getRolesByUser("?isExternalSystem=true")
  //   dialogRoleForm.defaultCheckKeys = RolesUser

  dialogRoleForm.allRole = response
  dialogRoleForm.RoleVisible = true
}
// 批量取消角色
async function cancelRoles() {
  console.log("asscancelRolesignRoles")
}
// 批量启用
async function handleBatchEnable() {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning("请先选择要启用的用户")
    return
  }

  try {
    ElMessageBox.confirm(`确定要启用选中的 ${multipleSelection.value.length} 个用户吗？`, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }).then(() => {
      const userIds = multipleSelection.value.map(item => item.id)
      userApi.changeStatus({
        userIds,
        status: 1 // 1表示启用
      })

      ElMessage.success("批量启用成功")
      multipleSelection.value = [] // 清空选择
      fetchUserList() // 刷新列表
    })
  } catch (error) {
    if (error !== "cancel") {
      console.error("批量启用失败:", error)
      ElMessage.error("批量启用失败")
    }
  }
}

// 批量禁用
async function handleBatchDisable() {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning("请先选择要禁用的用户")
    return
  }

  try {
    ElMessageBox.confirm(`确定要禁用选中的 ${multipleSelection.value.length} 个用户吗？`, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }).then(() => {
      const userIds = multipleSelection.value.map(item => item.id)
      userApi.changeStatus({
        userIds,
        status: 0 // 0表示禁用
      })

      ElMessage.success("批量禁用成功")
      multipleSelection.value = [] // 清空选择
      fetchUserList() // 刷新列表
    })
  } catch (error) {
    if (error !== "cancel") {
      console.error("批量禁用失败:", error)
      ElMessage.error("批量禁用失败")
    }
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
          <div class="header-actions">
            <el-button
              type="success"
              :disabled="multipleSelection.length === 0"
              @click="assignRoles"
            >
              分配角色
            </el-button>
            <el-button
              type="warning"
              :disabled="multipleSelection.length === 0"
              @click="cancelRoles"
            >
              取消角色
            </el-button>
            <el-button
              type="success"
              :disabled="multipleSelection.length === 0"
              @click="handleBatchEnable"
            >
              批量启用
            </el-button>
            <el-button
              type="warning"
              :disabled="multipleSelection.length === 0"
              @click="handleBatchDisable"
            >
              批量禁用
            </el-button>
            <el-button type="primary" @click="handleCreate">
              <el-icon><Plus /></el-icon>
              创建账号
            </el-button>
          </div>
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
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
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
        <el-table-column label="重置密码" width="150" fixed="right">
          <template #default="scope">
            <el-button
              style="color:red"
              size="small"
              type="primary"
              :icon="Refresh"
              link
              @click="resetClcikPassword(scope.row)"
            >
              重置密码
            </el-button>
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
        <el-table-column label="查看日志" width="150" fixed="right">
          <template #default="scope">
            <el-button
              size="small"
              type="primary"
              link
              @click="handleLogQuery (scope.row)"
            >
              查看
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
    <!-- 日志组件 -->
    <LookLog
      v-model:visible="showLogDialog"
      :form="logForm"
      :data="logData"
      @query="handleLogQueryEvent"
    />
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
        <el-form-item
          label="状态"
          prop="baseStatusEnumBool"
          v-if="dialogType === 'edit'"
        >
          <el-switch
            v-model="formData.baseStatusEnumBool"
            :active-value="true" :inactive-value="false"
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
    <!-- 分配复制角色 -->
    <el-dialog
      v-model="dialogRoleForm.RoleVisible"
      :title="getDialogTitle()"
      width="500px"
      :before-close="() => dialogRoleForm.RoleVisible = false"
    >
      <FilterTreeData
        v-if="dialogRoleForm.RoleVisible"
        :default-check-keys="dialogRoleForm.defaultCheckKeys"
        :default-props="defaultProps"
        :tree-data="dialogRoleForm.allRole"
        @nodes-change="checkNodes"
      />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogRoleForm.RoleVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="dialogLoading"
            @click="handleRoleSubmit"
          >
            确 定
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

.header-actions {
  display: flex;
  gap: 10px;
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
