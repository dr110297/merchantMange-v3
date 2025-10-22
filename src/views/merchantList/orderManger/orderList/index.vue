<script setup lang="ts">
import { ElMessage } from "element-plus"
import { onMounted, reactive, ref } from "vue"

interface OrderItem {
  id: string
  orderNo: string
  customerName: string
  amount: number
  status: string
  createTime: string
}

const searchForm = reactive({
  orderNo: "",
  status: ""
})

const tableData = ref<OrderItem[]>([])
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

function getStatusType(status: string) {
  const typeMap: { [key: string]: string } = {
    pending: "warning",
    paid: "success",
    completed: "info",
    cancelled: "danger"
  }
  return typeMap[status] || "info"
}

function getStatusText(status: string) {
  const textMap: { [key: string]: string } = {
    pending: "待支付",
    paid: "已支付",
    completed: "已完成",
    cancelled: "已取消"
  }
  return textMap[status] || status
}

function handleSearch() {
  loadData()
}

function handleReset() {
  Object.assign(searchForm, {
    orderNo: "",
    status: ""
  })
  loadData()
}

function handleView(row: OrderItem) {
  ElMessage.info(`查看订单: ${row.orderNo}`)
}

function handleEdit(row: OrderItem) {
  ElMessage.info(`编辑订单: ${row.orderNo}`)
}

function handleSizeChange(val: number) {
  pagination.pageSize = val
  loadData()
}

function handleCurrentChange(val: number) {
  pagination.currentPage = val
  loadData()
}

function loadData() {
  // 模拟数据加载
  tableData.value = [
    {
      id: "1",
      orderNo: "ORD202401150001",
      customerName: "张三",
      amount: 299.00,
      status: "paid",
      createTime: "2024-01-15 10:30:00"
    },
    {
      id: "2",
      orderNo: "ORD202401150002",
      customerName: "李四",
      amount: 156.00,
      status: "pending",
      createTime: "2024-01-15 11:20:00"
    }
  ]
  pagination.total = 2
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="order-list-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>订单列表</span>
        </div>
      </template>

      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="订单号">
            <el-input v-model="searchForm.orderNo" placeholder="请输入订单号" />
          </el-form-item>
          <el-form-item label="订单状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态">
              <el-option label="全部" value="" />
              <el-option label="待支付" value="pending" />
              <el-option label="已支付" value="paid" />
              <el-option label="已完成" value="completed" />
              <el-option label="已取消" value="cancelled" />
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

      <el-table :data="tableData" style="width: 100%">
        <el-table-column prop="orderNo" label="订单号" width="200" />
        <el-table-column prop="customerName" label="客户姓名" width="120" />
        <el-table-column prop="amount" label="金额" width="120">
          <template #default="scope">
            ¥{{ scope.row.amount }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button size="small" @click="handleView(scope.row)">
              查看
            </el-button>
            <el-button size="small" type="primary" @click="handleEdit(scope.row)">
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.order-list-container {
  padding: 20px;
}

.search-form {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
