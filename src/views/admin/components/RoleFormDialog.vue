<template>
  <el-dialog
    v-model="dialogVisible"
    :title="formTitle"
    width="800px"
    :before-close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="角色代码" prop="roleCode">
            <el-input
              v-model="formData.roleCode"
              placeholder="请输入角色代码"
              :disabled="mode === 'edit'"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="角色名称" prop="roleName">
            <el-input
              v-model="formData.roleName"
              placeholder="请输入角色名称"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="角色描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入角色描述"
        />
      </el-form-item>

      <el-form-item label="权限配置" prop="permissions">
        <PermissionTree
          v-model="formData.permissions"
          :permission-tree="permissionTree"
        />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio label="ACTIVE">启用</el-radio>
          <el-radio label="INACTIVE">禁用</el-radio>
        </el-radio-group>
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
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import PermissionTree from './PermissionTree.vue'
import { mockRoleAPI } from '@/api/role'

export default {
  name: 'RoleFormDialog',
  components: {
    PermissionTree
  },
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
    const permissionTree = ref([])

    // 表单数据
    const formData = reactive({
      roleCode: '',
      roleName: '',
      description: '',
      permissions: [],
      status: 'ACTIVE'
    })

    // 表单验证规则
    const formRules = {
      roleCode: [
        { required: true, message: '请输入角色代码', trigger: 'blur' },
        { pattern: /^[a-zA-Z_][a-zA-Z0-9_]*$/, message: '角色代码只能包含字母、数字和下划线，且不能以数字开头', trigger: 'blur' }
      ],
      roleName: [
        { required: true, message: '请输入角色名称', trigger: 'blur' }
      ],
      description: [
        { required: true, message: '请输入角色描述', trigger: 'blur' }
      ],
      permissions: [
        { required: true, message: '请至少选择一个权限', trigger: 'change' }
      ],
      status: [
        { required: true, message: '请选择状态', trigger: 'change' }
      ]
    }

    // 加载权限树数据
    const loadPermissionTree = async () => {
      try {
        const data = await mockRoleAPI.getPermissionTree()
        permissionTree.value = data
      } catch (error) {
        ElMessage.error('加载权限数据失败')
      }
    }

    // 重置表单
    const resetForm = () => {
      Object.assign(formData, {
        roleCode: '',
        roleName: '',
        description: '',
        permissions: [],
        status: 'ACTIVE'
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
      return props.mode === 'create' ? '新增角色' : '编辑角色信息'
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

        let resultData
        if (props.mode === 'create') {
          resultData = await mockRoleAPI.createRole(formData)
        } else {
          resultData = await mockRoleAPI.updateRole(props.data.id, formData)
        }

        emit('success', resultData)
        handleClose()
        ElMessage.success(props.mode === 'create' ? '新增角色成功' : '更新角色成功')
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

    onMounted(() => {
      loadPermissionTree()
    })

    return {
      formRef,
      loading,
      formData,
      formRules,
      permissionTree,
      dialogVisible,
      formTitle,
      handleClose,
      handleSubmit
    }
  }
}
</script>

<style scoped>
:deep(.el-form-item__content) {
  line-height: normal;
}
</style>