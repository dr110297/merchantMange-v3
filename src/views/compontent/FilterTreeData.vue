<script setup>
import { onUnmounted, ref, watch } from "vue"

// 定义props
const props = defineProps({
  treeData: {
    type: Array,
    default: () => []
  },
  defaultCheckKeys: {
    type: Array,
    default: () => []
  },
  defaultProps: {
    type: Object,
    default: () => ({
      defaultExpandAll: true,
      label: "label",
      value: "id"
    })
  }
})

// 定义emits
const emit = defineEmits(["nodesChange"])

// 响应式数据
const filterText = ref("")
const isChecked = ref(false)
const timer = ref(null)
const tree = ref(null)

// 递归遍历找到当前节点以及所有父节点的id
function treeFindPath(treeData, func, path = []) {
  if (!treeData) return []
  for (const data of treeData) {
    path.push(data.id)
    if (func(data)) return path
    if (data.children) {
      const findChildren = treeFindPath(data.children, func, path)
      if (findChildren.length) return findChildren
    }
    path.pop()
  }
  return []
}

// 处理节点选中事件
function handleCheck(a, b) {
  const setChecked = (arr) => {
    for (const item of arr) {
      tree.value.setChecked(item.id, isChecked.value, false)
      if (item.children && item.children.length) {
        setChecked(item.children)
      }
    }
  }

  const arr = treeFindPath(props.treeData, data => data.id === a.id)
  for (let i = 0; i < arr.length - 1; i++) {
    tree.value.setChecked(arr[i], true, false)
  }

  if (a.children && a.children.length) {
    setChecked(a.children)
  }

  emit("nodesChange", tree.value.getCheckedKeys())
}

// 过滤树节点
function filterTree() {
  clearTimeout(timer.value)
  timer.value = setTimeout(() => {
    tree.value.filter(filterText.value)
  }, 500)
}

// 过滤节点方法
function filterNode(value, data) {
  if (!value) return true
  return data[props.defaultProps.label].includes(value)
}

// 处理节点选中状态变化
function handleCheckChange(a, b, c) {
  isChecked.value = b
}

// 组件卸载时清除定时器
onUnmounted(() => {
  if (timer.value) {
    clearTimeout(timer.value)
  }
})
</script>

<template>
  <article>
    <el-input v-model="filterText" placeholder="输入关键字进行过滤" style="margin-bottom: 10px" @input="filterTree" />
    <el-tree
      ref="tree"
      class="filter-tree"
      show-checkbox
      :data="props.treeData"
      :props="defaultProps"
      :default-checked-keys="props.defaultCheckKeys"
      :default-expand-all="props.defaultProps.defaultExpandAll"
      check-strictly
      :node-key="props.defaultProps.value"
      :filter-node-method="filterNode"
      @check-change="handleCheckChange"
      @check="handleCheck"
    />
  </article>
</template>

<style scoped>
.filter-tree {
  height: 500px;
  overflow: auto;
}
</style>
