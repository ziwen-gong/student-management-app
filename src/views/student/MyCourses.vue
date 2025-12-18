<template>
  <div class="my-courses-page">
    <!-- 页面标题和操作 -->
    <div class="page-header">
      <h2>我的课程</h2>
      <div class="header-actions">
        <el-button-group>
          <el-button 
            :type="activeTab === 'table' ? 'primary' : 'default'"
            @click="activeTab = 'table'"
          >
            <el-icon><Grid /></el-icon>
            列表视图
          </el-button>
          <el-button 
            :type="activeTab === 'calendar' ? 'primary' : 'default'"
            @click="activeTab = 'calendar'"
          >
            <el-icon><Calendar /></el-icon>
            课表视图
          </el-button>
          <el-button 
            :type="activeTab === 'week' ? 'primary' : 'default'"
            @click="activeTab = 'week'"
          >
            <el-icon><Date /></el-icon>
            周视图
          </el-button>
        </el-button-group>
        <div class="export-actions">
          <el-button @click="handleExportTimetable">
            <el-icon><Download /></el-icon>
            导出课表
          </el-button>
          <el-button type="primary" @click="handlePrint">
            <el-icon><Printer /></el-icon>
            打印
          </el-button>
        </div>
      </div>
    </div>

    <!-- 时间筛选 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="学期">
          <el-select 
            v-model="filterForm.semester" 
            placeholder="选择学期"
            style="width: 180px"
          >
            <el-option 
              v-for="semester in semesterOptions" 
              :key="semester.value"
              :label="semester.label"
              :value="semester.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="周次">
          <el-select 
            v-model="filterForm.week" 
            placeholder="选择周次"
            style="width: 180px"
          >
            <el-option 
              v-for="week in weekOptions" 
              :key="week.value"
              :label="week.label"
              :value="week.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 课程统计 -->
    <div class="course-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-item">
              <div class="stat-icon" style="color: #409EFF;">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stats.totalCourses }}</div>
                <div class="stat-label">总课程数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-item">
              <div class="stat-icon" style="color: #67C23A;">
                <el-icon><Check /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stats.todayCourses }}</div>
                <div class="stat-label">今日课程</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-item">
              <div class="stat-icon" style="color: #E6A23C;">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stats.weeklyHours }}</div>
                <div class="stat-label">周课时</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-item">
              <div class="stat-icon" style="color: #F56C6C;">
                <el-icon><Warning /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stats.conflictCourses }}</div>
                <div class="stat-label">冲突课程</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 列表视图 -->
    <div v-if="activeTab === 'table'" class="table-view">
      <el-card>
        <el-table 
          :data="courseList"
          stripe
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column prop="courseCode" label="课程代码" width="100" />
          <el-table-column prop="courseName" label="课程名称" width="150">
            <template #default="scope">
              <div class="course-name-cell">
                <span class="name">{{ scope.row.courseName }}</span>
                <el-tag 
                  v-if="scope.row.isRequired"
                  type="danger" 
                  size="small"
                >
                  必修
                </el-tag>
                <el-tag 
                  v-else 
                  type="success" 
                  size="small"
                >
                  选修
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="teacher" label="任课教师" width="120" />
          <el-table-column prop="classroom" label="教室" width="100" />
          <el-table-column label="上课时间" width="180">
            <template #default="scope">
              <div class="time-cell">
                <div class="weekday">{{ getWeekdayText(scope.row.weekday) }}</div>
                <div class="time">{{ scope.row.startTime }} - {{ scope.row.endTime }}</div>
                <div class="weeks">{{ scope.row.weeks }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="credit" label="学分" width="80" align="center" />
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="scope">
              <el-tag 
                :type="scope.row.status === 'IN_PROGRESS' ? 'success' : 'info'"
                size="small"
              >
                {{ scope.row.status === 'IN_PROGRESS' ? '进行中' : '已结束' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" align="center">
            <template #default="scope">
              <el-button 
                type="primary" 
                link 
                size="small"
                @click="handleViewCourseDetail(scope.row)"
              >
                详情
              </el-button>
              <el-button 
                type="info" 
                link 
                size="small"
                @click="handleViewCourseMaterials(scope.row)"
              >
                资料
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handlePageSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 课表视图 -->
    <div v-else-if="activeTab === 'calendar'" class="calendar-view">
      <el-card>
        <div class="timetable">
          <div class="timetable-header">
            <div class="time-header"></div>
            <div 
              v-for="day in weekDays" 
              :key="day.value"
              class="day-header"
              :class="{ 'today': isToday(day.value) }"
            >
              <div class="day-name">{{ day.name }}</div>
              <div class="day-date">{{ getDayDate(day.value) }}</div>
            </div>
          </div>
          
          <div class="timetable-body">
            <div 
              v-for="timeSlot in timeSlots" 
              :key="timeSlot.id"
              class="time-row"
            >
              <div class="time-cell">
                <div class="time-period">{{ timeSlot.period }}</div>
                <div class="time-range">{{ timeSlot.time }}</div>
              </div>
              
              <div 
                v-for="day in weekDays" 
                :key="`${day.value}-${timeSlot.id}`"
                class="course-cell"
              >
                <div 
                  v-for="course in getCourseAtTime(day.value, timeSlot.id)"
                  :key="course.id"
                  class="course-block"
                  :style="{ backgroundColor: course.color }"
                  @click="handleViewCourseDetail(course)"
                >
                  <div class="course-block-content">
                    <div class="course-name">{{ course.courseName }}</div>
                    <div class="course-details">
                      <span class="teacher">{{ course.teacher }}</span>
                      <span class="classroom">{{ course.classroom }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 周视图 -->
    <div v-else class="week-view">
      <el-card>
        <div class="week-calendar">
          <div class="week-header">
            <el-button icon="ArrowLeft" circle @click="handlePrevWeek" />
            <div class="week-title">
              第 {{ currentWeek }} 周 
              <span class="date-range">{{ getWeekDateRange() }}</span>
            </div>
            <el-button icon="ArrowRight" circle @click="handleNextWeek" />
            <el-button @click="handleCurrentWeek">本周</el-button>
          </div>
          
          <div class="week-grid">
            <div class="week-sidebar">
              <div class="sidebar-header">时间</div>
              <div 
                v-for="time in weekTimeSlots" 
                :key="time.id"
                class="sidebar-time"
              >
                {{ time }}
              </div>
            </div>
            
            <div 
              v-for="day in weekViewDays" 
              :key="day.value"
              class="week-day-column"
              :class="{ 'today': isToday(day.value) }"
            >
              <div class="day-header">
                <div class="day-name">{{ day.name }}</div>
                <div class="day-date">{{ getDayDate(day.value) }}</div>
              </div>
              
              <div class="day-content">
                <div 
                  v-for="time in weekTimeSlots" 
                  :key="`${day.value}-${time}`"
                  class="day-slot"
                  @click="handleAddNote(day.value, time)"
                >
                  <div 
                    v-for="course in getCourseAtTime(day.value, time)"
                    :key="course.id"
                    class="week-course"
                    :style="{ backgroundColor: course.color }"
                    @click.stop="handleViewCourseDetail(course)"
                  >
                    <div class="week-course-title">{{ course.courseName }}</div>
                    <div class="week-course-info">{{ course.classroom }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 课程详情对话框 -->
    <el-dialog
      v-model="courseDetailDialog.visible"
      :title="courseDetailDialog.title"
      width="600px"
    >
      <div v-if="courseDetailDialog.data" class="course-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="课程名称">
            {{ courseDetailDialog.data.courseName }}
          </el-descriptions-item>
          <el-descriptions-item label="课程代码">
            {{ courseDetailDialog.data.courseCode }}
          </el-descriptions-item>
          <el-descriptions-item label="任课教师">
            {{ courseDetailDialog.data.teacher }}
          </el-descriptions-item>
          <el-descriptions-item label="学分">
            {{ courseDetailDialog.data.credit }}
          </el-descriptions-item>
          <el-descriptions-item label="上课时间">
            {{ getWeekdayText(courseDetailDialog.data.weekday) }}
            {{ courseDetailDialog.data.startTime }} - {{ courseDetailDialog.data.endTime }}
          </el-descriptions-item>
          <el-descriptions-item label="上课周次">
            {{ courseDetailDialog.data.weeks }}
          </el-descriptions-item>
          <el-descriptions-item label="教室">
            {{ courseDetailDialog.data.classroom }}
          </el-descriptions-item>
          <el-descriptions-item label="课程类型">
            {{ courseDetailDialog.data.isRequired ? '必修课' : '选修课' }}
          </el-descriptions-item>
          <el-descriptions-item label="课程状态">
            <el-tag 
              :type="courseDetailDialog.data.status === 'IN_PROGRESS' ? 'success' : 'info'"
            >
              {{ courseDetailDialog.data.status === 'IN_PROGRESS' ? '进行中' : '已结束' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="course-description">
          <h4>课程简介</h4>
          <p>{{ courseDetailDialog.data.description || '暂无课程简介' }}</p>
        </div>
        
        <div class="course-materials" v-if="courseDetailDialog.data.materials && courseDetailDialog.data.materials.length > 0">
          <h4>课程资料</h4>
          <div class="materials-list">
            <div 
              v-for="material in courseDetailDialog.data.materials"
              :key="material.id"
              class="material-item"
            >
              <el-icon><Document /></el-icon>
              <span class="material-name">{{ material.name }}</span>
              <el-button type="primary" link size="small">下载</el-button>
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="courseDetailDialog.visible = false">关闭</el-button>
          <el-button type="primary" @click="handleViewCourseMaterials(courseDetailDialog.data)">
            查看课程资料
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Search,
  Refresh,
  Download,
  Printer,
  Grid,
  Calendar as CalendarIcon,
  Date as DateIcon,
  Clock,
  Check,
  Document,
  Warning,
  ArrowLeft,
  ArrowRight
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const activeTab = ref('table')
const loading = ref(false)

// 筛选表单
const filterForm = reactive({
  semester: '2024-2025-1',
  week: ''
})

// 学期选项
const semesterOptions = [
  { label: '2024-2025学年第一学期', value: '2024-2025-1' },
  { label: '2024-2025学年第二学期', value: '2024-2025-2' },
  { label: '2023-2024学年第一学期', value: '2023-2024-1' },
  { label: '2023-2024学年第二学期', value: '2023-2024-2' }
]

// 周次选项
const weekOptions = Array.from({ length: 20 }, (_, i) => ({
  label: `第 ${i + 1} 周`,
  value: i + 1
}))

// 统计信息
const stats = reactive({
  totalCourses: 0,
  todayCourses: 0,
  weeklyHours: 0,
  conflictCourses: 0
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 课程列表数据
const courseList = ref([
  {
    id: 1,
    courseCode: 'MATH101',
    courseName: '数学',
    teacher: '张老师',
    classroom: '教学楼A-301',
    weekday: 1,
    startTime: '08:00',
    endTime: '09:40',
    weeks: '1-16周',
    credit: 4,
    isRequired: true,
    status: 'IN_PROGRESS',
    color: '#FF6B6B',
    description: '数学是理工科专业的重要基础课程。',
    materials: [
      { id: 1, name: '第一章 函数与极限.pdf', size: '2.3MB' },
      { id: 2, name: '高等数学作业1.docx', size: '1.1MB' }
    ]
  },
  {
    id: 2,
    courseCode: 'PHYS101',
    courseName: '物理',
    teacher: '李老师',
    classroom: '实验楼B-201',
    weekday: 2,
    startTime: '10:10',
    endTime: '11:50',
    weeks: '1-16周',
    credit: 3,
    isRequired: true,
    status: 'IN_PROGRESS',
    color: '#4ECDC4',
    description: '物理课程介绍经典力学、电磁学、热力学等基本物理概念和定律。'
  },
  {
    id: 3,
    courseCode: 'ENG101',
    courseName: '英语',
    teacher: '王老师',
    classroom: '外语楼C-101',
    weekday: 3,
    startTime: '14:00',
    endTime: '15:40',
    weeks: '1-16周',
    credit: 2,
    isRequired: true,
    status: 'IN_PROGRESS',
    color: '#45B7D1',
    description: '英语课程旨在提高学生的英语听说读写能力。'
  },
  {
    id: 4,
    courseCode: 'CS101',
    courseName: '计算机基础',
    teacher: '赵老师',
    classroom: '计算机中心D-301',
    weekday: 4,
    startTime: '08:00',
    endTime: '09:40',
    weeks: '1-8周',
    credit: 2,
    isRequired: false,
    status: 'IN_PROGRESS',
    color: '#96CEB4',
    description: '计算机基础课程介绍计算机基本原理和常用软件操作。'
  },
  {
    id: 5,
    courseCode: 'PE101',
    courseName: '体育',
    teacher: '刘老师',
    classroom: '体育馆',
    weekday: 5,
    startTime: '10:10',
    endTime: '11:50',
    weeks: '1-16周',
    credit: 1,
    isRequired: true,
    status: 'IN_PROGRESS',
    color: '#FFEAA7',
    description: '体育课程包括篮球、足球、羽毛球等多种运动项目。'
  }
])

// 星期数据
const weekDays = [
  { value: 1, name: '周一' },
  { value: 2, name: '周二' },
  { value: 3, name: '周三' },
  { value: 4, name: '周四' },
  { value: 5, name: '周五' },
  { value: 6, name: '周六' },
  { value: 0, name: '周日' }
]

// 时间槽位
const timeSlots = [
  { id: 1, period: '第一节', time: '08:00-09:40' },
  { id: 2, period: '第二节', time: '10:10-11:50' },
  { id: 3, period: '第三节', time: '14:00-15:40' },
  { id: 4, period: '第四节', time: '16:00-17:40' },
  { id: 5, period: '第五节', time: '19:00-20:40' }
]

// 周视图数据
const currentWeek = ref(1)
const weekViewDays = ref([...weekDays])
const weekTimeSlots = ref(['08:00', '10:10', '14:00', '16:00', '19:00'])

// 课程详情对话框
const courseDetailDialog = reactive({
  visible: false,
  title: '',
  data: null
})

// 计算属性
const filteredCourseList = computed(() => {
  let filtered = [...courseList.value]
  
  if (filterForm.week) {
    // 这里可以根据周次筛选课程
    // 简化处理：显示所有课程
  }
  
  return filtered
})

// 方法：获取星期文本
const getWeekdayText = (weekday) => {
  const dayMap = {
    0: '周日',
    1: '周一',
    2: '周二',
    3: '周三',
    4: '周四',
    5: '周五',
    6: '周六'
  }
  return dayMap[weekday] || '未知'
}

// 方法：获取指定时间的课程
const getCourseAtTime = (weekday, timeSlot) => {
  return courseList.value.filter(course => {
    // 简化匹配逻辑
    return course.weekday === weekday
  })
}

// 方法：检查是否是今天
const isToday = (weekday) => {
  const today = new Date().getDay()
  return weekday === today
}

// 方法：获取日期
const getDayDate = (weekday) => {
  const today = new Date()
  const currentDay = today.getDay()
  const diff = weekday - currentDay
  const targetDate = new Date(today)
  targetDate.setDate(today.getDate() + diff)
  
  const month = targetDate.getMonth() + 1
  const day = targetDate.getDate()
  return `${month}月${day}日`
}

// 方法：获取周日期范围
const getWeekDateRange = () => {
  const startDate = new Date()
  const startMonth = startDate.getMonth() + 1
  const startDay = startDate.getDate()
  
  const endDate = new Date(startDate)
  endDate.setDate(startDate.getDate() + 6)
  const endMonth = endDate.getMonth() + 1
  const endDay = endDate.getDate()
  
  return `${startMonth}.${startDay} - ${endMonth}.${endDay}`
}

// 事件处理
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    // 模拟搜索
    pagination.total = filteredCourseList.value.length
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleReset = () => {
  filterForm.semester = '2024-2025-1'
  filterForm.week = ''
  handleSearch()
}

const handleExportTimetable = () => {
  ElMessage.success('已开始导出课表，请稍候...')
  // 这里可以实现导出功能
}

const handlePrint = () => {
  window.print()
}

const handleViewCourseDetail = (course) => {
  courseDetailDialog.title = `${course.courseName} - 课程详情`
  courseDetailDialog.data = { ...course }
  courseDetailDialog.visible = true
}

const handleViewCourseMaterials = (course) => {
  if (course && course.materials && course.materials.length > 0) {
    ElMessage.info(`查看${course.courseName}的资料`)
    // 这里可以跳转到资料页面或打开资料对话框
  } else {
    ElMessage.warning('该课程暂无资料')
  }
}

const handlePageSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
}

const handlePageChange = (page) => {
  pagination.currentPage = page
}

const handlePrevWeek = () => {
  currentWeek.value = Math.max(1, currentWeek.value - 1)
}

const handleNextWeek = () => {
  currentWeek.value = currentWeek.value + 1
}

const handleCurrentWeek = () => {
  currentWeek.value = 1 // 简化处理，实际应该是当前周
}

const handleAddNote = (day, time) => {
  ElMessage.info(`在${getWeekdayText(day)} ${time}添加笔记`)
  // 这里可以打开笔记对话框
}

// 初始化
onMounted(() => {
  handleSearch()
  
  // 计算统计信息
  stats.totalCourses = courseList.value.length
  stats.todayCourses = courseList.value.filter(course => {
    const today = new Date().getDay()
    return course.weekday === today
  }).length
  
  stats.weeklyHours = courseList.value.length * 2 // 假设每节课2小时
  stats.conflictCourses = 0 // 简化处理
})
</script>

<style scoped>
.my-courses-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 16px;
  align-items: center;
}

.export-actions {
  display: flex;
  gap: 8px;
}

.filter-card {
  margin-bottom: 20px;
}

.course-stats {
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
}

.stat-icon {
  font-size: 36px;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  color: #909399;
  font-size: 14px;
}

/* 课程名称单元格 */
.course-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 时间单元格 */
.time-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.weekday {
  color: #409EFF;
  font-weight: 500;
}

.time {
  color: #606266;
  font-size: 13px;
}

.weeks {
  color: #909399;
  font-size: 12px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 课表视图 */
.timetable {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.timetable-header {
  display: flex;
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.time-header {
  width: 120px;
  padding: 12px;
  text-align: center;
  font-weight: 500;
  border-right: 1px solid #e4e7ed;
}

.day-header {
  flex: 1;
  padding: 12px;
  text-align: center;
  border-right: 1px solid #e4e7ed;
}

.day-header:last-child {
  border-right: none;
}

.day-header.today {
  background-color: #ecf5ff;
  color: #409EFF;
}

.day-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.day-date {
  font-size: 12px;
  color: #909399;
}

.timetable-body {
  display: flex;
  flex-direction: column;
}

.time-row {
  display: flex;
  min-height: 80px;
  border-bottom: 1px solid #e4e7ed;
}

.time-row:last-child {
  border-bottom: none;
}

.time-cell {
  width: 120px;
  padding: 12px;
  text-align: center;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.time-period {
  font-weight: 500;
  margin-bottom: 4px;
}

.time-range {
  font-size: 12px;
  color: #909399;
}

.course-cell {
  flex: 1;
  padding: 4px;
  border-right: 1px solid #e4e7ed;
  position: relative;
  min-height: 80px;
}

.course-cell:last-child {
  border-right: none;
}

.course-block {
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border-radius: 4px;
  padding: 8px;
  color: white;
  cursor: pointer;
  transition: all 0.3s;
  overflow: hidden;
}

.course-block:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.course-block-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.course-name {
  font-weight: 500;
  font-size: 14px;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.course-details {
  font-size: 12px;
  opacity: 0.9;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* 周视图 */
.week-calendar {
  padding: 20px;
}

.week-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 20px;
}

.week-title {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.date-range {
  font-size: 14px;
  color: #606266;
  margin-left: 8px;
}

.week-grid {
  display: flex;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.week-sidebar {
  width: 120px;
  background-color: #f5f7fa;
  border-right: 1px solid #e4e7ed;
}

.sidebar-header {
  padding: 16px;
  text-align: center;
  font-weight: 500;
  border-bottom: 1px solid #e4e7ed;
}

.sidebar-time {
  padding: 12px;
  text-align: center;
  border-bottom: 1px solid #e4e7ed;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sidebar-time:last-child {
  border-bottom: none;
}

.week-day-column {
  flex: 1;
  border-right: 1px solid #e4e7ed;
}

.week-day-column:last-child {
  border-right: none;
}

.week-day-column.today .day-header {
  background-color: #ecf5ff;
  color: #409EFF;
}

.day-header {
  padding: 12px;
  text-align: center;
  border-bottom: 1px solid #e4e7ed;
}

.day-content {
  height: 300px;
  overflow-y: auto;
}

.day-slot {
  height: 60px;
  padding: 4px;
  border-bottom: 1px solid #f5f7fa;
  cursor: pointer;
  transition: background-color 0.3s;
}

.day-slot:hover {
  background-color: #f5f7fa;
}

.week-course {
  height: 100%;
  border-radius: 4px;
  padding: 8px;
  color: white;
  font-size: 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}

.week-course-title {
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.week-course-info {
  opacity: 0.9;
  margin-top: 2px;
}

/* 课程详情对话框 */
.course-detail {
  padding: 10px 0;
}

.course-description,
.course-materials {
  margin-top: 20px;
}

.course-description h4,
.course-materials h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.course-description p {
  color: #606266;
  line-height: 1.6;
  margin: 0;
}

.materials-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.material-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.material-name {
  flex: 1;
  color: #606266;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 768px) {
  .course-stats .el-col {
    margin-bottom: 16px;
  }
  
  .timetable-header,
  .timetable-body {
    display: none;
  }
  
  .week-grid {
    display: none;
  }
  
  .active-tab-buttons {
    overflow-x: auto;
    white-space: nowrap;
    padding-bottom: 8px;
  }
}
</style>