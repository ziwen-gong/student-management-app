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
      <el-form-item label="工号" prop="teacherId">
        <el-input
          v-model="formData.teacherId"
          placeholder="请输入工号"
          :disabled="mode === 'edit'"
        />
      </el-form-item>

      <el-form-item label="姓名" prop="name">
        <el-input
          v-model="formData.name"
          placeholder="请输入教师姓名"
        />
      </el-form-item>

      <el-form-item label="性别" prop="gender">
        <el-radio-group v-model="formData.gender">
          <el-radio label="M">男</el-radio>
          <el-radio label="F">女</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="角色" prop="role">
        <el-select
          v-model="formData.role"
          placeholder="请选择角色"
          style="width: 100%"
        >
          <el-option label="班主任" value="teacher" />
          <el-option label="科任老师" value="subject_teacher" />
          <el-option label="教务人员" value="admin" />
        </el-select>
      </el-form-item>

      <el-form-item label="任教科目" prop="subject">
        <el-input
          v-model="formData.subject"
          placeholder="请输入任教科目"
        />
      </el-form-item>

      <el-form-item label="负责班级" prop="className">
        <el-input
          v-model="formData.className"
          placeholder="请输入负责班级，多个班级用逗号分隔"
        />
      </el-form-item>

      <el-form-item label="联系电话" prop="contactPhone">
        <el-input
          v-model="formData.contactPhone"
          placeholder="请输入联系电话"
        />
      </el-form-item>

      <el-form-item label="邮箱" prop="email">
        <el-input
          v-model="formData.email"
          placeholder="请输入邮箱"
        />
      </el-form-item>

      <el-form-item label="入职日期" prop="hireDate">
        <el-date-picker
          v-model="formData.hireDate"
          type="date"
          placeholder="选择入职日期"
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
  name: 'TeacherFormDialog',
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
      teacherId: '',
      name: '',
      gender: 'M',
      role: 'teacher',
      subject: '',
      className: '',
      contactPhone: '',
      email: '',
      hireDate: ''
    })

    // 表单验证规则
    const formRules = {
      teacherId: [
        { required: true, message: '请输入工号', trigger: 'blur' }
      ],
      name: [
        { required: true, message: '请输入教师姓名', trigger: 'blur' }
      ],
      gender: [
        { required: true, message: '请选择性别', trigger: 'change' }
      ],
      role: [
        { required: true, message: '请选择角色', trigger: 'change' }
      ],
      contactPhone: [
        { required: true, message: '请输入联系电话', trigger: 'blur' }
      ],
      email: [
        { required: true, message: '请输入邮箱', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
      ],
      hireDate: [
        { required: true, message: '请选择入职日期', trigger: 'change' }
      ]
    }

    // 重置表单 - 先定义这个函数！
    const resetForm = () => {
      Object.assign(formData, {
        teacherId: '',
        name: '',
        gender: 'M',
        role: 'teacher',
        subject: '',
        className: '',
        contactPhone: '',
        email: '',
        hireDate: ''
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
      return props.mode === 'create' ? '新增教师' : '编辑教师信息'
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

        const resultData = { 
          ...formData,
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