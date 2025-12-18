<template>
  <div class="quick-attendance-dialog">
    <el-alert
      title="快速点名功能"
      type="info"
      description="此功能需要与硬件设备（如考勤机）或手机App集成"
      :closable="false"
      style="margin-bottom: 20px"
    />
    <el-button type="primary" @click="handleSimulate">模拟点名</el-button>
    <el-button @click="handleClose">关闭</el-button>
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'

const emit = defineEmits(['close', 'success'])

const handleSimulate = () => {
  // 模拟点名数据
  const mockData = {
    presentCount: 42,
    absentCount: 2,
    lateCount: 1
  }
  ElMessage.success('点名模拟完成！')
  emit('success', mockData)
  handleClose()
}

const handleClose = () => {
  emit('close')
}
</script>

<style scoped>
.quick-attendance-dialog {
  padding: 20px;
}
</style>