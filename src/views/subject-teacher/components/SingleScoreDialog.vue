<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="600px"
    :before-close="handleClose"
  >
    <!-- 表单 -->
    <el-form :model="form" label-width="100px" ref="formRef">
      <el-form-item label="学生" prop="studentId" required>
        <el-select
          v-model="form.studentId"
          placeholder="请选择学生"
          style="width: 100%"
          @change="handleStudentChange"
        >
          <el-option
            v-for="student in studentList"
            :key="student.studentId"
            :label="`${student.studentName} (${student.studentId})`"
            :value="student.studentId"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item :label="scoreLabel" prop="score" required>
        <el-input-number
          v-model="form.score"
          :min="0"
          :max="fullScore"
          :step="0.5"
          style="width: 200px"
          placeholder="请输入成绩"
        />
        <span style="margin-left: 12px; color: #666">满分：{{ fullScore }}</span>
      </el-form-item>
      
      <el-form-item label="考试时间" prop="examDate">
        <el-date-picker
          v-model="form.examDate"
          type="date"
          placeholder="选择考试日期"
          value-format="YYYY-MM-DD"
          style="width: 200px"
        />
      </el-form-item>
      
      <el-form-item label="评语" prop="comment">
        <el-input
          v-model="form.comment"
          type="textarea"
          :rows="3"
          placeholder="请输入评语"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
    </el-form>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          保存
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  visible: Boolean,
  subject: Object,
  classInfo: Object,
  examType: String
})

const emit = defineEmits(['close', 'success'])

// 响应式数据
const form = reactive({
  studentId: '',
  studentName: '',
  score: null,
  examDate: new Date().toISOString().split('T')[0],
  comment: ''
})

const studentList = ref([])
const submitting = ref(false)
const formRef = ref(null)

// 计算属性
const dialogTitle = computed(() => {
  const typeMap = {
    usual: '平时成绩录入',
    midterm: '期中成绩录入',
    final: '期末成绩录入'
  }
  const typeName = typeMap[props.examType] || '成绩录入'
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

const fullScore = computed(() => {
  return props.subject?.fullScore || 100
})

// 方法：关闭对话框
const handleClose = () => {
  resetForm()
  emit('close')
}

// 方法：重置表单
const resetForm = () => {
  Object.assign(form, {
    studentId: '',
    studentName: '',
    score: null,
    examDate: new Date().toISOString().split('T')[0],
    comment: ''
  })
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// 方法：加载学生列表
const loadStudents = () => {
  // 模拟学生数据
  studentList.value = [
    { studentId: '20240001', studentName: '张三' },
    { studentId: '20240002', studentName: '李四' },
    { studentId: '20240003', studentName: '王五' },
    { studentId: '20240004', studentName: '赵六' },
    { studentId: '20240005', studentName: '钱七' }
  ]
}

// 方法：学生变化
const handleStudentChange = (studentId) => {
  const student = studentList.value.find(s => s.studentId === studentId)
  if (student) {
    form.studentName = student.studentName
  }
}

// 方法：提交表单
const handleSubmit = async () => {
  if (!form.studentId) {
    ElMessage.warning('请选择学生')
    return
  }
  
  if (form.score === null) {
    ElMessage.warning('请输入成绩')
    return
  }
  
  submitting.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))
    
    ElMessage.success('成绩录入成功')
    emit('success')
    resetForm()
  } catch (error) {
    ElMessage.error('录入失败')
  } finally {
    submitting.value = false
  }
}

// 监听可见性变化
watch(() => props.visible, (newVal) => {
  if (newVal) {
    loadStudents()
  }
})
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>