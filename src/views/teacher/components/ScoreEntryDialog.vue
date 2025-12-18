<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="700px"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      class="score-entry-form"
    >
      <el-form-item label="学生" prop="studentId">
        <el-select
          v-model="formData.studentId"
          placeholder="请选择学生"
          filterable
          style="width: 100%"
          @change="handleStudentChange"
        >
          <el-option
            v-for="student in studentOptions"
            :key="student.id"
            :label="`${student.name} (${student.studentId})`"
            :value="student.id"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="课程" prop="courseId">
        <el-select
          v-model="formData.courseId"
          placeholder="请选择课程"
          style="width: 100%"
          @change="handleCourseChange"
        >
          <el-option
            v-for="course in courseOptions"
            :key="course.id"
            :label="course.name"
            :value="course.id"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="考试类型" prop="examType">
        <el-select
          v-model="formData.examType"
          placeholder="请选择考试类型"
          style="width: 100%"
        >
          <el-option label="期中考试" value="midterm" />
          <el-option label="期末考试" value="final" />
          <el-option label="单元测验" value="quiz" />
          <el-option label="作业" value="homework" />
          <el-option label="其他" value="other" />
        </el-select>
      </el-form-item>
      
      <div class="form-row">
        <el-form-item label="成绩" prop="score" style="width: 48%">
          <el-input-number
            v-model="formData.score"
            :min="0"
            :max="formData.fullScore"
            :precision="1"
            placeholder="请输入成绩"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="满分" prop="fullScore" style="width: 48%">
          <el-input-number
            v-model="formData.fullScore"
            :min="0"
            :max="200"
            :precision="0"
            placeholder="请输入满分"
            style="width: 100%"
            @change="handleFullScoreChange"
          />
        </el-form-item>
      </div>
      
      <el-form-item label="百分比">
        <el-progress 
          :percentage="scorePercentage"
          :color="getPercentageColor(scorePercentage)"
          :show-text="true"
        />
        <div class="percentage-info">
          等级: <el-tag :type="getGradeTag(formData.grade)" size="small">
            {{ formData.grade || '--' }}
          </el-tag>
        </div>
      </el-form-item>
      
      <el-form-item label="考试日期" prop="examDate">
        <el-date-picker
          v-model="formData.examDate"
          type="date"
          placeholder="请选择考试日期"
          style="width: 100%"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
      
      <el-form-item label="教师评语" prop="teacherComment">
        <el-input
          v-model="formData.teacherComment"
          type="textarea"
          placeholder="请输入教师评语"
          :rows="4"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="成绩分析">
        <div class="analysis-info">
          <div v-if="studentPreviousScore">
            上次成绩: {{ studentPreviousScore }}分
            <span :class="getChangeClass(formData.score - studentPreviousScore)">
              {{ formData.score - studentPreviousScore > 0 ? '+' : '' }}
              {{ formData.score - studentPreviousScore }}
            </span>
          </div>
          <div v-else>暂无上次成绩记录</div>
        </div>
      </el-form-item>
      
      <div class="batch-option" v-if="!isEditMode">
        <el-checkbox v-model="formData.batchMode">
          批量录入模式
        </el-checkbox>
        <span class="batch-hint">（勾选后将连续录入多个学生成绩）</span>
      </div>
    </el-form>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button v-if="formData.batchMode" type="success" @click="handleSaveAndNext" :loading="loading">
          保存并录入下一个
        </el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">
          确认保存
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'ScoreEntryDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    data: {
      type: Object,
      default: null
    },
    classInfo: {
      type: Object,
      default: () => ({})
    },
    courseOptions: {
      type: Array,
      default: () => []
    }
  },
  emits: ['update:modelValue', 'success'],
  setup(props, { emit }) {
    const visible = ref(false)
    const loading = ref(false)
    const formRef = ref(null)
    
    // 模拟学生数据
    const mockStudents = [
      { id: 'S001', studentId: '20240001', name: '张三' },
      { id: 'S002', studentId: '20240002', name: '李四' },
      { id: 'S003', studentId: '20240003', name: '王五' },
      { id: 'S004', studentId: '20240004', name: '赵六' },
      { id: 'S005', studentId: '20240005', name: '孙七' }
    ]
    
    // 模拟学生上次成绩
    const mockPreviousScores = {
      'S001': 78,
      'S002': 85,
      'S003': 72,
      'S004': 90,
      'S005': 68
    }
    
    // 表单数据
    const formData = reactive({
      id: '',
      studentId: '',
      studentName: '',
      courseId: '',
      examType: 'midterm',
      score: null,
      fullScore: 100,
      grade: '',
      examDate: '',
      teacherComment: '',
      batchMode: false
    })
    
    // 表单验证规则
    const formRules = {
      studentId: [
        { required: true, message: '请选择学生', trigger: 'change' }
      ],
      courseId: [
        { required: true, message: '请选择课程', trigger: 'change' }
      ],
      examType: [
        { required: true, message: '请选择考试类型', trigger: 'change' }
      ],
      score: [
        { required: true, message: '请输入成绩', trigger: 'blur' }
      ],
      fullScore: [
        { required: true, message: '请输入满分', trigger: 'blur' }
      ],
      examDate: [
        { required: true, message: '请选择考试日期', trigger: 'change' }
      ]
    }
    
    // 学生选项
    const studentOptions = ref(mockStudents)
    
    // 学生上次成绩
    const studentPreviousScore = ref(null)
    
    // 计算属性
    const dialogTitle = computed(() => {
      return props.data ? '编辑成绩' : '录入成绩'
    })
    
    const isEditMode = computed(() => {
      return !!props.data
    })
    
    const scorePercentage = computed(() => {
      if (!formData.score || !formData.fullScore) return 0
      return Math.round((formData.score / formData.fullScore) * 100)
    })
    
    // 监听props变化
    watch(() => props.modelValue, (newVal) => {
      visible.value = newVal
      if (newVal && props.data) {
        // 编辑模式：填充数据
        Object.assign(formData, {
          id: props.data.id,
          studentId: props.data.studentId,
          studentName: props.data.studentName,
          courseId: props.data.courseId,
          examType: props.data.examType,
          score: props.data.score,
          fullScore: props.data.fullScore || 100,
          grade: props.data.grade,
          examDate: props.data.examDate,
          teacherComment: props.data.teacherComment || '',
          batchMode: false
        })
        
        // 获取学生上次成绩
        studentPreviousScore.value = mockPreviousScores[props.data.studentId] || null
      }
    })
    
    watch(visible, (newVal) => {
      if (!newVal) {
        emit('update:modelValue', false)
      }
    })
    
    // 监听成绩变化，计算等级
    watch(() => formData.score, (newScore) => {
      if (newScore !== null && formData.fullScore) {
        formData.grade = calculateGrade(newScore, formData.fullScore)
      }
    })
    
    // 监听满分变化
    watch(() => formData.fullScore, (newFullScore) => {
      if (formData.score !== null) {
        formData.grade = calculateGrade(formData.score, newFullScore)
      }
    })
    
    // 方法：计算等级
    const calculateGrade = (score, fullScore) => {
      if (!score || !fullScore) return ''
      
      const percentage = (score / fullScore) * 100
      
      if (percentage >= 90) return 'A'
      if (percentage >= 80) return 'B'
      if (percentage >= 70) return 'C'
      if (percentage >= 60) return 'D'
      return 'F'
    }
    
    // 方法：获取等级标签
    const getGradeTag = (grade) => {
      switch(grade) {
        case 'A': return 'success'
        case 'B': return 'primary'
        case 'C': return 'warning'
        case 'D': return 'info'
        case 'F': return 'danger'
        default: return 'default'
      }
    }
    
    // 方法：获取百分比颜色
    const getPercentageColor = (percentage) => {
      if (percentage >= 90) return '#67C23A'
      if (percentage >= 80) return '#409EFF'
      if (percentage >= 70) return '#E6A23C'
      if (percentage >= 60) return '#909399'
      return '#F56C6C'
    }
    
    // 方法：获取变化样式
    const getChangeClass = (change) => {
      if (change > 0) return 'change-up'
      if (change < 0) return 'change-down'
      return 'change-stable'
    }
    
    // 事件处理
    const handleStudentChange = (studentId) => {
      const student = studentOptions.value.find(s => s.id === studentId)
      if (student) {
        formData.studentName = student.name
        studentPreviousScore.value = mockPreviousScores[studentId] || null
      }
    }
    
    const handleCourseChange = (courseId) => {
      const course = props.courseOptions.find(c => c.id === courseId)
      if (course) {
        // 这里可以加载课程相关的信息
      }
    }
    
    const handleFullScoreChange = (fullScore) => {
      if (formData.score && formData.score > fullScore) {
        formData.score = fullScore
      }
    }
    
    // 确认保存
    const handleConfirm = async () => {
      if (!formRef.value) return
      
      try {
        // 验证表单
        await formRef.value.validate()
        
        loading.value = true
        
        // 构建成绩数据
        const scoreData = {
          ...formData,
          className: props.classInfo.className,
          grade: formData.grade || calculateGrade(formData.score, formData.fullScore)
        }
        
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 800))
        
        ElMessage.success(isEditMode.value ? '成绩更新成功' : '成绩录入成功')
        
        // 通知父组件
        emit('success', scoreData)
        
        // 如果不是批量模式，关闭对话框
        if (!formData.batchMode) {
          visible.value = false
        } else {
          // 批量模式：重置表单，准备录入下一个
          resetFormForNext()
        }
        
      } catch (error) {
        if (error && error.fields) {
          ElMessage.warning('请填写完整信息')
        } else {
          console.error('保存失败:', error)
          ElMessage.error(isEditMode.value ? '更新失败' : '录入失败')
        }
      } finally {
        loading.value = false
      }
    }
    
    // 保存并录入下一个（批量模式）
    const handleSaveAndNext = async () => {
      await handleConfirm()
    }
    
    // 重置表单（用于批量模式的下一个）
    const resetFormForNext = () => {
      Object.assign(formData, {
        studentId: '',
        studentName: '',
        score: null,
        grade: '',
        teacherComment: ''
      })
      
      if (formRef.value) {
        formRef.value.clearValidate()
      }
    }
    
    // 取消
    const handleCancel = () => {
      visible.value = false
    }
    
    // 对话框关闭时清理
    const handleClosed = () => {
      // 重置表单
      Object.assign(formData, {
        id: '',
        studentId: '',
        studentName: '',
        courseId: '',
        examType: 'midterm',
        score: null,
        fullScore: 100,
        grade: '',
        examDate: '',
        teacherComment: '',
        batchMode: false
      })
      
      studentPreviousScore.value = null
      
      if (formRef.value) {
        formRef.value.clearValidate()
      }
    }
    
    return {
      visible,
      loading,
      formRef,
      formData,
      formRules,
      studentOptions,
      studentPreviousScore,
      dialogTitle,
      isEditMode,
      scorePercentage,
      getGradeTag,
      getPercentageColor,
      getChangeClass,
      handleStudentChange,
      handleCourseChange,
      handleFullScoreChange,
      handleConfirm,
      handleSaveAndNext,
      handleCancel,
      handleClosed
    }
  }
}
</script>

<style scoped>
.score-entry-form {
  padding: 10px 20px 0 0;
}

.form-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.percentage-info {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.analysis-info {
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  color: #606266;
}

.change-up {
  color: #67C23A;
  margin-left: 8px;
  font-weight: bold;
}

.change-down {
  color: #F56C6C;
  margin-left: 8px;
  font-weight: bold;
}

.change-stable {
  color: #909399;
  margin-left: 8px;
}

.batch-option {
  margin-top: 20px;
  padding: 12px;
  background-color: #ecf5ff;
  border-radius: 4px;
}

.batch-hint {
  margin-left: 8px;
  color: #999;
  font-size: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>