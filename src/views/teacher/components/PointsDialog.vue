<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="500px"
    :before-close="handleClose"
  >
    <el-form
      ref="pointsFormRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      label-position="right"
    >
      <!-- 学生信息展示 -->
      <el-form-item label="学生信息">
        <div class="student-info-display">
          <div class="student-name">{{ studentData?.name || '未知学生' }}</div>
          <div class="student-details">
            <span>学号: {{ studentData?.studentId || '未知' }}</span>
            <span class="current-points">
              当前德育分: <strong>{{ studentData?.currentPoints || 0 }}</strong>
            </span>
          </div>
        </div>
      </el-form-item>

      <!-- 调整类型 -->
      <el-form-item label="调整类型" v-if="!operationType">
        <el-radio-group v-model="formData.operationType">
          <el-radio label="add">加分</el-radio>
          <el-radio label="deduct">扣分</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="调整类型" v-else>
        <div class="operation-type-display">
          <el-tag :type="operationType === 'add' ? 'success' : 'danger'" size="large">
            {{ operationType === 'add' ? '加分操作' : '扣分操作' }}
          </el-tag>
        </div>
      </el-form-item>

      <!-- 调整分数 -->
      <el-form-item label="调整分数" prop="points" required>
        <div class="points-input-container">
          <el-input-number
            v-model="formData.points"
            :min="1"
            :max="operationType === 'add' ? 20 : 10"
            :step="1"
            :precision="0"
            :placeholder="`请输入${operationType === 'add' ? '加' : '扣'}分值`"
            controls-position="right"
            style="width: 120px"
          />
          <span class="points-range">
            {{ operationType === 'add' ? '加分范围：1-20分' : '扣分范围：1-10分' }}
          </span>
        </div>
      </el-form-item>

      <!-- 调整原因 -->
      <el-form-item label="调整原因" prop="reason" required>
        <el-input
          v-model="formData.reason"
          type="textarea"
          :rows="3"
          :placeholder="`请输入${operationType === 'add' ? '加' : '扣'}分原因`"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <!-- 原因分类 -->
      <el-form-item label="原因分类">
        <el-select
          v-model="formData.reasonCategory"
          placeholder="选择原因分类"
          style="width: 100%"
        >
          <el-option-group label="加分项" v-if="operationType === 'add' || !operationType">
            <el-option label="学习进步" value="study_progress" />
            <el-option label="课堂表现" value="class_performance" />
            <el-option label="作业优秀" value="homework_excellent" />
            <el-option label="劳动卫生" value="labor_hygiene" />
            <el-option label="帮助同学" value="help_classmates" />
            <el-option label="参加活动" value="participate_activity" />
            <el-option label="其他" value="other_add" />
          </el-option-group>
          <el-option-group label="扣分项" v-if="operationType === 'deduct' || !operationType">
            <el-option label="课堂纪律" value="class_discipline" />
            <el-option label="作业未交" value="homework_missing" />
            <el-option label="卫生不达标" value="hygiene_unqualified" />
            <el-option label="迟到早退" value="late_early" />
            <el-option label="行为不当" value="improper_behavior" />
            <el-option label="其他" value="other_deduct" />
          </el-option-group>
        </el-select>
      </el-form-item>

      <!-- 生效日期 -->
      <el-form-item label="生效日期">
        <el-date-picker
          v-model="formData.effectiveDate"
          type="date"
          placeholder="选择生效日期"
          style="width: 100%"
          :default-value="new Date()"
        />
      </el-form-item>

      <!-- 证明文件 -->
      <el-form-item label="证明文件" v-if="operationType === 'deduct'">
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
          <el-button type="primary" size="small">
            <el-icon><Upload /></el-icon>
            上传证明
          </el-button>
          <template #tip>
            <div class="el-upload__tip">
              扣分需上传证明材料（选填），单个文件不超过5MB
            </div>
          </template>
        </el-upload>
      </el-form-item>

      <!-- 是否公示 -->
      <el-form-item label="是否公示">
        <el-switch
          v-model="formData.isPublic"
          active-text="是"
          inactive-text="否"
        />
        <span class="form-tip">公示后学生和家长可查看此记录</span>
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
        <el-button 
          :type="operationType === 'add' ? 'success' : 'warning'" 
          @click="handleSubmit" 
          :loading="loading"
        >
          {{ operationType === 'add' ? '确认加分' : '确认扣分' }}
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
  studentData: {
    type: Object,
    default: null
  },
  operationType: {
    type: String,
    default: '' // 'add' 或 'deduct'，为空时可选择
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
  if (props.operationType === 'add') return '德育分加分'
  if (props.operationType === 'deduct') return '德育分扣分'
  return '德育分调整'
})

// 表单引用
const pointsFormRef = ref()

// 表单数据
const formData = reactive({
  operationType: props.operationType || 'add',
  points: 1,
  reason: '',
  reasonCategory: '',
  effectiveDate: new Date(),
  isPublic: true,
  notes: '',
  attachments: []
})

// 文件列表
const fileList = ref([])

// 加载状态
const loading = ref(false)

// 表单验证规则
const formRules = {
  points: [
    { required: true, message: '请输入调整分数', trigger: 'blur' },
    { 
      type: 'number', 
      min: 1, 
      max: (value, rule) => formData.operationType === 'add' ? 20 : 10,
      message: (value, rule) => {
        const max = formData.operationType === 'add' ? 20 : 10
        return `${formData.operationType === 'add' ? '加' : '扣'}分值必须在1-${max}之间`
      },
      trigger: 'blur' 
    }
  ],
  reason: [
    { required: true, message: '请输入调整原因', trigger: 'blur' },
    { min: 5, max: 200, message: '长度在5到200个字符', trigger: 'blur' }
  ]
}

// 监听操作类型变化
watch(() => formData.operationType, (newType) => {
  // 重置分数
  formData.points = 1
  // 重置原因分类
  formData.reasonCategory = ''
  // 重置原因
  formData.reason = ''
})

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    operationType: props.operationType || 'add',
    points: 1,
    reason: '',
    reasonCategory: '',
    effectiveDate: new Date(),
    isPublic: true,
    notes: '',
    attachments: []
  })
  fileList.value = []
  nextTick(() => {
    if (pointsFormRef.value) {
      pointsFormRef.value.clearValidate()
    }
  })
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

// 提交调整
const handleSubmit = async () => {
  try {
    // 表单验证
    await pointsFormRef.value.validate()
    
    const operationType = props.operationType || formData.operationType
    const operationText = operationType === 'add' ? '加分' : '扣分'
    
    // 二次确认
    try {
      await ElMessageBox.confirm(
        `确认${operationText} ${formData.points} 分？\n原因：${formData.reason}`,
        `${operationText}确认`,
        {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: operationType === 'add' ? 'success' : 'warning',
          center: true
        }
      )
    } catch {
      return // 用户取消
    }
    
    loading.value = true
    
    // 构建提交数据
    const submitData = {
      studentId: props.studentData?.id,
      studentName: props.studentData?.name,
      operationType: operationType,
      points: operationType === 'add' ? formData.points : -formData.points,
      reason: formData.reason,
      reasonCategory: formData.reasonCategory,
      effectiveDate: formData.effectiveDate,
      isPublic: formData.isPublic,
      notes: formData.notes,
      attachments: formData.attachments,
      // 当前分数，用于验证
      currentPoints: props.studentData?.currentPoints || 0
    }
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))
    
    ElMessage.success(`${operationText}成功`)
    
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
.student-info-display {
  padding: 12px;
  background: #f8f9fa;
  border-radius: 4px;
}

.student-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
}

.student-details {
  display: flex;
  justify-content: space-between;
  color: #666;
  font-size: 14px;
}

.current-points strong {
  color: #409EFF;
  font-size: 16px;
}

.operation-type-display {
  display: flex;
  align-items: center;
  height: 32px;
}

.points-input-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.points-range {
  color: #909399;
  font-size: 12px;
}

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

:deep(.el-radio-group) {
  display: flex;
  gap: 20px;
}

:deep(.el-select-group__title) {
  color: #909399;
  font-size: 12px;
}
</style>