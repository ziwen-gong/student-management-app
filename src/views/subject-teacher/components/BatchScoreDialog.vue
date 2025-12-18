<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="800px"
    :before-close="handleClose"
  >
    <div class="batch-dialog">
      <!-- 说明 -->
      <div class="dialog-description">
        <el-alert
          title="批量录入说明"
          type="info"
          :closable="false"
          description="请按照模板格式填写成绩数据，系统将自动识别学生信息并更新成绩。"
        />
      </div>
      
      <!-- 模板下载 -->
      <div class="template-section">
        <el-button type="primary" @click="handleDownloadTemplate">
          <el-icon><Download /></el-icon>
          下载模板
        </el-button>
        <span style="margin-left: 12px; color: #666; font-size: 14px">
          下载Excel模板，填写后上传
        </span>
      </div>
      
      <!-- 文件上传 -->
      <div class="upload-section">
        <el-upload
          class="upload-demo"
          drag
          action="#"
          :auto-upload="false"
          :on-change="handleFileChange"
          :show-file-list="false"
          accept=".xlsx,.xls"
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            拖拽文件到此处或 <em>点击上传</em>
          </div>
          <div class="el-upload__tip">
            支持 .xlsx, .xls 格式，文件大小不超过5MB
          </div>
        </el-upload>
        
        <div v-if="uploadedFile" class="file-info">
          <el-icon><Document /></el-icon>
          <span>{{ uploadedFile.name }}</span>
          <span style="margin-left: 12px; color: #666">{{ formatFileSize(uploadedFile.size) }}</span>
          <el-button type="danger" link @click="removeFile">
            删除
          </el-button>
        </div>
      </div>
      
      <!-- 预览数据 -->
      <div v-if="previewData.length > 0" class="preview-section">
        <h4>数据预览（前5条）</h4>
        <el-table
          :data="previewData"
          style="width: 100%"
          border
          size="small"
        >
          <el-table-column prop="studentId" label="学号" width="100" />
          <el-table-column prop="studentName" label="姓名" width="90" />
          <el-table-column :label="scoreLabel" width="100" align="center">
            <template #default="scope">
              {{ scope.row.score }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="80">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'valid' ? 'success' : 'danger'" size="small">
                {{ scope.row.status === 'valid' ? '有效' : '无效' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="message" label="消息" />
        </el-table>
        
        <div class="preview-stats">
          <span>共 {{ previewData.length }} 条记录，有效 {{ validCount }} 条，无效 {{ invalidCount }} 条</span>
        </div>
      </div>
      
      <!-- 处理结果 -->
      <div v-if="processResult" class="result-section">
        <el-alert
          :title="`处理完成：${processResult.success} 条成功，${processResult.fail} 条失败`"
          :type="processResult.fail === 0 ? 'success' : 'warning'"
          :closable="false"
        />
        <div v-if="processResult.errors.length > 0" class="error-list">
          <h5>失败记录：</h5>
          <ul>
            <li v-for="(error, index) in processResult.errors" :key="index">
              {{ error }}
            </li>
          </ul>
        </div>
      </div>
    </div>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleUpload" 
          :disabled="!uploadedFile"
          :loading="uploading"
        >
          上传并处理
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, UploadFilled, Document } from '@element-plus/icons-vue'

const props = defineProps({
  visible: Boolean,
  subject: Object,
  classInfo: Object,
  examType: String
})

const emit = defineEmits(['close', 'success'])

// 响应式数据
const uploadedFile = ref(null)
const previewData = ref([])
const uploading = ref(false)
const processResult = ref(null)

// 计算属性
const dialogTitle = computed(() => {
  const typeMap = {
    usual: '批量录入平时成绩',
    midterm: '批量录入期中成绩',
    final: '批量录入期末成绩'
  }
  const typeName = typeMap[props.examType] || '批量录入成绩'
  return `${props.subject?.name} - ${typeName}`
})

const scoreLabel = computed(() => {
  const typeMap = {
    usual: '平时成绩',
    midterm: '期中成绩',
    final: '期末成绩'
  }
  return typeMap[props.examType] || '成绩'
})

const validCount = computed(() => {
  return previewData.value.filter(item => item.status === 'valid').length
})

const invalidCount = computed(() => {
  return previewData.value.filter(item => item.status !== 'valid').length
})

// 方法：关闭对话框
const handleClose = () => {
  resetData()
  emit('close')
}

// 方法：重置数据
const resetData = () => {
  uploadedFile.value = null
  previewData.value = []
  processResult.value = null
}

// 方法：下载模板
const handleDownloadTemplate = () => {
  ElMessage.info('模板下载功能开发中...')
  // 这里可以调用API下载Excel模板
}

// 方法：文件变化
const handleFileChange = (file) => {
  uploadedFile.value = file.raw
  // 模拟解析Excel文件
  simulateParseExcel()
}

// 方法：删除文件
const removeFile = () => {
  uploadedFile.value = null
  previewData.value = []
  processResult.value = null
}

// 方法：格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 方法：模拟解析Excel
const simulateParseExcel = () => {
  // 模拟解析后的数据
  previewData.value = [
    { studentId: '20240001', studentName: '张三', score: 85, status: 'valid', message: '数据有效' },
    { studentId: '20240002', studentName: '李四', score: 92, status: 'valid', message: '数据有效' },
    { studentId: '20240003', studentName: '王五', score: 76, status: 'valid', message: '数据有效' },
    { studentId: '20240004', studentName: '赵六', score: 101, status: 'invalid', message: '成绩超出范围' },
    { studentId: 'INVALID', studentName: '测试', score: 50, status: 'invalid', message: '学号无效' }
  ]
}

// 方法：上传处理
const handleUpload = async () => {
  if (!uploadedFile.value) {
    ElMessage.warning('请先选择文件')
    return
  }
  
  if (validCount.value === 0) {
    ElMessage.warning('没有有效数据可上传')
    return
  }
  
  uploading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // 模拟处理结果
    processResult.value = {
      success: validCount.value,
      fail: invalidCount.value,
      errors: [
        '学号INVALID：学生不存在',
        '赵六：成绩101分超出范围（满分100）'
      ]
    }
    
    ElMessage.success('文件上传处理完成')
    
  } catch (error) {
    ElMessage.error('上传失败')
  } finally {
    uploading.value = false
  }
}
</script>

<style scoped>
.batch-dialog {
  max-height: 70vh;
  overflow-y: auto;
}

.dialog-description {
  margin-bottom: 20px;
}

.template-section {
  margin-bottom: 24px;
  padding: 16px;
  background-color: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #d9ecff;
}

.upload-section {
  margin-bottom: 24px;
}

.upload-demo {
  width: 100%;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.preview-section {
  margin-bottom: 24px;
  padding: 16px;
  background-color: #fafafa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.preview-section h4 {
  margin: 0 0 16px 0;
  color: #303133;
}

.preview-stats {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
  color: #606266;
  font-size: 14px;
  text-align: center;
}

.result-section {
  margin-top: 24px;
}

.error-list {
  margin-top: 16px;
  padding: 16px;
  background-color: #fef0f0;
  border-radius: 6px;
  border: 1px solid #fde2e2;
}

.error-list h5 {
  margin: 0 0 8px 0;
  color: #f56c6c;
}

.error-list ul {
  margin: 0;
  padding-left: 20px;
  color: #f56c6c;
}

.error-list li {
  margin-bottom: 4px;
  font-size: 14px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>