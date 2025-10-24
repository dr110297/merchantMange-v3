<script setup lang="ts">
import { Plus } from "@element-plus/icons-vue"
import { defineEmits, defineProps, reactive, ref, watch } from "vue"

const props = defineProps<{
  config: any
  tableData: any[]
  loading: boolean
  pagination: { page: number, size: number, total: number }
}>()

const emit = defineEmits([
  "search",
  "reset",
  "pageChange",
  "sizeChange",
  "saveDialog",
  "deleteRow"
])

// ✅ 分页本地副本
const reactivePagination = reactive({
  page: props.pagination.page,
  size: props.pagination.size,
  total: props.pagination.total
})

// ✅ 监听父组件 pagination 更新
watch(
  () => props.pagination,
  (val) => {
    reactivePagination.page = val.page
    reactivePagination.size = val.size
    reactivePagination.total = val.total
  },
  { deep: true }
)

// ✅ 搜索表单
const searchForm = reactive<Record<string, any>>({})
props.config.searchFields?.forEach(f => (searchForm[f.prop] = ""))

// ✅ 弹窗
const dialog = reactive({
  visible: false,
  title: "",
  type: "create" as "create" | "edit",
  form: {} as Record<string, any>,
  loading: false
})
const dialogFormRef = ref<any>()

// ✅ 表单验证规则
const dialogRules = reactive<Record<string, any>>({})

// 搜索事件
function handleSearch() {
  reactivePagination.page = 1
  emit("search", searchForm)
}
function handleReset() {
  Object.keys(searchForm).forEach(k => (searchForm[k] = ""))
  reactivePagination.page = 1
  emit("reset")
}

// 分页事件
function handlePageChange(page: number) {
  reactivePagination.page = page
  emit("pageChange", page)
}
function handleSizeChange(size: number) {
  reactivePagination.size = size
  emit("sizeChange", size)
}

// 打开弹窗
function openDialog(type: "create" | "edit", row?: any) {
  dialog.type = type
  dialog.visible = true
  dialog.title = type === "create" ? "创建" : "编辑"
  dialog.form = row ? { ...row } : {}
}

// 弹窗保存
async function handleDialogSave() {
  if (!dialogFormRef.value) return
  try {
    await dialogFormRef.value.validate()
    dialog.loading = true
    await emit("saveDialog", dialog.form)
    dialog.visible = false
  } finally {
    dialog.loading = false
  }
}
</script>

<template>
  <div class="smart-page">
    <!-- 搜索表单 -->
    <el-form :inline="true" :model="searchForm" class="search-form">
      <template v-for="(field, idx) in config.searchFields" :key="idx">
        <el-form-item :label="field.label">
          <component
            v-if="field.component"
            :is="field.component"
            v-model="searchForm[field.prop]"
            v-bind="field.props"
          >
            <el-option
              v-for="opt in field.options || []"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </component>
        </el-form-item>
      </template>

      <slot name="search-extra" />

      <el-form-item>
        <el-button type="primary" @click="handleSearch" :loading="loading">
          查询
        </el-button>
        <el-button @click="handleReset" :disabled="loading">
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <!-- 操作栏 -->
    <div class="toolbar">
      <slot name="toolbar">
        <el-button type="primary" @click="openDialog('create')">
          <el-icon><Plus /></el-icon> 创建
        </el-button>
      </slot>
    </div>

    <!-- 表格 -->
    <el-table :data="tableData" v-loading="loading" border stripe style="width:100%">
      <template v-for="(col, idx) in config.tableColumns" :key="idx">
        <el-table-column
          v-if="!col.slot"
          :prop="col.prop"
          :label="col.label"
          :width="col.width"
          align="center"
        />
        <el-table-column v-else :label="col.label" :width="col.width" align="center">
          <template #default="scope">
            <slot :name="col.slot" :row="scope.row" :$index="scope.$index" />
          </template>
        </el-table-column>
      </template>

      <!-- 操作列 -->
      <el-table-column label="操作" width="160" align="center">
        <template #default="scope">
          <slot name="actions" :row="scope.row">
            <el-button size="small" type="primary" @click="openDialog('edit', scope.row)">
              编辑
            </el-button>
            <el-button size="small" type="danger" @click="$emit('deleteRow', scope.row)">
              删除
            </el-button>
          </slot>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-box">
      <el-pagination
        :current-page="reactivePagination.page"
        :page-size="reactivePagination.size"
        :total="reactivePagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>

    <!-- 弹窗 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="600px" :close-on-click-modal="false">
      <el-form :model="dialog.form" :rules="dialogRules" ref="dialogFormRef" label-width="100px">
        <template v-for="(field, idx) in config.dialog?.fields || []" :key="idx">
          <el-form-item :label="field.label" :prop="field.prop">
            <component
              v-if="field.component"
              :is="field.component"
              v-model="dialog.form[field.prop]"
              v-bind="field.props"
            >
              <el-option
                v-for="opt in field.options || []"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </component>
          </el-form-item>
        </template>

        <slot name="dialog-extra" :form="dialog.form" />
      </el-form>

      <template #footer>
        <el-button @click="dialog.visible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="dialog.loading" @click="handleDialogSave">
          {{ dialog.type === 'create' ? '创建' : '保存' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.smart-page {
  background: #fff;
  padding: 16px;
  border-radius: 8px;
}
.search-form {
  margin-bottom: 16px;
}
.toolbar {
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
}
.pagination-box {
  margin-top: 16px;
  text-align: right;
}
</style>
