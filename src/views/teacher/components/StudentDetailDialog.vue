<template>
  <el-dialog
    v-model="dialogVisible"
    title="学生详细信息"
    width="700px"
  >
    <div class="student-detail" v-if="student">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="学号">{{ student.studentId }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ student.name }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ student.gender === 'M' ? '男' : '女' }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ student.className }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ student.contactPhone }}</el-descriptions-item>
        <el-descriptions-item label="入学日期">{{ student.enrollmentDate }}</el-descriptions-item>
        <el-descriptions-item label="家长姓名">{{ student.parentName }}</el-descriptions-item>
        <el-descriptions-item label="家长电话">{{ student.parentPhone }}</el-descriptions-item>
        <el-descriptions-item label="家庭地址" :span="2">{{ student.homeAddress }}</el-descriptions-item>
        <el-descriptions-item label="出勤率">
          <el-tag :type="getAttendanceType(student.attendanceRate)">
            {{ student.attendanceRate }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="最近成绩">
          <span :class="getScoreClass(student.recentScore)">
            {{ student.recentScore || '暂无' }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="奖励次数">
          <el-tag type="success">{{ student.rewardCount }} 次</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处分次数">
          <el-tag type="danger">{{ student.punishmentCount }} 次</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <template #footer>
      <el-button @click="dialogVisible = false">关闭</el-button>
      <el-button type="primary" @click="handleContactParent" v-if="student">
        联系家长
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { computed } from 'vue'
import { ElMessageBox } from 'element-plus'

export default {
  name: 'StudentDetailDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    student: {
      type: Object,
      default: null
    }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const dialogVisible = computed({
      get: () => props.modelValue,
      set: (value) => emit('update:modelValue', value)
    })

    const getAttendanceType = (rate) => {
      const num = parseInt(rate)
      if (num >= 95) return 'success'
      if (num >= 90) return 'warning'
      return 'danger'
    }

    const getScoreClass = (score) => {
      if (!score) return ''
      const num = parseInt(score)
      if (num >= 90) return 'score-excellent'
      if (num >= 80) return 'score-good'
      if (num >= 60) return 'score-pass'
      return 'score-fail'
    }

    const handleContactParent = () => {
      if (!props.student) return
      
      ElMessageBox.confirm(
        `确定要联系 ${props.student.name} 的家长 ${props.student.parentName} 吗？\n联系电话: ${props.student.parentPhone}`,
        '联系家长',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'info'
        }
      ).then(() => {
        // 这里可以集成电话或消息系统
        console.log(`联系家长: ${props.student.parentName}, 电话: ${props.student.parentPhone}`)
      })
    }

    return {
      dialogVisible,
      getAttendanceType,
      getScoreClass,
      handleContactParent
    }
  }
}
</script>

<style scoped>
.student-detail {
  padding: 10px 0;
}

.score-excellent {
  color: #67C23A;
  font-weight: bold;
}

.score-good {
  color: #409EFF;
  font-weight: bold;
}

.score-pass {
  color: #E6A23C;
}

.score-fail {
  color: #F56C6C;
  font-weight: bold;
}
</style>