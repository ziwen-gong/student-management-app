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
      <el-form-item label="学号" prop="studentId">
        <el-input
          v-model="formData.studentId"
          placeholder="请输入学号"
          :disabled="mode === 'edit'"
        />
      </el-form-item>

      <el-form-item label="姓名" prop="name">
        <el-input
          v-model="formData.name"
          placeholder="请输入学生姓名"
        />
      </el-form-item>

      <el-form-item label="性别" prop="gender">
        <el-radio-group v-model="formData.gender">
          <el-radio label="M">男</el-radio>
          <el-radio label="F">女</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="班级" prop="classId">
        <el-select
          v-model="formData.classId"
          placeholder="请选择班级"
          style="width: 100%"
        >
          <el-option label="高一(1)班" value="C001" />
          <el-option label="高一(2)班" value="C002" />
          <el-option label="高一(3)班" value="C003" />
        </el-select>
      </el-form-item>

      <el-form-item label="联系电话" prop="contactPhone">
        <el-input
          v-model="formData.contactPhone"
          placeholder="请输入联系电话"
        />
      </el-form-item>

      <el-form-item label="家庭地址" prop="homeAddress">
        <el-input
          v-model="formData.homeAddress"
          type="textarea"
          :rows="2"
          placeholder="请输入家庭地址"
        />
      </el-form-item>

      <el-form-item label="入学日期" prop="enrollmentDate">
        <el-date-picker
          v-model="formData.enrollmentDate"
          type="date"
          placeholder="选择入学日期"
          style="width: 100%"
          value-format="YYYY-MM-DD"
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
  name: 'StudentFormDialog',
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
      studentId: '',
      name: '',
      gender: 'M',
      classId: '',
      contactPhone: '',
      homeAddress: '',
      enrollmentDate: ''
    })

    // 表单验证规则
    const formRules = {
      studentId: [
        { required: true, message: '请输入学号', trigger: 'blur' }
      ],
      name: [
        { required: true, message: '请输入学生姓名', trigger: 'blur' }
      ],
      gender: [
        { required: true, message: '请选择性别', trigger: 'change' }
      ],
      classId: [
        { required: true, message: '请选择班级', trigger: 'change' }
      ],
      contactPhone: [
        { required: true, message: '请输入联系电话', trigger: 'blur' },
        { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的11位手机号码', trigger: 'blur' }
      ],
      enrollmentDate: [
        { required: true, message: '请选择入学日期', trigger: 'change' }
      ]
    }

    // 重置表单 - 先定义这个函数！
    const resetForm = () => {
      Object.assign(formData, {
        studentId: '',
        name: '',
        gender: 'M',
        classId: '',
        contactPhone: '',
        homeAddress: '',
        enrollmentDate: ''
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
      return props.mode === 'create' ? '新增学生' : '编辑学生信息'
    })

    // 根据班级ID获取班级名称
    const getClassName = (classId) => {
      const classMap = {
        'C001': '高一(1)班',
        'C002': '高一(2)班', 
        'C003': '高一(3)班'
      }
      return classMap[classId] || ''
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

        const resultData = { ...formData }
        if (props.mode === 'create') {
          resultData.id = Date.now().toString()
          resultData.status = 'ACTIVE'
          resultData.className = getClassName(formData.classId)
        }

        emit('success', resultData)
        handleClose()
      } catch (error) {
        ElMessage.error('操作失败')
      } finally {
        loading.value = false
      }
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