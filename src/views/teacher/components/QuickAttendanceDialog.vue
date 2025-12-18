<template>
  <el-dialog
    v-model="visible"
    title="快速考勤"
    width="600px"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      class="quick-attendance-form"
    >
      <el-form-item label="考勤日期" prop="date">
        <el-date-picker
          v-model="formData.date"
          type="date"
          placeholder="请选择考勤日期"
          :disabled="true"
          style="width: 100%"
        />
      </el-form-item>
      
      <el-form-item label="考勤时段" prop="timeSlot">
        <el-radio-group v-model="formData.timeSlot">
          <el-radio label="morning">上午</el-radio>
          <el-radio label="afternoon">下午</el-radio>
          <el-radio label="all-day">全天</el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item label="考勤状态" prop="status">
        <el-select
          v-model="formData.status"
          placeholder="请选择考勤状态"
          style="width: 100%"
        >
          <el-option label="正常" value="present" />
          <el-option label="迟到" value="late" />
          <el-option label="早退" value="early" />
          <el-option label="请假" value="leave" />
          <el-option label="缺勤" value="absent" />
        </el-select>
      </el-form-item>
      
      <el-form-item v-if="formData.status === 'late'" label="迟到时间">
        <el-time-picker
          v-model="formData.lateTime"
          placeholder="请选择迟到时间"
          style="width: 100%"
          format="HH:mm"
        />
      </el-form-item>
      
      <el-form-item v-if="formData.status === 'early'" label="早退时间">
        <el-time-picker
          v-model="formData.earlyTime"
          placeholder="请选择早退时间"
          style="width: 100%"
          format="HH:mm"
        />
      </el-form-item>
      
      <el-form-item label="备注说明">
        <el-input
          v-model="formData.remark"
          type="textarea"
          placeholder="请输入备注说明"
          :rows="3"
        />
      </el-form-item>
      
      <el-form-item label="适用范围">
        <el-checkbox-group v-model="formData.applyTo">
          <el-checkbox label="selected">仅选中的学生</el-checkbox>
          <el-checkbox label="all">全班学生</el-checkbox>
          <el-checkbox label="absent">仅未考勤学生</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">
          确认登记
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'QuickAttendanceDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    classInfo: {
      type: Object,
      default: () => ({})
    }
  },
  emits: ['update:modelValue', 'confirm'],
  setup(props, { emit }) {
    const visible = ref(false)
    const loading = ref(false)
    const formRef = ref(null)
    
    // 表单数据
    const formData = reactive({
      date: new Date(),
      timeSlot: 'all-day',
      status: 'present',
      lateTime: null,
      earlyTime: null,
      remark: '',
      applyTo: ['selected']
    })
    
    // 表单验证规则
    const formRules = {
      timeSlot: [
        { required: true, message: '请选择考勤时段', trigger: 'change' }
      ],
      status: [
        { required: true, message: '请选择考勤状态', trigger: 'change' }
      ]
    }
    
    // 监听props变化
    watch(() => props.modelValue, (newVal) => {
      visible.value = newVal
    })
    
    // 监听visible变化
    watch(visible, (newVal) => {
      if (!newVal) {
        emit('update:modelValue', false)
      }
    })
    
    // 关闭对话框时的清理
    const handleClosed = () => {
      // 重置表单
      Object.assign(formData, {
        date: new Date(),
        timeSlot: 'all-day',
        status: 'present',
        lateTime: null,
        earlyTime: null,
        remark: '',
        applyTo: ['selected']
      })
      
      if (formRef.value) {
        formRef.value.clearValidate()
      }
    }
    
    // 确认登记
    const handleConfirm = async () => {
      if (!formRef.value) return
      
      try {
        // 验证表单
        await formRef.value.validate()
        
        loading.value = true
        
        // 构建考勤数据
        const attendanceData = {
          ...formData,
          date: formData.date.toISOString().split('T')[0],
          classId: props.classInfo.id,
          className: props.classInfo.className,
          lateTime: formData.lateTime ? formData.lateTime.toTimeString().slice(0, 5) : null,
          earlyTime: formData.earlyTime ? formData.earlyTime.toTimeString().slice(0, 5) : null
        }
        
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 800))
        
        ElMessage.success('考勤登记成功')
        
        // 通知父组件
        emit('confirm', attendanceData)
        
        // 关闭对话框
        visible.value = false
        
      } catch (error) {
        if (error && error.fields) {
          ElMessage.warning('请填写完整信息')
        } else {
          console.error('考勤登记失败:', error)
          ElMessage.error('考勤登记失败')
        }
      } finally {
        loading.value = false
      }
    }
    
    // 取消
    const handleCancel = () => {
      visible.value = false
    }
    
    return {
      visible,
      loading,
      formRef,
      formData,
      formRules,
      handleClosed,
      handleConfirm,
      handleCancel
    }
  }
}
</script>

<style scoped>
.quick-attendance-form {
  padding: 10px 20px 0 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>