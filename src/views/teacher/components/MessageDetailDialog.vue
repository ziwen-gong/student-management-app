<template>
  <el-dialog
    v-model="visible"
    :title="`消息详情 - ${messageData?.title || ''}`"
    width="700px"
    destroy-on-close
  >
    <div v-if="messageData" class="message-detail">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="消息标题">
          {{ messageData.title }}
        </el-descriptions-item>
        <el-descriptions-item label="消息类型">
          <el-tag :type="getMessageTypeTag(messageData.type)" size="small">
            {{ getMessageTypeText(messageData.type) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发送人">
          {{ messageData.senderName }}
        </el-descriptions-item>
        <el-descriptions-item label="发送时间">
          {{ formatDateTime(messageData.sendTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="接收方" :span="2">
          <div v-if="messageData.receiverType === 'class'">
            全部家长 ({{ messageData.studentCount || 0 }}人)
          </div>
          <div v-else-if="messageData.receiverType === 'student' && messageData.receiverNames">
            {{ messageData.receiverNames.join('、') }}
          </div>
        </el-descriptions-item>
      </el-descriptions>
      
      <el-divider />
      
      <div class="message-content">
        <h4>消息内容</h4>
        <div class="content-box">
          {{ messageData.content }}
        </div>
      </div>
      
      <div v-if="messageData.readCount !== undefined" class="message-stats">
        <el-tag type="info" size="small">
          已读: {{ messageData.readCount }}/{{ messageData.totalReceivers || 1 }}
        </el-tag>
      </div>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">关闭</el-button>
        <el-button type="primary" @click="visible = false">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  messageData: Object
})

const emit = defineEmits(['update:modelValue'])

const visible = ref(false)

watch(() => props.modelValue, (val) => {
  visible.value = val
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 复用你已有的工具函数
const getMessageTypeTag = (type) => {
  switch(type) {
    case 'notice': return 'success'
    case 'reminder': return 'warning'
    case 'homework': return 'primary'
    case 'activity': return 'info'
    case 'other': return 'default'
    default: return 'info'
  }
}

const getMessageTypeText = (type) => {
  switch(type) {
    case 'notice': return '通知'
    case 'reminder': return '提醒'
    case 'homework': return '作业'
    case 'activity': return '活动'
    case 'other': return '其他'
    default: return '未知'
  }
}

const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
  return dateTime.replace('T', ' ').substring(0, 16)
}
</script>

<style scoped>
.message-detail {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 8px;
}

.message-content {
  margin-top: 20px;
}

.message-content h4 {
  margin-bottom: 10px;
  color: #333;
}

.content-box {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
  border-left: 3px solid #409EFF;
  line-height: 1.6;
  white-space: pre-wrap;
}

.message-stats {
  margin-top: 15px;
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>