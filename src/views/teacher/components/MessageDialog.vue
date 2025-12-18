<template>
  <el-dialog
    v-model="visible"
    title="发送消息"
    width="600px"
    destroy-on-close
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="80px"
    >
      <el-form-item label="消息标题" prop="title">
        <el-input
          v-model="formData.title"
          placeholder="请输入消息标题"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="接收方" prop="receiverType">
        <el-radio-group v-model="formData.receiverType">
          <el-radio label="class">全部家长</el-radio>
          <el-radio label="selected">选择家长</el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item v-if="formData.receiverType === 'selected'" prop="selectedParents">
        <el-select
          v-model="formData.selectedParents"
          multiple
          filterable
          placeholder="请选择家长"
          style="width: 100%"
        >
          <el-option
            v-for="parent in parentList"
            :key="parent.id"
            :label="`${parent.studentName} - ${parent.name}`"
            :value="parent.id"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="消息类型" prop="type">
        <el-select
          v-model="formData.type"
          placeholder="请选择消息类型"
          style="width: 100%"
        >
          <el-option label="通知" value="notice" />
          <el-option label="提醒" value="reminder" />
          <el-option label="作业" value="homework" />
          <el-option label="活动" value="activity" />
          <el-option label="其他" value="other" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="消息内容" prop="content">
        <el-input
          v-model="formData.content"
          type="textarea"
          :rows="6"
          placeholder="请输入消息内容"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
      
      <!-- 移除文件上传部分 -->
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          发送消息
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  parentList: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'send'])

const visible = ref(false)
const formRef = ref(null)
const submitting = ref(false)

// 表单数据（简化版）
const formData = reactive({
  title: '',
  receiverType: 'class',
  selectedParents: [],
  type: 'notice',
  content: ''
})

// 表单验证规则
const formRules = {
  title: [
    { required: true, message: '请输入消息标题', trigger: 'blur' },
    { min: 2, max: 50, message: '标题长度在2到50个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入消息内容', trigger: 'blur' },
    { min: 5, max: 500, message: '内容长度在5到500个字符', trigger: 'blur' }
  ],
  selectedParents: [
    { 
      validator: (rule, value, callback) => {
        if (formData.receiverType === 'selected' && (!value || value.length === 0)) {
          callback(new Error('请选择至少一个家长'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

// 监听 visible 变化
watch(() => props.modelValue, (val) => {
  visible.value = val
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 事件处理
const handleClose = () => {
  resetForm()
}

const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  // 重置表单数据
  Object.assign(formData, {
    title: '',
    receiverType: 'class',
    selectedParents: [],
    type: 'notice',
    content: ''
  })
}

// 准备发送的数据
const prepareMessageData = () => {
  // 获取接收方姓名
  let receiverNames = []
  let studentCount = 0
  
  if (formData.receiverType === 'class') {
    // 获取班级学生总数（这里用模拟数据）
    studentCount = 45 // 模拟数据
    receiverNames = ['全部家长']
  } else {
    // 获取选中的家长对应的学生姓名
    receiverNames = formData.selectedParents.map(id => {
      const parent = props.parentList.find(p => p.id === id)
      return parent ? parent.studentName : ''
    }).filter(name => name)
    studentCount = receiverNames.length
  }

  return {
    id: 'M' + Date.now(), // 生成模拟ID
    title: formData.title,
    type: formData.type,
    content: formData.content,
    receiverType: formData.receiverType,
    receiverNames: receiverNames,
    studentCount: studentCount,
    senderName: '张老师', // 模拟发送人
    sendTime: new Date().toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).replace('/', '-').replace('/', '-'),
    readCount: 0,
    totalReceivers: studentCount,
    status: 'sent'
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    // 验证表单
    await formRef.value.validate()
    
    submitting.value = true
    
    // 模拟发送过程
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // 准备数据
    const messageData = prepareMessageData()
    
    // 触发发送事件
    emit('send', messageData)
    
    // 关闭对话框
    visible.value = false
    
    // 显示成功消息
    ElMessage.success('消息发送成功（演示）')
    
    // 重置表单
    resetForm()
    
  } catch (error) {
    if (error.errors) {
      ElMessage.error('请检查表单填写是否正确')
    }
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>