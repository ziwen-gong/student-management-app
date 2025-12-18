<template>
  <el-dialog
    v-model="visible"
    :title="formData.id ? '编辑模板' : '新建模板'"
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
      <el-form-item label="模板标题" prop="title">
        <el-input
          v-model="formData.title"
          placeholder="请输入模板标题"
          maxlength="30"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="模板类型" prop="type">
        <el-select
          v-model="formData.type"
          placeholder="请选择模板类型"
          style="width: 100%"
        >
          <el-option label="通知" value="notice" />
          <el-option label="作业提醒" value="homework" />
          <el-option label="活动通知" value="activity" />
          <el-option label="考试提醒" value="exam" />
          <el-option label="家长会" value="meeting" />
          <el-option label="其他" value="other" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="模板描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="2"
          placeholder="请输入模板描述"
          maxlength="100"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="模板内容" prop="content">
        <el-input
          v-model="formData.content"
          type="textarea"
          :rows="6"
          placeholder="请输入模板内容，可使用以下变量：\n{{studentName}} - 学生姓名\n{{className}} - 班级名称\n{{teacherName}} - 教师姓名\n{{date}} - 当前日期"
          maxlength="1000"
          show-word-limit
          resize="none"
        />
      </el-form-item>
      
      <el-form-item label="使用变量">
        <div class="variable-tips">
          <el-tag
            v-for="variable in variables"
            :key="variable.name"
            size="small"
            class="variable-tag"
            @click="insertVariable(variable)"
          >
            {{ variable.name }}
          </el-tag>
        </div>
      </el-form-item>
      
      <el-form-item label="预览">
        <div class="preview-content">
          <h4 class="preview-title">{{ formData.title || '预览标题' }}</h4>
          <p class="preview-text">{{ formatPreview(formData.content) }}</p>
          <div class="preview-footer">
            <span class="preview-time">发送时间：{{ formatDate(new Date()) }}</span>
          </div>
        </div>
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleSave" 
          :loading="submitting"
        >
          {{ formData.id ? '更新模板' : '创建模板' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'TemplateDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    templateData: {
      type: Object,
      default: () => null
    }
  },
  emits: ['update:modelValue', 'save'],
  setup(props, { emit }) {
    const visible = ref(false)
    const formRef = ref(null)
    const submitting = ref(false)

    // 表单数据
    const formData = reactive({
      id: '',
      title: '',
      type: 'notice',
      description: '',
      content: ''
    })

    // 表单验证规则
    const formRules = {
      title: [
        { required: true, message: '请输入模板标题', trigger: 'blur' },
        { min: 2, max: 30, message: '标题长度在2到30个字符', trigger: 'blur' }
      ],
      type: [
        { required: true, message: '请选择模板类型', trigger: 'change' }
      ],
      description: [
        { required: true, message: '请输入模板描述', trigger: 'blur' },
        { min: 5, max: 100, message: '描述长度在5到100个字符', trigger: 'blur' }
      ],
      content: [
        { required: true, message: '请输入模板内容', trigger: 'blur' },
        { min: 10, max: 1000, message: '内容长度在10到1000个字符', trigger: 'blur' }
      ]
    }

    // 可用变量
    const variables = [
      { name: '{{studentName}}', desc: '学生姓名' },
      { name: '{{className}}', desc: '班级名称' },
      { name: '{{teacherName}}', desc: '教师姓名' },
      { name: '{{date}}', desc: '当前日期' },
      { name: '{{time}}', desc: '当前时间' },
      { name: '{{subject}}', desc: '科目名称' },
      { name: '{{score}}', desc: '成绩' },
      { name: '{{rank}}', desc: '排名' }
    ]

    // 监听props变化
    watch(() => props.modelValue, (val) => {
      visible.value = val
      if (val) {
        initFormData()
      }
    })

    watch(() => props.templateData, (val) => {
      if (val) {
        Object.assign(formData, val)
      }
    })

    // 监听visible变化更新给父组件
    watch(visible, (val) => {
      emit('update:modelValue', val)
    })

    // 工具函数
    const formatDate = (date) => {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    const formatPreview = (content) => {
      if (!content) return ''
      return content
        .replace(/\{\{studentName\}\}/g, '张三')
        .replace(/\{\{className\}\}/g, '高一(1)班')
        .replace(/\{\{teacherName\}\}/g, '张老师')
        .replace(/\{\{date\}\}/g, formatDate(new Date()))
        .replace(/\{\{time\}\}/g, '下午3:00')
    }

    // 初始化表单数据
    const initFormData = () => {
      if (props.templateData) {
        Object.assign(formData, props.templateData)
      } else {
        formData.id = ''
        formData.title = ''
        formData.type = 'notice'
        formData.description = ''
        formData.content = ''
      }
    }

    // 插入变量
    const insertVariable = (variable) => {
      const textarea = document.querySelector('.el-textarea__inner')
      if (textarea) {
        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const newContent = formData.content.substring(0, start) + 
                          variable.name + 
                          formData.content.substring(end)
        
        formData.content = newContent
        
        // 设置光标位置
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + variable.name.length
          textarea.focus()
        }, 0)
      }
    }

    // 事件处理
    const handleClose = () => {
      if (formRef.value) {
        formRef.value.resetFields()
      }
    }

    const handleSave = async () => {
      if (!formRef.value) return
      
      try {
        await formRef.value.validate()
        
        submitting.value = true
        
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const saveData = { ...formData }
        if (!saveData.id) {
          delete saveData.id
        }
        
        emit('save', saveData)
        visible.value = false
        ElMessage.success(formData.id ? '模板更新成功' : '模板创建成功')
      } catch (error) {
        if (error instanceof Error) {
          ElMessage.error(error.message)
        }
      } finally {
        submitting.value = false
      }
    }

    return {
      visible,
      formRef,
      submitting,
      formData,
      formRules,
      variables,
      formatDate,
      formatPreview,
      insertVariable,
      handleClose,
      handleSave
    }
  }
}
</script>

<style scoped>
.variable-tips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.variable-tag {
  cursor: pointer;
  user-select: none;
}

.variable-tag:hover {
  background-color: #409EFF;
  color: white;
}

.preview-content {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.preview-title {
  margin: 0 0 12px 0;
  color: #333;
  font-size: 16px;
  font-weight: bold;
}

.preview-text {
  margin: 0;
  line-height: 1.6;
  color: #555;
  white-space: pre-line;
}

.preview-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #ddd;
}

.preview-time {
  color: #888;
  font-size: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>