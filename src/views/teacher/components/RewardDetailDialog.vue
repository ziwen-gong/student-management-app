<template>
  <el-dialog
    v-model="dialogVisible"
    title="奖励详情"
    width="700px"
    :before-close="handleClose"
  >
    <div v-if="rewardData" class="reward-detail">
      <!-- 基本信息卡片 -->
      <el-card class="info-card">
        <div class="info-header">
          <div class="reward-title">
            <h3>{{ rewardData.title }}</h3>
            <el-tag :type="getRewardTypeTag(rewardData.type)" size="large">
              {{ getRewardTypeText(rewardData.type) }}
            </el-tag>
          </div>
          <div class="reward-status">
            <el-tag :type="getRewardStatusTag(rewardData.status)" size="large">
              {{ getRewardStatusText(rewardData.status) }}
            </el-tag>
          </div>
        </div>
        
        <div class="info-content">
          <!-- 学生信息 -->
          <div class="info-row">
            <span class="label">学生姓名：</span>
            <span class="value">{{ rewardData.studentName }}</span>
            <span class="label" style="margin-left: 20px">学号：</span>
            <span class="value">{{ rewardData.studentId }}</span>
          </div>
          
          <!-- 登记信息 -->
          <div class="info-row">
            <span class="label">登记时间：</span>
            <span class="value">{{ formatDateTime(rewardData.createTime) }}</span>
            <span class="label" style="margin-left: 20px">登记人：</span>
            <span class="value">{{ rewardData.creatorName || '未知' }}</span>
          </div>
          
          <!-- 审批信息 -->
          <div class="info-row" v-if="rewardData.status !== 'pending'">
            <span class="label">审批时间：</span>
            <span class="value">{{ formatDateTime(rewardData.approveTime) }}</span>
            <span class="label" style="margin-left: 20px">审批人：</span>
            <span class="value">{{ rewardData.approverName }}</span>
          </div>
          
          <!-- 德育分 -->
          <div class="info-row">
            <span class="label">德育分：</span>
            <span class="value points-positive">+{{ rewardData.points }} 分</span>
          </div>
        </div>
      </el-card>

      <!-- 详细描述 -->
      <el-card class="description-card">
        <template #header>
          <span class="card-title">详细描述</span>
        </template>
        <div class="description-content">
          <p>{{ rewardData.description || '暂无详细描述' }}</p>
        </div>
      </el-card>

      <!-- 附件信息 -->
      <el-card class="attachments-card" v-if="rewardData.attachments && rewardData.attachments.length > 0">
        <template #header>
          <span class="card-title">相关附件</span>
        </template>
        <div class="attachments-list">
          <div v-for="(file, index) in rewardData.attachments" :key="index" class="attachment-item">
            <div class="attachment-info">
              <el-icon class="file-icon"><Document /></el-icon>
              <div class="file-details">
                <div class="file-name">{{ file.name }}</div>
                <div class="file-size">{{ formatFileSize(file.size) }}</div>
              </div>
            </div>
            <el-button type="primary" text size="small" @click="handlePreview(file)">
              预览
            </el-button>
          </div>
        </div>
      </el-card>

      <!-- 备注信息 -->
      <el-card class="notes-card" v-if="rewardData.notes">
        <template #header>
          <span class="card-title">备注信息</span>
        </template>
        <div class="notes-content">
          <p>{{ rewardData.notes }}</p>
        </div>
      </el-card>

      <!-- 操作日志 -->
      <el-card class="logs-card" v-if="rewardData.logs && rewardData.logs.length > 0">
        <template #header>
          <span class="card-title">操作日志</span>
        </template>
        <div class="timeline-container">
          <el-timeline>
            <el-timeline-item
              v-for="log in rewardData.logs"
              :key="log.id"
              :timestamp="formatDateTime(log.time)"
              :type="getLogType(log.action)"
              placement="top"
            >
              <el-card shadow="hover">
                <div class="log-content">
                  <div class="log-action">
                    <strong>{{ getActionText(log.action) }}</strong>
                  </div>
                  <div class="log-details">
                    <span class="log-operator">操作人：{{ log.operatorName }}</span>
                    <span class="log-remark" v-if="log.remark">备注：{{ log.remark }}</span>
                  </div>
                </div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </div>
      </el-card>
    </div>

    <div v-else class="empty-state">
      <el-empty description="暂无奖励信息" />
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handlePrint" v-if="rewardData?.status === 'approved'">
          <el-icon><Printer /></el-icon>
          打印证书
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Document, Printer } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  rewardData: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

// 对话框可见性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 奖励类型处理
const getRewardTypeTag = (type) => {
  switch(type) {
    case 'study_progress': return 'success'
    case 'excellent_cadre': return 'primary'
    case 'competition_award': return 'warning'
    case 'moral_excellence': return 'info'
    case 'other': return 'default'
    default: return 'info'
  }
}

const getRewardTypeText = (type) => {
  switch(type) {
    case 'study_progress': return '学习进步'
    case 'excellent_cadre': return '优秀干部'
    case 'competition_award': return '竞赛获奖'
    case 'moral_excellence': return '品德优秀'
    case 'other': return '其他奖励'
    default: return '未知'
  }
}

// 奖励状态处理
const getRewardStatusTag = (status) => {
  switch(status) {
    case 'approved': return 'success'
    case 'pending': return 'warning'
    case 'rejected': return 'danger'
    default: return 'info'
  }
}

const getRewardStatusText = (status) => {
  switch(status) {
    case 'approved': return '已通过'
    case 'pending': return '待审批'
    case 'rejected': return '已拒绝'
    default: return '未知'
  }
}

// 操作日志类型
const getLogType = (action) => {
  switch(action) {
    case 'create': return 'primary'
    case 'approve': return 'success'
    case 'reject': return 'danger'
    case 'update': return 'warning'
    case 'delete': return 'info'
    default: return ''
  }
}

const getActionText = (action) => {
  switch(action) {
    case 'create': return '创建奖励'
    case 'approve': return '审批通过'
    case 'reject': return '审批拒绝'
    case 'update': return '更新奖励'
    case 'delete': return '删除奖励'
    default: return action
  }
}

// 格式化工具函数
const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
  const date = new Date(dateTime)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 事件处理
const handleClose = () => {
  dialogVisible.value = false
}

const handlePreview = (file) => {
  if (file.url) {
    window.open(file.url, '_blank')
  } else {
    ElMessage.info('文件预览地址未配置')
  }
}

const handlePrint = () => {
  ElMessage.info('打印功能开发中...')
  // 这里可以实现打印奖励证书的功能
}
</script>

<style scoped>
.reward-detail {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 10px;
}

.info-card {
  margin-bottom: 16px;
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.reward-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.reward-title h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.info-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-row {
  display: flex;
  align-items: center;
  font-size: 14px;
  line-height: 1.5;
}

.label {
  color: #606266;
  min-width: 80px;
}

.value {
  color: #303133;
  font-weight: 500;
}

.points-positive {
  color: #67C23A;
  font-weight: bold;
  font-size: 16px;
}

.description-card,
.attachments-card,
.notes-card,
.logs-card {
  margin-bottom: 16px;
}

.card-title {
  font-weight: bold;
}

.description-content {
  line-height: 1.6;
  color: #606266;
}

.attachments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attachment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.3s;
}

.attachment-item:hover {
  border-color: #409EFF;
  background-color: #f0f9ff;
}

.attachment-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-icon {
  font-size: 24px;
  color: #409EFF;
}

.file-details {
  display: flex;
  flex-direction: column;
}

.file-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.file-size {
  color: #909399;
  font-size: 12px;
}

.notes-content {
  line-height: 1.6;
  color: #606266;
  padding: 8px 0;
}

.timeline-container {
  max-height: 200px;
  overflow-y: auto;
}

.log-content {
  padding: 4px 0;
}

.log-action {
  margin-bottom: 8px;
  color: #303133;
}

.log-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #909399;
}

.log-operator {
  display: inline-block;
  margin-right: 12px;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

@media (max-width: 768px) {
  .info-header {
    flex-direction: column;
    gap: 12px;
  }
  
  .info-row {
    flex-wrap: wrap;
  }
  
  .label {
    min-width: 70px;
  }
}
</style>