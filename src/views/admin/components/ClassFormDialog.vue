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
      <el-form-item label="班级代码" prop="classCode">
        <el-input
          v-model="formData.classCode"
          placeholder="请输入班级代码"
          :disabled="mode === 'edit'"
        />
      </el-form-item>

      <el-form-item label="班级名称" prop="className">
        <el-input
          v-model="formData.className"
          placeholder="请输入班级名称"
        />
      </el-form-item>

      <el-form-item label="年级" prop="grade">
        <el-select
          v-model="formData.grade"
          placeholder="请选择年级"
          style="width: 100%"
        >
          <el-option label="高一" value="高一" />
          <el-option label="高二" value="高二" />
          <el-option label="高三" value="高三" />
        </el-select>
      </el-form-item>

      <el-form-item label="班主任" prop="classTeacherId">
        <el-select
          v-model="formData.classTeacherId"
          placeholder="请选择班主任"
          style="width: 100%"
        >
          <el-option label="张老师" value="1" />
          <el-option label="李老师" value="2" />
          <el-option label="王老师" value="3" />
          <el-option label="赵老师" value="4" />
        </el-select>
      </el-form-item>

      <el-form-item label="最大人数" prop="maxStudents">
        <el-input-number
          v-model="formData.maxStudents"
          :min="20"
          :max="60"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="教室位置" prop="classroom">
        <el-input
          v-model="formData.classroom"
          placeholder="请输入教室位置"
        />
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

      <el-form-item label="班级描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入班级描述"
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
  name: 'ClassFormDialog',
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
      classCode: '',
      className: '',
      grade: '高一',
      classTeacherId: '',
      maxStudents: 50,
      classroom: '',
      semester: '2024-2025-1',
      description: ''
    })

    // 表单验证规则
    const formRules = {
      classCode: [
        { required: true, message: '请输入班级代码', trigger: 'blur' }
      ],
      className: [
        { required: true, message: '请输入班级名称', trigger: 'blur' }
      ],
      grade: [
        { required: true, message: '请选择年级', trigger: 'change' }
      ],
      classTeacherId: [
        { required: true, message: '请选择班主任', trigger: 'change' }
      ],
      maxStudents: [
        { required: true, message: '请输入最大人数', trigger: 'change' }
      ],
      classroom: [
        { required: true, message: '请输入教室位置', trigger: 'blur' }
      ],
      semester: [
        { required: true, message: '请选择学期', trigger: 'change' }
      ]
    }

    // 重置表单
    const resetForm = () => {
      Object.assign(formData, {
        classCode: '',
        className: '',
        grade: '高一',
        classTeacherId: '',
        maxStudents: 50,
        classroom: '',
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
      return props.mode === 'create' ? '新增班级' : '编辑班级信息'
    })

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

        const resultData = { 
          ...formData,
          classTeacherName: getTeacherName(formData.classTeacherId),
          studentCount: 0, // 新增班级时学生数为0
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

    // 监听数据变化
    watch(() => props.data, (newData) => {
      if (newData) {
        Object.assign(formData, newData)
      } else {
        resetForm()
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