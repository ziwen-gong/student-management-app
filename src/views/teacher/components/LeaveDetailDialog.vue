<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="700px"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <div v-if="leaveData" class="leave-detail-content">
      <!-- 学生信息 -->
      <el-descriptions title="学生信息" :column="2" border>
        <el-descriptions-item label="学生姓名">{{ leaveData.studentName }}</el-descriptions-item>
        <el-descriptions-item label="学号">{{ leaveData.studentId }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ leaveData.className || '高一(1)班' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ leaveData.parentPhone }}</el-descriptions-item>
      </el-descriptions>
      
      <!-- 请假详情 -->
      <div class="detail-section">
        <h4>请假详情</h4>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="请假类型">
            <el-tag :type="getLeaveTypeTag(leaveData.type)" size="small">
              {{ getLeaveTypeText(leaveData.type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="请假时间">
            <div class="date-range">
              <span>{{ leaveData.startDate }}</span>
              <span style="margin: 0 5px">至</span>
              <span>{{ leaveData.endDate }}</span>
              <span class="days-count">(共 {{ leaveData.days }} 天)</span>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="请假原因">
            <div class="reason-text">{{ leaveData.reason }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="申请时间">
            {{ leaveData.applyTime || '2024-01-20 18:30:00' }}
          </el-descriptions-item>
          <el-descriptions-item label="审批状态">
            <el-tag :type="getStatusTag(leaveData.status)" size="small">
              {{ getStatusText(leaveData.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item v-if="leaveData.approver" label="审批人">
            {{ leaveData.approver }}
          </el-descriptions-item>
          <el-descriptions-item v-if="leaveData.approveTime" label="审批时间">
            {{ leaveData.approveTime }}
          </el-descriptions-item>
          <el-descriptions-item v-if="leaveData.rejectReason" label="拒绝原因">
            <div class="reject-reason">{{ leaveData.rejectReason }}</div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
      
      <!-- 附件信息（如果有） -->
      <div v-if="leaveData.attachments && leaveData.attachments.length > 0" class="attachment-section">
        <h4>相关附件</h4>
        <div class="attachments">
          <div v-for="file in leaveData.attachments" :key="file.id" class="attachment-item">
            <el-icon><Document /></el-icon>
            <span class="file-name">{{ file.name }}</span>
            <el-button type="primary" link size="small">下载</el-button>
          </div>
        </div>
      </div>
      
      <!-- 审批操作 -->
      <div v-if="leaveData.status === 'pending'" class="approval-section">
        <h4>审批操作</h4>
        <el-form ref="approveFormRef" :model="approveForm" label-width="80px">
          <el-form-item label="审批意见">
            <el-input
              v-model="approveForm.remark"
              type="textarea"
              placeholder="请输入审批意见"
              :rows="3"
            />
          </el-form-item>
          
          <div class="approval-buttons">
            <el-button
              type="success"
              @click="handleApprove"
              :loading="approving"
            >
              <el-icon><Check /></el-icon>
              批准请假
            </el-button>
            <el-button
              type="danger"
              @click="handleReject"
              :loading="rejecting"
            >
              <el-icon><Close /></el-icon>
              拒绝请假
            </el-button>
          </div>
        </el-form>
      </div>
      
      <!-- 历史记录 -->
      <div v-if="leaveData.history && leaveData.history.length > 0" class="history-section">
        <h4>审批历史</h4>
        <el-timeline>
          <el-timeline-item
            v-for="record in leaveData.history"
            :key="record.id"
            :timestamp="record.time"
            :type="getHistoryType(record.action)"
          >
            <div class="history-item">
              <strong>{{ record.action }}</strong>
              <div v-if="record.operator">{{ record.operator }}</div>
              <div v-if="record.comment" class="comment">{{ record.comment }}</div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
    </div>
    
    <div v-else class="no-data">
      <el-empty description="未找到请假信息" />
    </div>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button v-if="leaveData && leaveData.status === 'pending'" @click="handleContactParent">
          <el-icon><Phone /></el-icon>
          联系家长
        </el-button>
        <el-button @click="handleClose">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Check, Close, Phone } from '@element-plus/icons-vue'

export default {
  name: 'LeaveDetailDialog',
  components: {
    Document,
    Check,
    Close,
    Phone
  },
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    leaveData: {
      type: Object,
      default: null
    }
  },
  emits: ['update:modelValue', 'approve', 'reject'],
  setup(props, { emit }) {
    const visible = ref(false)
    const approving = ref(false)
    const rejecting = ref(false)
    const approveFormRef = ref(null)
    
    // 审批表单
    const approveForm = reactive({
      remark: ''
    })
    
    // 计算对话框标题
    const dialogTitle = computed(() => {
      if (!props.leaveData) return '请假详情'
      return `${props.leaveData.studentName}的请假申请`
    })
    
    // 监听props变化
    watch(() => props.modelValue, (newVal) => {
      visible.value = newVal
    })
    
    watch(visible, (newVal) => {
      if (!newVal) {
        emit('update:modelValue', false)
      }
    })
    
    // 获取请假类型标签
    const getLeaveTypeTag = (type) => {
      switch(type) {
        case 'sick': return 'danger'
        case 'personal': return 'warning'
        case 'other': return 'info'
        default: return 'default'
      }
    }
    
    // 获取请假类型文本
    const getLeaveTypeText = (type) => {
      switch(type) {
        case 'sick': return '病假'
        case 'personal': return '事假'
        case 'other': return '其他'
        default: return '未知'
      }
    }
    
    // 获取状态标签
    const getStatusTag = (status) => {
      switch(status) {
        case 'pending': return 'warning'
        case 'approved': return 'success'
        case 'rejected': return 'danger'
        default: return 'info'
      }
    }
    
    // 获取状态文本
    const getStatusText = (status) => {
      switch(status) {
        case 'pending': return '待审批'
        case 'approved': return '已批准'
        case 'rejected': return '已拒绝'
        default: return '未知'
      }
    }
    
    // 获取历史记录类型
    const getHistoryType = (action) => {
      if (action.includes('批准')) return 'success'
      if (action.includes('拒绝')) return 'danger'
      if (action.includes('申请')) return 'primary'
      return 'info'
    }
    
    // 批准请假
    const handleApprove = async () => {
      if (!props.leaveData) return
      
      try {
        approving.value = true
        
        await ElMessageBox.confirm(
          `确定要批准 ${props.leaveData.studentName} 的请假申请吗？`,
          '批准请假',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'info'
          }
        )
        
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 600))
        
        // 通知父组件
        emit('approve', props.leaveData.id)
        
        ElMessage.success('请假申请已批准')
        
        // 关闭对话框
        visible.value = false
        
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('批准失败')
        }
      } finally {
        approving.value = false
      }
    }
    
    // 拒绝请假
    const handleReject = async () => {
      if (!props.leaveData) return
      
      try {
        rejecting.value = true
        
        const { value: rejectReason } = await ElMessageBox.prompt(
          '请输入拒绝原因',
          '拒绝请假',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            inputPlaceholder: '拒绝原因',
            inputValidator: (value) => {
              if (!value || value.trim().length === 0) {
                return '拒绝原因不能为空'
              }
              return true
            }
          }
        )
        
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 600))
        
        // 通知父组件
        emit('reject', {
          id: props.leaveData.id,
          reason: rejectReason
        })
        
        ElMessage.success('请假申请已拒绝')
        
        // 关闭对话框
        visible.value = false
        
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('拒绝失败')
        }
      } finally {
        rejecting.value = false
      }
    }
    
    // 联系家长
    const handleContactParent = () => {
      if (!props.leaveData) return
      
      const phone = props.leaveData.parentPhone || ''
      if (!phone) {
        ElMessage.warning('未找到家长联系电话')
        return
      }
      
      ElMessageBox.confirm(
        `确定要联系 ${props.leaveData.studentName} 的家长吗？\n联系电话: ${phone}`,
        '联系家长',
        {
          confirmButtonText: '拨打',
          cancelButtonText: '取消',
          type: 'info'
        }
      ).then(() => {
        ElMessage.success(`正在呼叫 ${phone}...`)
        // 这里可以集成电话拨打功能
      })
    }
    
    // 关闭对话框
    const handleClose = () => {
      visible.value = false
    }
    
    // 对话框关闭时清理
    const handleClosed = () => {
      // 重置审批表单
      approveForm.remark = ''
      
      // 重置加载状态
      approving.value = false
      rejecting.value = false
    }
    
    return {
      visible,
      approving,
      rejecting,
      approveFormRef,
      approveForm,
      dialogTitle,
      getLeaveTypeTag,
      getLeaveTypeText,
      getStatusTag,
      getStatusText,
      getHistoryType,
      handleApprove,
      handleReject,
      handleContactParent,
      handleClose,
      handleClosed
    }
  }
}
</script>

<style scoped>
.leave-detail-content {
  padding: 10px 0;
}

.detail-section,
.attachment-section,
.approval-section,
.history-section {
  margin-top: 24px;
}

.detail-section h4,
.attachment-section h4,
.approval-section h4,
.history-section h4 {
  margin-bottom: 12px;
  color: #333;
  font-size: 14px;
}

.date-range {
  display: flex;
  align-items: center;
}

.days-count {
  margin-left: 8px;
  color: #666;
  font-size: 12px;
}

.reason-text,
.reject-reason {
  padding: 8px;
  background-color: #f5f7fa;
  border-radius: 4px;
  color: #606266;
}

.attachments {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.file-name {
  flex: 1;
  color: #606266;
}

.approval-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
}

.history-item {
  padding: 4px 0;
}

.comment {
  margin-top: 4px;
  color: #666;
  font-size: 12px;
}

.no-data {
  padding: 40px 0;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
</style>