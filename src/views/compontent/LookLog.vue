<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue"

// 定义 Props 接口
interface LogData {
  items: any[]
  totalCount: number
}

interface LogForm {
  skipCount: number
  maxResultCount: number
}

interface LookLogProps {
  visible: boolean
  form: LogForm
  data: LogData
}

// 定义 Emits
interface LookLogEmits {
  (e: "update:visible", value: boolean): void
  (e: "query", form: LogForm): void
}

// Props 和 Emits
const props = withDefaults(defineProps<LookLogProps>(), {
  visible: false,
  form: () => ({
    skipCount: 1,
    maxResultCount: 25
  }),
  data: () => ({
    items: [],
    totalCount: 0
  })
})

const emit = defineEmits<LookLogEmits>()

// 响应式数据
const formData = reactive({
  skipCount: props.form.skipCount,
  maxResultCount: props.form.maxResultCount
})

// 计算属性 - 对话框显示状态
const dialogVisible = computed({
  get: () => props.visible,
  set: (val: boolean) => {
    emit("update:visible", val)
  }
})

// 监听父组件传递的 form 变化
watch(
  () => props.form,
  (newForm) => {
    formData.skipCount = newForm.skipCount
    formData.maxResultCount = newForm.maxResultCount
  },
  { deep: true }
)

// 分页大小改变
function handleSizeChange(val: number) {
  formData.maxResultCount = val
  formData.skipCount = 1 // 重置到第一页
  getPageList()
}

// 当前页改变
function handleCurrentChange(val: number) {
  formData.skipCount = val
  getPageList()
}

// 方法
function handleClose() {
  dialogVisible.value = false
}

function getPageList() {
  emit("query", {
    skipCount: formData.skipCount,
    maxResultCount: formData.maxResultCount
  })
}

// 暴露给父组件的方法和属性
defineExpose({
  // 可以在这里暴露一些方法给父组件调用
  refreshData: () => {
    getPageList()
  },
  // 暴露当前的表单数据
  getFormData: () => {
    return { ...formData }
  }
})
</script>

<template>
  <el-dialog
    title="操作日志"
    width="1000px"
    v-model="dialogVisible"
    :close-on-click-modal="false"
    :before-close="handleClose"
    class="log-dialog"
  >
    <div class="dialog-content">
      <el-table
        :data="props.data.items"
        border
        max-height="450"
        :default-sort="{ prop: 'operateTime', order: 'ascending' }"
        class="log-table"
      >
        <el-table-column label="操作人" prop="operatorName" width="100" align="center" />
        <el-table-column label="操作时间" prop="operateTimeDesc" width="200" align="center">
          <template #default="scope">
            {{ scope.row.operateTimeDesc?.replace(/T/g, ' ') }}
          </template>
        </el-table-column>
        <el-table-column label="操作内容" header-align="center" align="center">
          <template #default="scope">
            <div v-html="scope.row.operatorDetail" />
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container" v-show="props.data.items && props.data.items.length > 0">
        <el-pagination
          v-model:current-page="formData.skipCount"
          v-model:page-size="formData.maxResultCount"
          :page-sizes="[10, 25, 50, 100]"
          :total="props.data.totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>

      <div class="dialog-footer">
        <el-button @click="dialogVisible = false" type="primary">
          关闭
        </el-button>
      </div>
    </div>
  </el-dialog>
</template>

<style scoped>
.dialog-content {
  padding: 10px 20px;
}

.log-table {
  margin-bottom: 24px;
}

.pagination-container {
  margin: 24px 0;
  display: flex;
  justify-content: flex-start;
}

.dialog-footer {
  margin-top: 10px;
  text-align: right;
  padding-top: 16px;
}
</style>

<style>

</style>
