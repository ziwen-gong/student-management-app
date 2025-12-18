<template>
  <div class="class-attendance">
    <el-card>
      <template #header>
        <div class="card-header">
          <span class="title">课堂考勤</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleQuickAttendance">
              <el-icon><User /></el-icon>
              快速点名
            </el-button>
            <el-button @click="handleExport">
              <el-icon><Download /></el-icon>
              导出记录
            </el-button>
          </div>
        </div>
      </template>

      <!-- 课程选择 -->
      <div class="course-filter">
        <el-select
          v-model="selectedCourseId"
          placeholder="请选择课程"
          @change="handleCourseChange"
          style="width: 200px; margin-right: 16px"
        >
          <el-option 
            v-for="course in availableCourses" 
            :key="course.id"
            :label="course.name"
            :value="course.id"
          />
        </el-select>
        <el-select
          v-model="selectedClassId"
          placeholder="请选择班级"
          @change="handleClassChange"
          style="width: 200px; margin-right: 16px"
          :disabled="!selectedCourseId"
        >
          <el-option 
            v-for="classItem in availableClasses" 
            :key="classItem.id"
            :label="classItem.name"
            :value="classItem.id"
          />
        </el-select>
        <el-button type="primary" @click="handleLoadAttendance" :disabled="!selectedClassId">
          <el-icon><Search /></el-icon>
          查询考勤
        </el-button>
      </div>

      <!-- 考勤记录表格 -->
      <div v-if="attendanceRecords.length > 0" class="attendance-table">
        <el-table
          :data="attendanceRecords"
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column prop="date" label="日期" width="120" />
          <el-table-column prop="courseName" label="课程" width="120" />
          <el-table-column prop="className" label="班级" width="120" />
          <el-table-column label="上课时间" width="150">
            <template #default="scope">
              <div>{{ scope.row.startTime }} - {{ scope.row.endTime }}</div>
              <div style="color: #999; font-size: 12px">{{ scope.row.week }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="totalStudents" label="应到" width="80" align="center" />
          <el-table-column prop="presentCount" label="实到" width="80" align="center">
            <template #default="scope">
              <span style="color: #67C23A">{{ scope.row.presentCount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="absentCount" label="缺勤" width="80" align="center">
            <template #default="scope">
              <span style="color: #F56C6C">{{ scope.row.absentCount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="lateCount" label="迟到" width="80" align="center">
            <template #default="scope">
              <span style="color: #E6A23C">{{ scope.row.lateCount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="attendanceRate" label="出勤率" width="120" align="center">
            <template #default="scope">
              <el-progress 
                :percentage="parseFloat(scope.row.attendanceRate)" 
                :show-text="false" 
                :stroke-width="8"
                :color="getRateColor(scope.row.attendanceRate)"
              />
              <span style="font-size: 12px">{{ scope.row.attendanceRate }}%</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="scope">
              <el-button type="primary" link size="small" @click="handleViewDetail(scope.row)">
                详情
              </el-button>
              <el-button type="warning" link size="small" @click="handleEdit(scope.row)">
                编辑
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>

      <!-- 暂无数据提示 -->
      <div v-else-if="selectedClassId" class="empty-state">
        <el-empty description="暂无考勤记录，点击'快速点名'开始记录" />
      </div>
      <div v-else class="empty-state">
        <el-empty description="请先选择课程和班级" />
      </div>
    </el-card>

    <!-- 快速点名对话框 -->
    <QuickAttendanceDialog
      v-if="showQuickAttendanceDialog"
      :visible="showQuickAttendanceDialog"
      :course="currentCourseForAttendance"
      @close="showQuickAttendanceDialog = false"
      @success="handleAttendanceSuccess"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { User, Download, Search } from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const selectedCourseId = ref('')
const selectedClassId = ref('')
const attendanceRecords = ref([])
const total = ref(0)
const showQuickAttendanceDialog = ref(false)
const currentCourseForAttendance = ref(null)

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10
})

// 可选课程和班级
const availableCourses = ref([
  { id: 'MATH', name: '数学' },
  { id: 'CHINESE', name: '语文' },
  { id: 'ENGLISH', name: '英语' }
])

const availableClasses = ref([
  { id: 'C001', name: '高一(1)班' },
  { id: 'C002', name: '高一(2)班' },
  { id: 'C003', name: '高一(3)班' }
])

// 模拟考勤记录数据
const mockRecords = [
  {
    id: 1,
    date: '2025-12-07',
    courseName: '数学',
    className: '高一(1)班',
    startTime: '08:00',
    endTime: '09:40',
    week: '周一',
    totalStudents: 45,
    presentCount: 43,
    absentCount: 1,
    lateCount: 1,
    attendanceRate: '95.6',
    status: 'completed'
  },
  {
    id: 2,
    date: '2025-12-06',
    courseName: '数学',
    className: '高一(2)班',
    startTime: '10:10',
    endTime: '11:50',
    week: '周一',
    totalStudents: 46,
    presentCount: 44,
    absentCount: 2,
    lateCount: 0,
    attendanceRate: '95.7',
    status: 'completed'
  },
  {
    id: 3,
    date: '2025-12-05',
    courseName: '数学',
    className: '高一(3)班',
    startTime: '14:00',
    endTime: '15:40',
    week: '周五',
    totalStudents: 44,
    presentCount: 41,
    absentCount: 2,
    lateCount: 1,
    attendanceRate: '93.2',
    status: 'completed'
  }
]

// 方法：获取出勤率颜色
const getRateColor = (rate) => {
  const num = parseFloat(rate)
  if (num >= 95) return '#67C23A'
  if (num >= 90) return '#409EFF'
  if (num >= 80) return '#E6A23C'
  return '#F56C6C'
}

// 方法：课程变化
const handleCourseChange = () => {
  selectedClassId.value = ''
  attendanceRecords.value = []
}

// 方法：班级变化
const handleClassChange = () => {
  if (selectedClassId.value) {
    loadAttendanceRecords()
  }
}

// 方法：加载考勤
const handleLoadAttendance = loadAttendanceRecords

// 方法：加载考勤记录
const loadAttendanceRecords = async () => {
  if (!selectedCourseId.value || !selectedClassId.value) {
    ElMessage.warning('请先选择课程和班级')
    return
  }

  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // 模拟分页
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize
    const endIndex = startIndex + pagination.pageSize
    
    attendanceRecords.value = [...mockRecords].slice(startIndex, endIndex)
    total.value = mockRecords.length
    
  } catch (error) {
    ElMessage.error('加载考勤记录失败')
  } finally {
    loading.value = false
  }
}

// 方法：快速点名
const handleQuickAttendance = () => {
  if (!selectedCourseId.value || !selectedClassId.value) {
    ElMessage.warning('请先选择课程和班级')
    return
  }
  
  const course = availableCourses.value.find(c => c.id === selectedCourseId.value)
  const classInfo = availableClasses.value.find(c => c.id === selectedClassId.value)
  
  if (course && classInfo) {
    currentCourseForAttendance.value = {
      ...course,
      className: classInfo.name
    }
    showQuickAttendanceDialog.value = true
  }
}

// 方法：点名成功
const handleAttendanceSuccess = (attendanceData) => {
  ElMessage.success('点名完成！')
  // 刷新列表
  loadAttendanceRecords()
}

// 方法：导出记录
const handleExport = () => {
  if (attendanceRecords.value.length === 0) {
    ElMessage.warning('没有数据可导出')
    return
  }
  
  ElMessage.info('导出功能开发中...')
}

// 方法：查看详情
const handleViewDetail = (record) => {
  ElMessage.info(`查看${record.className}考勤详情`)
}

// 方法：编辑
const handleEdit = (record) => {
  ElMessage.info(`编辑${record.className}考勤记录`)
}

// 方法：分页大小变化
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadAttendanceRecords()
}

// 方法：当前页变化
const handleCurrentChange = (page) => {
  pagination.currentPage = page
  loadAttendanceRecords()
}

// 初始化
onMounted(() => {
  // 默认选择第一个课程
  if (availableCourses.value.length > 0) {
    selectedCourseId.value = availableCourses.value[0].id
  }
})
</script>

<style scoped>
.class-attendance {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.title {
  font-size: 16px;
  font-weight: bold;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.course-filter {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.attendance-table {
  margin-top: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.empty-state {
  padding: 60px 0;
  text-align: center;
  color: #909399;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .course-filter {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>