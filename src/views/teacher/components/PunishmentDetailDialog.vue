<template>
  <el-dialog
    v-model="dialogVisible"
    title="处分详情"
    width="700px"
    :before-close="handleClose"
  >
    <div v-if="punishmentData" class="punishment-detail">
      <!-- 基本信息卡片 -->
      <el-card class="info-card">
        <div class="info-header">
          <div class="punishment-title">
            <h3>{{ punishmentData.title }}</h3>
            <el-tag :type="getPunishmentTypeTag(punishmentData.type)" size="large">
              {{ getPunishmentTypeText(punishmentData.type) }}
            </el-tag>
          </div>
          <div class="punishment-status">
            <el-tag :type="getPunishmentStatusTag(punishmentData.status)" size="large">
              {{ getPunishmentStatusText(punishmentData.status) }}
            </el-tag>
            <el-tag v-if="punishmentData.isRevoked" type="info" size="large" style="margin-left: 8px">
              已撤销
            </el-tag>
          </div>
        </div>
        
        <div class="info-content">
          <!-- 学生信息 -->
          <div class="info-row">
            <span class="label">学生姓名：</span>
            <span class="value">{{ punishmentData.studentName }}</span>
            <span class="label" style="margin-left: 20px">学号：</span>
            <span class="value">{{ punishmentData.studentId }}</span>
          </div>
          
          <!-- 登记信息 -->
          <div class="info-row">
            <span class="label">登记时间：</span>
            <span class="value">{{ formatDateTime(punishmentData.createTime) }}</span>
            <span class="label" style="margin-left: 20px">登记人：</span>
            <span class="value">{{ punishmentData.creatorName || '未知' }}</span>
          </div>
          
          <!-- 审批信息 -->
          <div class="info-row" v-if="punishmentData.status !== 'pending'">
            <span class="label">审批时间：</span>
            <span class="value">{{ formatDateTime(punishmentData.approveTime) }}</span>
            <span class="label" style="margin-left: 20px">审批人：</span>
            <span class="value">{{ punishmentData.approverName }}</span>
          </div>
          
          <!-- 处分期限 -->
          <div class="info-row" v-if="punishmentData.type === 'probation' && punishmentData.probationStartDate">
            <span class="label">处分期限：</span>
            <span class="value">
              {{ formatDate(punishmentData.probationStartDate) }} 至 {{ formatDate(punishmentData.probationEndDate) }}
              <span v-if="punishmentData.daysRemaining !== undefined" class="days-remaining">
                （剩余 {{ punishmentData.daysRemaining }} 天）
              </span>
            </span>
          </div>
          
          <!-- 德育分扣分 -->
          <div class="info-row">
            <span class="label">德育分：</span>
            <span class="value points-negative">-{{ punishmentData.points }} 分</span>
          </div>
          
          <!-- 处分依据 -->
          <div class="info-row" v-if="punishmentData.basis && punishmentData.basis.length > 0">
            <span class="label">处分依据：</span>
            <span class="value">
              <el-tag
                v-for="item in punishmentData.basis"
                :key="item"
                size="small"
                style="margin-right: 8px"
              >
                {{ getBasisText(item) }}
              </el-tag>
            </span>
          </div>
        </div>
      </el-card>

      <!-- 违纪事实 -->
      <el-card class="description-card">
        <template #header>
          <span class="card-title">违纪事实</span>
        </template>
        <div class="description-content">
          <p>{{ punishmentData.description || '暂无详细描述' }}</p>
        </div>
      </el-card>

      <!-- 教育措施 -->
      <el-card class="measures-card" v-if="punishmentData.educationMeasures">
        <template #header>
          <span class="card-title">教育措施</span>
        </template>
        <div class="measures-content">
          <p>{{ punishmentData.educationMeasures }}</p>
        </div>
      </el-card>

      <!-- 证明材料 -->
      <el-card class="attachments-card" v-if="punishmentData.attachments && punishmentData.attachments.length > 0">
        <template #header>
          <span class="card-title">证明材料</span>
        </template>
        <div class="attachments-list">
          <div v-for="(file, index) in punishmentData.attachments" :key="index" class="attachment-item">
            <div class="attachment-info">
              <el-icon class="file-icon">
                <component :is="getFileIcon(file.type)" />
              </el-icon>
              <div class="file-details">
                <div class="file-name">{{ file.name }}</div>
                <div class="file-info">
                  <span class="file-size">{{ formatFileSize(file.size) }}</span>
                  <span class="file-uploader" v-if="file.uploader">上传人：{{ file.uploader }}</span>
                </div>
              </div>
            </div>
            <div class="attachment-actions">
              <el-button type="primary" text size="small" @click="handlePreview(file)">
                预览
              </el-button>
              <el-button type="warning" text size="small" @click="handleDownload(file)">
                下载
              </el-button>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 家长确认信息 -->
      <el-card class="parent-confirm-card" v-if="punishmentData.parentConfirmInfo">
        <template #header>
          <span class="card-title">家长确认情况</span>
        </template>
        <div class="parent-confirm-content">
          <div class="confirm-info">
            <div class="confirm-row">
              <span class="label">确认状态：</span>
              <el-tag :type="punishmentData.parentConfirmInfo.status === 'confirmed' ? 'success' : 'warning'" size="small">
                {{ getConfirmStatusText(punishmentData.parentConfirmInfo.status) }}
              </el-tag>
            </div>
            <div class="confirm-row" v-if="punishmentData.parentConfirmInfo.confirmedAt">
              <span class="label">确认时间：</span>
              <span class="value">{{ formatDateTime(punishmentData.parentConfirmInfo.confirmedAt) }}</span>
            </div>
            <div class="confirm-row" v-if="punishmentData.parentConfirmInfo.confirmedBy">
              <span class="label">确认人：</span>
              <span class="value">{{ punishmentData.parentConfirmInfo.confirmedBy }}</span>
            </div>
            <div class="confirm-row" v-if="punishmentData.parentConfirmInfo.feedback">
              <span class="label">家长反馈：</span>
              <span class="value">{{ punishmentData.parentConfirmInfo.feedback }}</span>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 撤销信息 -->
      <el-card class="revoke-card" v-if="punishmentData.revokeInfo">
        <template #header>
          <span class="card-title">撤销信息</span>
        </template>
        <div class="revoke-content">
          <div class="revoke-info">
            <div class="revoke-row">
              <span class="label">撤销理由：</span>
              <span class="value">{{ punishmentData.revokeInfo.reason }}</span>
            </div>
            <div class="revoke-row">
              <span class="label">撤销时间：</span>
              <span class="value">{{ formatDateTime(punishmentData.revokeInfo.revokedAt) }}</span>
            </div>
            <div class="revoke-row">
              <span class="label">撤销人：</span>
              <span class="value">{{ punishmentData.revokeInfo.revokedBy }}</span>
            </div>
            <div class="revoke-row" v-if="punishmentData.revokeInfo.improvement">
              <span class="label">改进情况：</span>
              <span class="value">{{ punishmentData.revokeInfo.improvement }}</span>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 操作日志 -->
      <el-card class="logs-card" v-if="punishmentData.logs && punishmentData.logs.length > 0">
        <template #header>
          <span class="card-title">操作日志</span>
        </template>
        <div class="timeline-container">
          <el-timeline>
            <el-timeline-item
              v-for="log in punishmentData.logs"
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
      <el-empty description="暂无处分信息" />
    </div>

    <template #footer>
      <span class="dialog-footer">
        <div class="footer-left">
          <el-button v-if="punishmentData?.canRevoke && !punishmentData?.isRevoked" type="success" @click="handleRevoke">
            申请撤销
          </el-button>
        </div>
        <div class="footer-right">
          <el-button @click="handleClose">关闭</el-button>
          <el-button type="primary" @click="handlePrint">
            <el-icon><Printer /></el-icon>
            打印处分决定书
          </el-button>
        </div>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Picture, VideoCamera, Printer } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  punishmentData: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'revoke'])

// 对话框可见性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 处分类型处理
const getPunishmentTypeTag = (type) => {
  switch(type) {
    case 'warning': return 'warning'
    case 'serious_warning': return 'warning'
    case 'demerit': return 'danger'
    case 'major_demerit': return 'danger'
    case 'probation': return 'info'
    default: return 'info'
  }
}

const getPunishmentTypeText = (type) => {
  switch(type) {
    case 'warning': return '警告'
    case 'serious_warning': return '严重警告'
    case 'demerit': return '记过'
    case 'major_demerit': return '记大过'
    case 'probation': return '留校察看'
    default: return '未知'
  }
}

// 处分状态处理
const getPunishmentStatusTag = (status) => {
  switch(status) {
    case 'approved': return 'success'
    case 'pending': return 'warning'
    case 'revoked': return 'info'
    default: return 'info'
  }
}

const getPunishmentStatusText = (status) => {
  switch(status) {
    case 'approved': return '已通过'
    case 'pending': return '待审批'
    case 'revoked': return '已撤销'
    default: return '未知'
  }
}

// 处分依据
const getBasisText = (basis) => {
  switch(basis) {
    case 'school_rules': return '校规校纪'
    case 'class_convention': return '班级公约'
    case 'other': return '其他依据'
    default: return basis
  }
}

// 家长确认状态
const getConfirmStatusText = (status) => {
  switch(status) {
    case 'pending': return '待确认'
    case 'confirmed': return '已确认'
    case 'rejected': return '拒绝确认'
    default: return status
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
    case 'revoke': return 'info'
    default: return ''
  }
}

const getActionText = (action) => {
  switch(action) {
    case 'create': return '登记处分'
    case 'approve': return '审批通过'
    case 'reject': return '审批拒绝'
    case 'update': return '更新处分'
    case 'delete': return '删除处分'
    case 'revoke': return '申请撤销'
    case 'confirm': return '家长确认'
    default: return action
  }
}

// 文件图标
const getFileIcon = (fileType) => {
  if (!fileType) return Document
  
  if (fileType.includes('image')) return Picture
  if (fileType.includes('video')) return VideoCamera
  return Document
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
    minute: '2-digit'
  })
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN')
}

const formatFileSize = (bytes) => {
  if (!bytes) return '未知大小'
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

const handleDownload = (file) => {
  if (file.url) {
    const link = document.createElement('a')
    link.href = file.url
    link.download = file.name || 'download'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } else {
    ElMessage.info('文件下载地址未配置')
  }
}

const handleRevoke = async () => {
  if (!props.punishmentData?.canRevoke) return
  
  try {
    const { value } = await ElMessageBox.prompt(
      '请输入撤销处分的理由',
      '申请撤销处分',
      {
        confirmButtonText: '提交申请',
        cancelButtonText: '取消',
        inputPattern: /\S+/,
        inputErrorMessage: '撤销理由不能为空',
        inputType: 'textarea',
        inputPlaceholder: '请输入详细的撤销理由...'
      }
    )
    
    ElMessage.success('撤销申请已提交')
    emit('revoke', {
      punishmentId: props.punishmentData.id,
      reason: value
    })
    
    dialogVisible.value = false
  } catch (error) {
    // 用户取消
  }
}

const handlePrint = () => {
  ElMessage.info('打印功能开发中...')
}
</script>

<style scoped>
.punishment-detail {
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

.punishment-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.punishment-title h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.punishment-status {
  display: flex;
  gap: 8px;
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

.points-negative {
  color: #F56C6C;
  font-weight: bold;
  font-size: 16px;
}

.days-remaining {
  color: #E6A23C;
  font-size: 12px;
  margin-left: 8px;
}

.description-card,
.measures-card,
.attachments-card,
.parent-confirm-card,
.revoke-card,
.logs-card {
  margin-bottom: 16px;
}

.card-title {
  font-weight: bold;
}

.description-content,
.measures-content {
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
  flex: 1;
}

.file-icon {
  font-size: 24px;
  color: #409EFF;
}

.file-details {
  flex: 1;
}

.file-name {
  font-weight: 500;
  margin-bottom: 4px;
  word-break: break-all;
}

.file-info {
  display: flex;
  gap: 12px;
  color: #909399;
  font-size: 12px;
}

.attachment-actions {
  display: flex;
  gap: 8px;
}

.parent-confirm-content,
.revoke-content {
  padding: 8px 0;
}

.confirm-info,
.revoke-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.confirm-row,
.revoke-row {
  display: flex;
  align-items: center;
  min-height: 32px;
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

.footer-left,
.footer-right {
  display: flex;
  gap: 8px;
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
  
  .attachment-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .attachment-actions {
    align-self: flex-end;
  }
  
  .dialog-footer {
    flex-direction: column;
    gap: 12px;
  }
  
  .footer-left,
  .footer-right {
    width: 100%;
    justify-content: center;
  }
}
</style>