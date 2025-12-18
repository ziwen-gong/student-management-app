<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="600px"
    :before-close="handleClose"
  >
    <el-form
      ref="rewardFormRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      label-position="right"
    >
      <!-- 学生选择 -->
      <el-form-item label="学生" prop="studentId" required>
        <el-select
          v-model="formData.studentId"
          placeholder="请选择学生"
          style="width: 100%"
          filterable
          @change="handleStudentChange"
        >
          <el-option
            v-for="student in studentList"
            :key="student.id"
            :label="`${student.name} (${student.studentId})`"
            :value="student.id"
          >
            <span>{{ student.name }}</span>
            <span style="float: right; color: #8492a6; font-size: 13px">
              {{ student.studentId }}
            </span>
          </el-option>
        </el-select>
      </el-form-item>

      <!-- 奖励类型 -->
      <el-form-item label="奖励类型" prop="type" required>
        <el-select
          v-model="formData.type"
          placeholder="请选择奖励类型"
          style="width: 100%"
        >
          <el-option label="学习进步" value="study_progress" />
          <el-option label="优秀干部" value="excellent_cadre" />
          <el-option label="竞赛获奖" value="competition_award" />
          <el-option label="品德优秀" value="moral_excellence" />
          <el-option label="其他奖励" value="other" />
        </el-select>
      </el-form-item>

      <!-- 奖励标题 -->
      <el-form-item label="奖励标题" prop="title" required>
        <el-input
          v-model="formData.title"
          placeholder="请输入奖励标题，如：期中考试进步奖"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>

      <!-- 奖励描述 -->
      <el-form-item label="奖励描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入奖励详细描述"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <!-- 德育分加分 -->
      <el-form-item label="德育分" prop="points" required>
        <el-input-number
          v-model="formData.points"
          :min="1"
          :max="20"
          :step="1"
          :precision="0"
          placeholder="请输入加分值"
        />
        <span class="form-tip">加分范围：1-20分</span>
      </el-form-item>

      <!-- 证明文件 -->
      <el-form-item label="证明文件">
        <el-upload
          class="upload-demo"
          action="#"
          :auto-upload="false"
          :limit="3"
          :on-exceed="handleExceed"
          :file-list="fileList"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
        >
          <el-button type="primary">
            <el-icon><Upload /></el-icon>
            点击上传
          </el-button>
          <template #tip>
            <div class="el-upload__tip">
              支持上传图片、PDF等文件，单个文件不超过5MB
            </div>
          </template>
        </el-upload>
      </el-form-item>

      <!-- 备注 -->
      <el-form-item label="备注">
        <el-input
          v-model="formData.notes"
          type="textarea"
          :rows="2"
          placeholder="可填写额外备注信息"
          maxlength="100"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="loading">
          提交
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Upload } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  studentList: {
    type: Array,
    default: () => []
  },
  rewardData: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'save'])

// 对话框可见性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 对话框标题
const dialogTitle = computed(() => {
  return props.rewardData ? '编辑奖励' : '登记奖励'
})

// 表单引用
const rewardFormRef = ref()

// 表单数据
const formData = reactive({
  studentId: '',
  type: '',
  title: '',
  description: '',
  points: 5,
  notes: '',
  attachments: []
})

// 文件列表
const fileList = ref([])

// 加载状态
const loading = ref(false)

// 表单验证规则
const formRules = {
  studentId: [
    { required: true, message: '请选择学生', trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择奖励类型', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入奖励标题', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在2到50个字符', trigger: 'blur' }
  ],
  points: [
    { required: true, message: '请输入加分值', trigger: 'blur' },
    { type: 'number', min: 1, max: 20, message: '加分值必须在1-20之间', trigger: 'blur' }
  ]
}

// 重置表单函数 - 需要在watch之前定义
const resetForm = () => {
  Object.assign(formData, {
    studentId: '',
    type: '',
    title: '',
    description: '',
    points: 5,
    notes: '',
    attachments: []
  })
  fileList.value = []
  nextTick(() => {
    if (rewardFormRef.value) {
      rewardFormRef.value.clearValidate()
    }
  })
}

// 监听传入的奖励数据
watch(() => props.rewardData, (newVal) => {
  if (newVal) {
    Object.assign(formData, {
      studentId: newVal.studentId,
      type: newVal.type,
      title: newVal.title,
      description: newVal.description,
      points: newVal.points,
      notes: newVal.notes || ''
    })
    // 如果有附件，加载到文件列表
    if (newVal.attachments) {
      fileList.value = newVal.attachments.map((file, index) => ({
        name: file.name || `附件${index + 1}`,
        url: file.url
      }))
    }
  } else {
    resetForm()
  }
}, { immediate: true })

// 学生选择变化
const handleStudentChange = (studentId) => {
  const student = props.studentList.find(s => s.id === studentId)
  if (student) {
    console.log('选中的学生:', student)
  }
}

// 文件超出限制
const handleExceed = () => {
  ElMessage.warning('最多只能上传3个文件')
}

// 文件变化
const handleFileChange = (file, fileList) => {
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过5MB')
    const index = fileList.findIndex(f => f.uid === file.uid)
    if (index > -1) {
      fileList.splice(index, 1)
    }
    return false
  }
  // 更新表单附件数据
  formData.attachments = fileList.map(f => ({
    name: f.name,
    size: f.size,
    type: f.type
  }))
}

// 文件移除
const handleFileRemove = (file, fileList) => {
  formData.attachments = fileList.map(f => ({
    name: f.name,
    size: f.size,
    type: f.type
  }))
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
}

// 提交表单
const handleSubmit = async () => {
  try {
    // 表单验证
    await rewardFormRef.value.validate()
    
    loading.value = true
    
    // 构建提交数据
    const submitData = {
      ...formData,
      // 这里可以添加其他字段
    }
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success(props.rewardData ? '奖励更新成功' : '奖励登记成功')
    
    // 通知父组件
    emit('save', submitData)
    
    // 关闭对话框
    dialogVisible.value = false
  } catch (error) {
    if (error && error.fields) {
      ElMessage.warning('请检查表单填写是否正确')
    } else {
      console.error('提交失败:', error)
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-tip {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

:deep(.el-upload) {
  width: 100%;
}

:deep(.el-upload .el-upload-dragger) {
  width: 100%;
}
</style>