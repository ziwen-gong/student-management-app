<template>
  <el-dialog
    v-model="dialogVisible"
    title="编辑学生信息"
    width="500px"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="联系电话" prop="contactPhone">
        <el-input
          v-model="formData.contactPhone"
          placeholder="请输入联系电话"
        />
      </el-form-item>

      <el-form-item label="家长姓名" prop="parentName">
        <el-input
          v-model="formData.parentName"
          placeholder="请输入家长姓名"
        />
      </el-form-item>

      <el-form-item label="家长电话" prop="parentPhone">
        <el-input
          v-model="formData.parentPhone"
          placeholder="请输入家长电话"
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
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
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
  name: 'StudentEditDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    data: {
      type: Object,
      default: null
    }
  },
  emits: ['update:modelValue', 'success'],
  setup(props, { emit }) {
    const formRef = ref()
    const loading = ref(false)

    const formData = reactive({
      contactPhone: '',
      parentName: '',
      parentPhone: '',
      homeAddress: ''
    })

    const formRules = {
      contactPhone: [
        { required: true, message: '请输入联系电话', trigger: 'blur' }
      ],
      parentName: [
        { required: true, message: '请输入家长姓名', trigger: 'blur' }
      ],
      parentPhone: [
        { required: true, message: '请输入家长电话', trigger: 'blur' }
      ]
    }

    const dialogVisible = computed({
      get: () => props.modelValue,
      set: (value) => emit('update:modelValue', value)
    })

    const resetForm = () => {
      Object.assign(formData, {
        contactPhone: '',
        parentName: '',
        parentPhone: '',
        homeAddress: ''
      })
      if (formRef.value) {
        formRef.value.clearValidate()
      }
    }

    const handleSubmit = async () => {
      if (!formRef.value) return

      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        loading.value = true

        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 500))

        const resultData = {
          ...props.data,
          ...formData
        }

        emit('success', resultData)
        dialogVisible.value = false
      } catch (error) {
        ElMessage.error('更新失败')
      } finally {
        loading.value = false
      }
    }

    watch(() => props.data, (newData) => {
      if (newData) {
        Object.assign(formData, {
          contactPhone: newData.contactPhone || '',
          parentName: newData.parentName || '',
          parentPhone: newData.parentPhone || '',
          homeAddress: newData.homeAddress || ''
        })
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
      handleSubmit
    }
  }
}
</script>