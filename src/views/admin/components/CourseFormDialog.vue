<template>
  <el-dialog
    v-model="dialogVisible"
    :title="formTitle"
    width="600px"
    :before-close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="课程代码" prop="courseCode">
        <el-input
          v-model="formData.courseCode"
          placeholder="请输入课程代码"
          :disabled="mode === 'edit'"
        />
      </el-form-item>

      <el-form-item label="课程名称" prop="courseName">
        <el-input
          v-model="formData.courseName"
          placeholder="请输入课程名称"
        />
      </el-form-item>

      <el-form-item label="学分" prop="credits">
        <el-input-number
          v-model="formData.credits"
          :min="1"
          :max="10"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="总课时" prop="totalHours">
        <el-input-number
          v-model="formData.totalHours"
          :min="1"
          :max="200"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="周课时" prop="weeklyHours">
        <el-input-number
          v-model="formData.weeklyHours"
          :min="1"
          :max="10"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="任课教师" prop="teacherId">
        <el-select
          v-model="formData.teacherId"
          placeholder="请选择任课教师"
          style="width: 100%"
        >
          <el-option label="张老师" value="1" />
          <el-option label="李老师" value="2" />
          <el-option label="王老师" value="3" />
          <el-option label="赵老师" value="4" />
        </el-select>
      </el-form-item>

      <el-form-item label="开课班级" prop="classId">
        <el-select
          v-model="formData.classId"
          placeholder="请选择开课班级"
          style="width: 100%"
        >
          <el-option label="高一(1)班" value="C001" />
          <el-option label="高一(2)班" value="C002" />
          <el-option label="高一(3)班" value="C003" />
        </el-select>
      </el-form-item>

      <el-form-item label="学期" prop="semester">
        <el-select
          v-model="formData.semester"
          placeholder="请选择学期"
          style="width: 100%"
        >
          <el-option label="2024-2025-1" value="2024-2025-1" />
          <el-option label="2024-2025-2" value="2024-2025-2" />
          <el-option label="2025-2026-1" value="2025-2026-1" />
        </el-select>
      </el-form-item>

      <el-form-item label="课程描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入课程描述"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'CourseFormDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    data: {
      type: Object,
      default: null
    },
    mode: {
      type: String,
      default: 'create' // 'create' | 'edit'
    }
  },
  emits: ['update:modelValue', 'success'],
  setup(props, { emit }) {
    const formRef = ref()
    const loading = ref(false)

    // 表单数据
    const formData = reactive({
      courseCode: '',
      courseName: '',
      credits: 4,
      totalHours: 144,
      weeklyHours: 4,
      teacherId: '',
      classId: '',
      semester: '2024-2025-1',
      description: ''
    })

    // 表单验证规则
    const formRules = {
      courseCode: [
        { required: true, message: '请输入课程代码', trigger: 'blur' }
      ],
      courseName: [
        { required: true, message: '请输入课程名称', trigger: 'blur' }
      ],
      credits: [
        { required: true, message: '请选择学分', trigger: 'change' }
      ],
      totalHours: [
        { required: true, message: '请输入总课时', trigger: 'change' }
      ],
      weeklyHours: [
        { required: true, message: '请输入周课时', trigger: 'change' }
      ],
      teacherId: [
        { required: true, message: '请选择任课教师', trigger: 'change' }
      ],
      classId: [
        { required: true, message: '请选择开课班级', trigger: 'change' }
      ],
      semester: [
        { required: true, message: '请选择学期', trigger: 'change' }
      ]
    }

    // 重置表单 - 先定义这个函数！
    const resetForm = () => {
      Object.assign(formData, {
        courseCode: '',
        courseName: '',
        credits: 4,
        totalHours: 144,
        weeklyHours: 4,
        teacherId: '',
        classId: '',
        semester: '2024-2025-1',
        description: ''
      })
      if (formRef.value) {
        formRef.value.clearValidate()
      }
    }

    // 计算属性
    const dialogVisible = computed({
      get: () => props.modelValue,
      set: (value) => emit('update:modelValue', value)
    })

    const formTitle = computed(() => {
      return props.mode === 'create' ? '新增课程' : '编辑课程信息'
    })

    // 关闭对话框
    const handleClose = () => {
      dialogVisible.value = false
      resetForm()
    }

    // 提交表单
    const handleSubmit = async () => {
      if (!formRef.value) return

      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        loading.value = true

        // 模拟API调用延迟
        await new Promise(resolve => setTimeout(resolve, 500))

        // 根据教师ID获取教师姓名
        const teacherName = getTeacherName(formData.teacherId)
        // 根据班级ID获取班级名称
        const className = getClassName(formData.classId)

        const resultData = { 
          ...formData,
          teacherName,
          className,
          status: 'ACTIVE'
        }
        
        if (props.mode === 'create') {
          resultData.id = Date.now().toString()
        }

        emit('success', resultData)
        handleClose()
      } catch (error) {
        ElMessage.error('操作失败')
      } finally {
        loading.value = false
      }
    }

    // 根据教师ID获取教师姓名
    const getTeacherName = (teacherId) => {
      const teacherMap = {
        '1': '张老师',
        '2': '李老师',
        '3': '王老师',
        '4': '赵老师'
      }
      return teacherMap[teacherId] || ''
    }

    // 根据班级ID获取班级名称
    const getClassName = (classId) => {
      const classMap = {
        'C001': '高一(1)班',
        'C002': '高一(2)班',
        'C003': '高一(3)班'
      }
      return classMap[classId] || ''
    }

    // 监听数据变化 - 放在函数定义之后！
    watch(() => props.data, (newData) => {
      if (newData) {
        Object.assign(formData, newData)
      } else {
        resetForm() // 现在 resetForm 已经定义了
      }
    }, { immediate: true })

    return {
      formRef,
      loading,
      formData,
      formRules,
      dialogVisible,
      formTitle,
      handleClose,
      handleSubmit
    }
  }
}
</script>