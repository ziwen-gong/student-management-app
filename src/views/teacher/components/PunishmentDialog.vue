<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="600px"
    :before-close="handleClose"
  >
    <el-form
      ref="punishmentFormRef"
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

      <!-- 处分类型 -->
      <el-form-item label="处分类型" prop="type" required>
        <el-select
          v-model="formData.type"
          placeholder="请选择处分类型"
          style="width: 100%"
          @change="handleTypeChange"
        >
          <el-option label="警告" value="warning" />
          <el-option label="严重警告" value="serious_warning" />
          <el-option label="记过" value="demerit" />
          <el-option label="记大过" value="major_demerit" />
          <el-option label="留校察看" value="probation" />
        </el-select>
      </el-form-item>

      <!-- 处分标题 -->
      <el-form-item label="处分事项" prop="title" required>
        <el-input
          v-model="formData.title"
          placeholder="请输入处分事项，如：上课玩手机"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>

      <!-- 处分描述 -->
      <el-form-item label="详细描述" prop="description" required>
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请详细描述违纪事实"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>

      <!-- 德育分扣分 -->
      <el-form-item label="扣分" prop="points">
        <el-input-number
          v-model="formData.points"
          :min="1"
          :max="20"
          :step="1"
          :precision="0"
          placeholder="请输入扣分值"
        />
        <span class="form-tip">根据处分类型自动建议扣分</span>
      </el-form-item>

      <!-- 处分依据 -->
      <el-form-item label="处分依据">
        <el-checkbox-group v-model="formData.basis">
          <el-checkbox label="校规校纪" value="school_rules" />
          <el-checkbox label="班级公约" value="class_convention" />
          <el-checkbox label="其他依据" value="other" />
        </el-checkbox-group>
      </el-form-item>

      <!-- 证明材料 -->
      <el-form-item label="证明材料">
        <el-upload
          class="upload-demo"
          action="#"
          :auto-upload="false"
          :limit="5"
          :on-exceed="handleExceed"
          :file-list="fileList"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
        >
          <el-button type="primary">
            <el-icon><Upload /></el-icon>
            上传证明材料
          </el-button>
          <template #tip>
            <div class="el-upload__tip">
              支持上传图片、视频等证据材料，单个文件不超过10MB
            </div>
          </template>
        </el-upload>
      </el-form-item>

      <!-- 处分期限 -->
      <el-form-item label="处分期限" v-if="formData.type === 'probation'">
        <el-date-picker
          v-model="formData.probationPeriod"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 100%"
        />
      </el-form-item>

      <!-- 教育措施 -->
      <el-form-item label="教育措施">
        <el-input
          v-model="formData.educationMeasures"
          type="textarea"
          :rows="2"
          placeholder="填写教育引导措施"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <!-- 是否需要家长确认 -->
      <el-form-item label="家长确认">
        <el-switch
          v-model="formData.requireParentConfirm"
          active-text="需要"
          inactive-text="不需要"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="warning" @click="handleSubmit" :loading="loading">
          提交处分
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
  punishmentData: {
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
  return props.punishmentData ? '编辑处分' : '登记处分'
})

// 表单引用
const punishmentFormRef = ref()

// 处分类型对应的默认扣分
const defaultPointsByType = {
  warning: 3,
  serious_warning: 5,
  demerit: 8,
  major_demerit: 12,
  probation: 15
}

// 表单数据
const formData = reactive({
  studentId: '',
  type: '',
  title: '',
  description: '',
  points: 0,
  basis: ['school_rules'],
  attachments: [],
  probationPeriod: [],
  educationMeasures: '',
  requireParentConfirm: true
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
    { required: true, message: '请选择处分类型', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入处分事项', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在2到50个字符', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入详细描述', trigger: 'blur' },
    { min: 10, max: 500, message: '长度在10到500个字符', trigger: 'blur' }
  ],
  points: [
    { required: true, message: '请输入扣分值', trigger: 'blur' },
    { type: 'number', min: 1, max: 20, message: '扣分值必须在1-20之间', trigger: 'blur' }
  ]
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    studentId: '',
    type: '',
    title: '',
    description: '',
    points: 0,
    basis: ['school_rules'],
    attachments: [],
    probationPeriod: [],
    educationMeasures: '',
    requireParentConfirm: true
  })
  fileList.value = []
  nextTick(() => {
    if (punishmentFormRef.value) {
      punishmentFormRef.value.clearValidate()
    }
  })
}

// 监听传入的处分数据
watch(() => props.punishmentData, (newVal) => {
  if (newVal) {
    Object.assign(formData, {
      studentId: newVal.studentId,
      type: newVal.type,
      title: newVal.title,
      description: newVal.description,
      points: newVal.points,
      basis: newVal.basis || ['school_rules'],
      educationMeasures: newVal.educationMeasures || '',
      requireParentConfirm: newVal.requireParentConfirm !== false
    })
    // 如果有附件，加载到文件列表
    if (newVal.attachments) {
      fileList.value = newVal.attachments.map((file, index) => ({
        name: file.name || `证据${index + 1}`,
        url: file.url
      }))
    }
  } else {
    resetForm()
  }
}, { immediate: true })

// 处分类型变化
const handleTypeChange = (type) => {
  if (type && defaultPointsByType[type]) {
    formData.points = defaultPointsByType[type]
  }
}

// 学生选择变化
const handleStudentChange = (studentId) => {
  const student = props.studentList.find(s => s.id === studentId)
  if (student) {
    console.log('选中的学生:', student)
  }
}

// 文件超出限制
const handleExceed = () => {
  ElMessage.warning('最多只能上传5个文件')
}

// 文件变化
const handleFileChange = (file, fileList) => {
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过10MB')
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

// 提交处分
const handleSubmit = async () => {
  try {
    // 表单验证
    await punishmentFormRef.value.validate()
    
    // 二次确认
    try {
      await ElMessageBox.confirm(
        '处分将影响学生德育分，是否确认提交？',
        '处分确认',
        {
          confirmButtonText: '确认提交',
          cancelButtonText: '取消',
          type: 'warning',
          center: true
        }
      )
    } catch {
      return // 用户取消
    }
    
    loading.value = true
    
    // 构建提交数据
    const submitData = {
      ...formData,
      // 处理处分期限
      probationStartDate: formData.probationPeriod?.[0] || null,
      probationEndDate: formData.probationPeriod?.[1] || null
    }
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success(props.punishmentData ? '处分更新成功' : '处分登记成功')
    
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

:deep(.el-checkbox-group) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>