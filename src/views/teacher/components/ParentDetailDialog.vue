<template>
  <el-dialog
    v-model="visible"
    :title="`${parentData?.name} - 家长详情`"
    width="700px"
    destroy-on-close
  >
    <div v-if="parentData" class="parent-detail-container">
      <!-- 基本信息 -->
      <el-card class="info-card" shadow="never">
        <template #header>
          <span class="card-title">基本信息</span>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="学生姓名">
            {{ parentData.studentName }}
          </el-descriptions-item>
          <el-descriptions-item label="学号">
            {{ parentData.studentId }}
          </el-descriptions-item>
          <el-descriptions-item label="家长姓名">
            {{ parentData.name }}
          </el-descriptions-item>
          <el-descriptions-item label="关系">
            {{ getRelationshipText(parentData.relationship) }}
          </el-descriptions-item>
          <el-descriptions-item label="联系电话">
            {{ parentData.phone }}
          </el-descriptions-item>
          <el-descriptions-item label="电子邮箱">
            {{ parentData.email || '未填写' }}
          </el-descriptions-item>
          <el-descriptions-item label="是否主要联系人">
            <el-tag :type="parentData.isPrimary ? 'success' : 'info'" size="small">
              {{ parentData.isPrimary ? '是' : '否' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 沟通记录 -->
      <el-card class="communication-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span class="card-title">沟通记录</span>
            <span class="stats-info">
              共沟通 {{ parentData.communicationCount || 0 }} 次
            </span>
          </div>
        </template>
        
        <div class="communication-list">
          <el-timeline>
            <el-timeline-item
              v-for="record in communicationRecords"
              :key="record.id"
              :timestamp="formatDateTime(record.time)"
              :type="record.type"
              placement="top"
            >
              <div class="record-content">
                <div class="record-header">
                  <span class="record-type">
                    <el-tag :type="getRecordTypeTag(record.type)" size="small">
                      {{ getRecordTypeText(record.type) }}
                    </el-tag>
                  </span>
                  <span class="record-channel">
                    {{ getChannelText(record.channel) }}
                  </span>
                </div>
                <p class="record-content-text">{{ record.content }}</p>
                <div v-if="record.result" class="record-result">
                  <strong>沟通结果：</strong>{{ record.result }}
                </div>
                <div v-if="record.attachments" class="record-attachments">
                  <el-tag
                    v-for="(file, index) in record.attachments"
                    :key="index"
                    size="small"
                    type="info"
                    class="attachment-tag"
                  >
                    <el-icon><Document /></el-icon>
                    {{ file.name }}
                  </el-tag>
                </div>
              </div>
            </el-timeline-item>
          </el-timeline>
          
          <div v-if="communicationRecords.length === 0" class="empty-communication">
            <el-empty description="暂无沟通记录" />
          </div>
        </div>
      </el-card>

      <!-- 备注信息 -->
      <el-card class="notes-card" shadow="never">
        <template #header>
          <span class="card-title">备注信息</span>
        </template>
        <el-input
          v-model="notes"
          type="textarea"
          :rows="3"
          placeholder="添加或更新备注信息"
          @blur="handleSaveNotes"
        />
      </el-card>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">关闭</el-button>
        <el-button type="primary" @click="handleContact">
          <el-icon><Phone /></el-icon>
          联系家长
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { parentCommunicationApi } from '@/api/parent-communication'

// 导入图标
import { Phone, Document } from '@element-plus/icons-vue'

export default {
  name: 'ParentDetailDialog',
  components: {
    Phone,
    Document
  },
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    parentData: {
      type: Object,
      default: () => ({})
    }
  },
  emits: ['update:modelValue', 'contact'],
  setup(props, { emit }) {
    const visible = ref(false)
    const notes = ref('')
    const loading = ref(false)
    const communicationRecords = ref([])

    // 监听visible变化
    watch(() => props.modelValue, (val) => {
      visible.value = val
      if (val && props.parentData) {
        loadCommunicationRecords()
        notes.value = props.parentData.notes || ''
      }
    })

    // 监听visible值变化更新给父组件
    watch(visible, (val) => {
      emit('update:modelValue', val)
    })

    // 工具函数
    const getRelationshipText = (relationship) => {
      const map = {
        'father': '父亲',
        'mother': '母亲',
        'grandparent': '祖父母',
        'guardian': '监护人',
        'other': '其他'
      }
      return map[relationship] || relationship
    }

    const getRecordTypeTag = (type) => {
      const map = {
        'message': 'success',
        'call': 'primary',
        'meeting': 'warning',
        'visit': 'info'
      }
      return map[type] || 'info'
    }

    const getRecordTypeText = (type) => {
      const map = {
        'message': '消息',
        'call': '电话',
        'meeting': '会议',
        'visit': '家访'
      }
      return map[type] || type
    }

    const getChannelText = (channel) => {
      const map = {
        'wechat': '微信',
        'phone': '电话',
        'system': '系统',
        'face_to_face': '面对面'
      }
      return map[channel] || channel
    }

    const formatDateTime = (dateTime) => {
      if (!dateTime) return ''
      return dateTime.replace('T', ' ').substring(0, 16)
    }

    // 数据加载
    const loadCommunicationRecords = async () => {
      if (!props.parentData.id) return
      
      loading.value = true
      try {
        // 模拟数据
        await new Promise(resolve => setTimeout(resolve, 800))
        
        communicationRecords.value = [
          {
            id: 'C001',
            type: 'message',
            channel: 'wechat',
            content: '了解孩子最近的学习情况，讨论期中考试准备',
            time: '2024-01-15 10:30:00',
            result: '家长表示会督促孩子复习',
            attachments: []
          },
          {
            id: 'C002',
            type: 'call',
            channel: 'phone',
            content: '通知家长会时间安排',
            time: '2024-01-10 15:20:00',
            result: '确认参加家长会',
            attachments: []
          }
        ]
      } catch (error) {
        ElMessage.error('加载沟通记录失败')
      } finally {
        loading.value = false
      }
    }

    // 事件处理
    const handleSaveNotes = async () => {
      if (!props.parentData.id) return
      
      try {
        // 调用API保存备注
        await parentCommunicationApi.updateParentContact(props.parentData.id, {
          notes: notes.value
        })
        ElMessage.success('备注保存成功')
      } catch (error) {
        ElMessage.error('保存备注失败')
      }
    }

    const handleContact = () => {
      emit('contact', props.parentData.id)
      visible.value = false
    }

    return {
      visible,
      notes,
      loading,
      communicationRecords,
      getRelationshipText,
      getRecordTypeTag,
      getRecordTypeText,
      getChannelText,
      formatDateTime,
      handleSaveNotes,
      handleContact
    }
  }
}
</script>

<style scoped>
.parent-detail-container {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 8px;
}

.info-card,
.communication-card,
.notes-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-weight: bold;
  font-size: 15px;
}

.stats-info {
  color: #666;
  font-size: 13px;
}

.communication-list {
  padding: 10px 0;
}

.record-content {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 6px;
  border-left: 3px solid #409EFF;
}

.record-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.record-channel {
  color: #666;
  font-size: 12px;
}

.record-content-text {
  margin: 8px 0;
  line-height: 1.5;
}

.record-result {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #ddd;
  color: #666;
  font-size: 13px;
}

.record-attachments {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.attachment-tag {
  cursor: pointer;
}

.attachment-tag:hover {
  opacity: 0.8;
}

.empty-communication {
  padding: 40px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 滚动条样式 */
.parent-detail-container::-webkit-scrollbar {
  width: 6px;
}

.parent-detail-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.parent-detail-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.parent-detail-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>