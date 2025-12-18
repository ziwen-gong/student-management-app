<template>
  <div class="subject-teacher-dashboard">
    <!-- 欢迎和统计卡片 -->
    <div class="welcome-section">
      <el-card>
        <div class="welcome-content">
          <div class="welcome-text">
            <h2>欢迎回来，{{ teacherInfo.name || '科任老师' }}！</h2>
            <p>今天是{{ currentDate }} {{ currentWeek }}</p>
            <p class="welcome-subtitle">您有{{ pendingCount }}项待处理事项</p>
          </div>
          <div class="quick-stats">
            <div class="stat-item">
              <div class="stat-value">{{ teacherInfo.courseCount || 0 }}</div>
              <div class="stat-label">任教课程</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ teacherInfo.studentCount || 0 }}</div>
              <div class="stat-label">学生总数</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ teacherInfo.classCount || 0 }}</div>
              <div class="stat-label">任教班级</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ unrecordedCount }}</div>
              <div class="stat-label">未录成绩</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 主内容区域 -->
    <div class="dashboard-content">
      <!-- 左侧：今日课程和待办事项 -->
      <div class="left-column">
        <!-- 今日课程 -->
        <el-card class="today-courses">
          <template #header>
            <div class="card-header">
              <span>今日课程</span>
              <el-button type="primary" link @click="handleViewAllCourses">
                查看课表
              </el-button>
            </div>
          </template>
          <div class="courses-list">
            <div 
              v-for="course in todayCourses" 
              :key="course.id"
              class="course-item"
              :class="{ 
                'current': course.isCurrent,
                'upcoming': course.isUpcoming,
                'completed': course.isCompleted 
              }"
            >
              <div class="course-time">
                <span class="time">{{ course.startTime }} - {{ course.endTime }}</span>
                <el-tag 
                  :type="getCourseTagType(course)" 
                  size="small"
                >
                  {{ getCourseStatusText(course) }}
                </el-tag>
              </div>
              <div class="course-info">
                <div class="course-name">{{ course.name }}</div>
                <div class="course-details">
                  <span class="class-name">{{ course.className }}</span>
                  <span class="classroom">{{ course.classroom }}</span>
                  <span v-if="course.attendanceRecorded" class="attendance-recorded">
                    <el-icon><Check /></el-icon>
                    已点名
                  </span>
                  <span v-else-if="course.isCompleted" class="attendance-missed">
                    <el-icon><Close /></el-icon>
                    未点名
                  </span>
                </div>
              </div>
              <div class="course-actions">
                <el-button 
                  v-if="course.isCurrent && !course.attendanceRecorded"
                  type="primary" 
                  size="small"
                  @click="handleStartAttendance(course)"
                >
                  开始点名
                </el-button>
                <el-button 
                  v-else-if="course.isUpcoming"
                  type="info" 
                  size="small"
                  @click="handleViewCourse(course)"
                >
                  课程准备
                </el-button>
                <el-button 
                  v-else-if="course.isCompleted && !course.attendanceRecorded"
                  type="warning" 
                  size="small"
                  @click="handleRecordAttendance(course)"
                >
                  补录考勤
                </el-button>
                <el-button 
                  v-else
                  type="success" 
                  size="small"
                  @click="handleViewCourse(course)"
                >
                  查看详情
                </el-button>
              </div>
            </div>
            <div v-if="todayCourses.length === 0" class="empty-courses">
              <el-empty description="今日暂无课程" />
            </div>
          </div>
        </el-card>

        <!-- 待办事项 -->
        <el-card class="todo-section">
          <template #header>
            <div class="card-header">
              <span>待办事项</span>
              <el-button type="primary" link @click="handleViewAllTodos">
                查看全部
              </el-button>
            </div>
          </template>
          <div class="todo-list">
            <div 
              v-for="todo in todos" 
              :key="todo.id"
              class="todo-item"
              :class="{ 'completed': todo.completed }"
            >
              <el-checkbox 
                v-model="todo.completed"
                @change="handleTodoChange(todo)"
              />
              <div class="todo-content">
                <div class="todo-title">{{ todo.title }}</div>
                <div class="todo-info">
                  <el-tag :type="todo.tagType" size="small">{{ todo.type }}</el-tag>
                  <span class="todo-deadline">{{ todo.deadline }}</span>
                </div>
              </div>
              <div class="todo-actions">
                <el-button 
                  type="primary" 
                  link 
                  size="small" 
                  @click="handleTodoAction(todo)"
                  :disabled="todo.completed"
                >
                  {{ todo.actionText }}
                </el-button>
              </div>
            </div>
            <div v-if="todos.length === 0" class="empty-todos">
              <el-empty description="暂无待办事项" />
            </div>
          </div>
        </el-card>
      </div>

      <!-- 右侧：快捷操作和通知 -->
      <div class="right-column">
        <!-- 快捷操作 -->
        <el-card class="quick-actions">
          <template #header>
            <div class="card-header">
              <span>快捷操作</span>
              <el-button type="primary" link @click="handleViewAllActions">
                更多功能
              </el-button>
            </div>
          </template>
          <div class="actions-grid">
            <div 
              v-for="action in quickActions" 
              :key="action.id"
              class="action-item"
              @click="handleQuickAction(action)"
              :class="{ 'action-primary': action.primary }"
            >
              <div class="action-icon">
                <el-icon :size="28">
                  <component :is="action.icon" />
                </el-icon>
              </div>
              <div class="action-label">{{ action.label }}</div>
              <div v-if="action.badge" class="action-badge">
                {{ action.badge }}
              </div>
            </div>
          </div>
        </el-card>

        <!-- 教学动态 -->
        <el-card class="teaching-dynamics">
          <template #header>
            <div class="card-header">
              <span>教学动态</span>
              <el-button type="primary" link @click="handleViewAllDynamics">
                查看更多
              </el-button>
            </div>
          </template>
          <div class="dynamics-list">
            <div 
              v-for="dynamic in dynamics" 
              :key="dynamic.id"
              class="dynamic-item"
              @click="handleDynamicClick(dynamic)"
            >
              <div class="dynamic-type">
                <el-tag :type="dynamic.type" size="small">{{ dynamic.typeText }}</el-tag>
              </div>
              <div class="dynamic-content">
                <div class="dynamic-title">{{ dynamic.title }}</div>
                <div class="dynamic-info">
                  <span class="dynamic-time">{{ dynamic.time }}</span>
                  <span class="dynamic-class">{{ dynamic.className }}</span>
                  <span v-if="dynamic.count" class="dynamic-count">{{ dynamic.count }}</span>
                </div>
              </div>
              <div class="dynamic-arrow">
                <el-icon><ArrowRight /></el-icon>
              </div>
            </div>
            <div v-if="dynamics.length === 0" class="empty-dynamics">
              <el-empty description="暂无动态" />
            </div>
          </div>
        </el-card>

        <!-- 系统信息 -->
        <el-card class="system-info">
          <template #header>
            <span>系统信息</span>
          </template>
          <div class="info-list">
            <div class="info-item">
              <span class="info-label">登录账号：</span>
              <span class="info-value">{{ teacherInfo.teacherId || 'T001' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">登录时间：</span>
              <span class="info-value">{{ loginTime }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">系统版本：</span>
              <span class="info-value">v1.0.0</span>
            </div>
            <div class="info-item">
              <span class="info-label">数据统计：</span>
              <span class="info-value">{{ teacherInfo.courseCount || 0 }}门课程</span>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 对话框组件 -->
    <QuickAttendanceDialog 
      v-if="showAttendanceDialog"
      :visible="showAttendanceDialog"
      :course="currentCourse"
      @close="showAttendanceDialog = false"
      @success="handleAttendanceSuccess"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Edit,
  Notebook,
  User,
  Check,
  Close,
  ArrowRight,
  Document,
  Calendar,
  Clock,
  Warning,
  Success,
  InfoFilled
} from '@element-plus/icons-vue'

// 路由
const router = useRouter()

// 响应式数据
const teacherInfo = ref({
  name: '张老师',
  teacherId: 'T001',
  courseCount: 3,
  studentCount: 135,
  classCount: 4
})

const currentDate = ref('')
const currentWeek = ref('')
const loginTime = ref('')
const pendingCount = ref(3)
const unrecordedCount = ref(2)

// 今日课程（增强版）
const todayCourses = ref([
  {
    id: 1,
    name: '数学',
    className: '高一(1)班',
    classroom: '教学楼A-301',
    startTime: '08:00',
    endTime: '09:40',
    isCurrent: true,
    isUpcoming: false,
    isCompleted: false,
    attendanceRecorded: false
  },
  {
    id: 2,
    name: '数学',
    className: '高一(2)班',
    classroom: '教学楼A-302',
    startTime: '10:10',
    endTime: '11:50',
    isCurrent: false,
    isUpcoming: true,
    isCompleted: false,
    attendanceRecorded: false
  },
  {
    id: 3,
    name: '数学',
    className: '高一(3)班',
    classroom: '教学楼A-303',
    startTime: '14:00',
    endTime: '15:40',
    isCurrent: false,
    isUpcoming: false,
    isCompleted: true,
    attendanceRecorded: true
  }
])

// 待办事项（与科任教师功能相关）
const todos = ref([
  {
    id: 1,
    title: '录入高一(1)班月考成绩',
    type: '成绩管理',
    deadline: '今天',
    completed: false,
    tagType: 'danger',
    actionText: '去录入',
    action: 'recordScore',
    classId: 'C001',
    courseId: 'MATH'
  },
  {
    id: 2,
    title: '查看明天课程安排',
    type: '课程准备',
    deadline: '明天',
    completed: false,
    tagType: 'warning',
    actionText: '查看',
    action: 'viewCourses'
  },
  {
    id: 3,
    title: '补录高一(3)班考勤',
    type: '考勤管理',
    deadline: '今天',
    completed: true,
    tagType: 'success',
    actionText: '已完成',
    action: 'recordAttendance',
    classId: 'C003'
  }
])

// 快捷操作（3个核心功能）
const quickActions = ref([
  { 
    id: 1, 
    label: '成绩录入', 
    icon: 'Edit', 
    path: '/subject-teacher/grades', 
    action: 'recordScore',
    primary: true,
    badge: unrecordedCount.value > 0 ? unrecordedCount.value : null
  },
  { 
    id: 2, 
    label: '我的课程', 
    icon: 'Notebook', 
    path: '/subject-teacher/courses', 
    action: 'viewCourses',
    primary: false
  },
  { 
    id: 3, 
    label: '课堂点名', 
    icon: 'User', 
    path: '/subject-teacher/attendance', 
    action: 'quickAttendance',
    primary: false
  }
])

// 教学动态（实时更新）
const dynamics = ref([
  {
    id: 1,
    type: 'warning',
    typeText: '待处理',
    title: '高一(1)班月考成绩待录入',
    time: '昨天 16:20',
    className: '高一(1)班',
    count: '45份',
    action: 'recordScore',
    classId: 'C001'
  },
  {
    id: 2,
    type: 'success',
    typeText: '已完成',
    title: '高一(3)班考勤已完成',
    time: '今天 09:15',
    className: '高一(3)班',
    count: '44人',
    action: 'viewAttendance',
    classId: 'C003'
  },
  {
    id: 3,
    type: 'info',
    typeText: '通知',
    title: '明天有教学检查',
    time: '今天 10:30',
    className: '全体教师',
    action: 'viewNotice'
  },
  {
    id: 4,
    type: 'primary',
    typeText: '提醒',
    title: '请准备下周教学课件',
    time: '今天 08:00',
    className: '数学组',
    action: 'prepareCourse'
  }
])

// 对话框
const showAttendanceDialog = ref(false)
const currentCourse = ref(null)

// 计算属性
const completedTodos = computed(() => {
  return todos.value.filter(todo => todo.completed).length
})

const currentCourseItem = computed(() => {
  return todayCourses.value.find(course => course.isCurrent)
})

// 方法：初始化日期时间
const initDateTime = () => {
  const now = new Date()
  
  // 格式化日期
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  currentDate.value = `${year}年${month}月${day}日`
  
  // 星期几
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  currentWeek.value = weekdays[now.getDay()]
  
  // 登录时间
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  loginTime.value = `${hours}:${minutes}`
}

// 方法：获取课程标签类型
const getCourseTagType = (course) => {
  if (course.isCurrent) return 'success'
  if (course.isUpcoming) return 'warning'
  if (course.isCompleted && course.attendanceRecorded) return 'info'
  if (course.isCompleted && !course.attendanceRecorded) return 'danger'
  return 'default'
}

// 方法：获取课程状态文本
const getCourseStatusText = (course) => {
  if (course.isCurrent) return '进行中'
  if (course.isUpcoming) return '待上课'
  if (course.isCompleted && course.attendanceRecorded) return '已结束'
  if (course.isCompleted && !course.attendanceRecorded) return '未点名'
  return '未知'
}

// 方法：快捷操作处理
const handleQuickAction = (action) => {
  console.log('点击快捷操作：', action.label)
  console.log('跳转路径：', action.path)
  console.log('当前路由：', router.currentRoute.value)

  switch (action.action) {
    case 'recordScore':
      router.push('/subject-teacher/grades')
      break
    case 'quickAttendance':
      // 如果有当前课程，直接开始点名
      const current = todayCourses.value.find(course => course.isCurrent && !course.attendanceRecorded)
      if (current) {
        handleStartAttendance(current)
      } else {
        router.push('/subject-teacher/attendance')
      }
      break
    case 'viewCourses':
      console.log('正在跳转到课程页面...')
      router.push('/subject-teacher/courses')
      break
    default:
      if (action.path) {
        router.push(action.path)
      }
  }
}

// 方法：开始点名
const handleStartAttendance = (course) => {
  currentCourse.value = course
  showAttendanceDialog.value = true
}

// 方法：补录考勤
const handleRecordAttendance = (course) => {
  currentCourse.value = course
  showAttendanceDialog.value = true
}

// 方法：点名成功
const handleAttendanceSuccess = (attendanceData) => {
  // 更新课程状态
  const courseIndex = todayCourses.value.findIndex(c => c.id === currentCourse.value.id)
  if (courseIndex !== -1) {
    todayCourses.value[courseIndex].attendanceRecorded = true
  }
  
  // 更新待办事项
  const todoIndex = todos.value.findIndex(todo => 
    todo.action === 'recordAttendance' && todo.classId === currentCourse.value.classId
  )
  if (todoIndex !== -1) {
    todos.value[todoIndex].completed = true
    todos.value[todoIndex].actionText = '已完成'
    todos.value[todoIndex].tagType = 'success'
  }
  
  // 更新动态
  dynamics.value.unshift({
    id: Date.now(),
    type: 'success',
    typeText: '考勤完成',
    title: `${currentCourse.value.className}点名已完成`,
    time: '刚刚',
    className: currentCourse.value.className,
    count: `${attendanceData?.presentCount || 0}人出席`,
    action: 'viewAttendance',
    classId: currentCourse.value.classId
  })
  
  // 更新待办事项计数
  pendingCount.value = todos.value.filter(t => !t.completed).length
  
  ElMessage.success('点名完成！')
}

// 方法：查看课程
const handleViewCourse = (course) => {
  ElMessage.info(`查看${course.name}课程详情`)
  // 这里可以跳转到课程详情页面
}

// 方法：查看全部课程
const handleViewAllCourses = () => {
  router.push('/subject-teacher/courses')
}

// 方法：待办事项状态变更
const handleTodoChange = (todo) => {
  pendingCount.value = todos.value.filter(t => !t.completed).length
  const message = todo.completed ? '标记为已完成' : '标记为未完成'
  ElMessage.success(message)
}

// 方法：待办事项操作
const handleTodoAction = (todo) => {
  if (todo.completed) return
  
  switch (todo.action) {
    case 'recordScore':
      router.push('/subject-teacher/grades')
      break
    case 'recordAttendance':
      // 查找对应的课程
      const course = todayCourses.value.find(c => c.classId === todo.classId)
      if (course) {
        handleRecordAttendance(course)
      }
      break
    case 'viewCourses':
      router.push('/subject-teacher/courses')
      break
    default:
      ElMessage.info(`执行操作：${todo.actionText}`)
  }
}

// 方法：查看全部待办
const handleViewAllTodos = () => {
  ElMessage.info('查看全部待办事项')
  // 这里可以跳转到待办事项管理页面
}

// 方法：查看全部动态
const handleViewAllDynamics = () => {
  ElMessage.info('查看全部教学动态')
}

// 方法：查看全部操作
const handleViewAllActions = () => {
  router.push('/subject-teacher/courses')
}

// 方法：动态点击
const handleDynamicClick = (dynamic) => {
  switch (dynamic.action) {
    case 'recordScore':
      router.push('/subject-teacher/grades')
      break
    case 'viewAttendance':
      router.push('/subject-teacher/attendance')
      break
    case 'viewNotice':
      ElMessage.info('查看通知详情')
      break
    case 'prepareCourse':
      ElMessage.info('准备教学课件')
      break
    default:
      ElMessage.info(`查看${dynamic.typeText}详情`)
  }
}

// 生命周期
onMounted(() => {
  initDateTime()
  
  // 模拟加载教师信息
  setTimeout(() => {
    teacherInfo.value = {
      name: '张老师',
      teacherId: 'T001',
      courseCount: 3,
      studentCount: 135,
      classCount: 4
    }
    
    // 模拟计算未录成绩数量
    unrecordedCount.value = todos.value.filter(todo => 
      todo.action === 'recordScore' && !todo.completed
    ).length
    
    // 更新快捷操作的badge
    const scoreAction = quickActions.value.find(a => a.action === 'recordScore')
    if (scoreAction) {
      scoreAction.badge = unrecordedCount.value > 0 ? unrecordedCount.value : null
    }
    
  }, 500)
})
</script>

<style scoped>
.subject-teacher-dashboard {
  padding: 20px;
}

.welcome-section {
  margin-bottom: 20px;
}

.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.welcome-text h2 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 20px;
}

.welcome-text p {
  margin: 4px 0;
  color: #606266;
}

.welcome-subtitle {
  color: #409EFF !important;
  font-weight: 500;
}

.quick-stats {
  display: flex;
  gap: 32px;
}

.stat-item {
  text-align: center;
  min-width: 80px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-item:nth-child(1) .stat-value { color: #67C23A; }
.stat-item:nth-child(2) .stat-value { color: #409EFF; }
.stat-item:nth-child(3) .stat-value { color: #E6A23C; }
.stat-item:nth-child(4) .stat-value { color: #F56C6C; }

.stat-label {
  color: #606266;
  font-size: 14px;
}

.dashboard-content {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 20px;
}

.left-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.right-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 今日课程样式 */
.courses-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.course-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  transition: all 0.3s;
}

.course-item.current {
  border-color: #67C23A;
  background-color: #f0f9e8;
}

.course-item.upcoming {
  border-color: #E6A23C;
  background-color: #fdf6ec;
}

.course-item.completed {
  border-color: #909399;
  background-color: #f5f7fa;
}

.course-item:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.course-time {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 100px;
}

.time {
  font-weight: 500;
  color: #409EFF;
  margin-bottom: 4px;
}

.course-info {
  flex: 1;
  margin: 0 16px;
}

.course-name {
  font-weight: 500;
  font-size: 16px;
  margin-bottom: 4px;
  color: #303133;
}

.course-details {
  display: flex;
  gap: 12px;
  color: #606266;
  font-size: 14px;
  align-items: center;
}

.class-name {
  color: #409EFF;
  font-weight: 500;
}

.attendance-recorded {
  color: #67C23A;
  display: flex;
  align-items: center;
  gap: 4px;
}

.attendance-missed {
  color: #F56C6C;
  display: flex;
  align-items: center;
  gap: 4px;
}

.empty-courses {
  padding: 40px 0;
}

/* 待办事项样式 */
.todo-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  transition: all 0.3s;
}

.todo-item.completed {
  opacity: 0.7;
  background-color: #f5f7fa;
  text-decoration: line-through;
}

.todo-item:hover {
  background-color: #f5f7fa;
  transform: translateX(4px);
}

.todo-content {
  flex: 1;
  margin-left: 12px;
}

.todo-title {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.todo-info {
  display: flex;
  gap: 12px;
  font-size: 12px;
  align-items: center;
}

.todo-deadline {
  color: #909399;
}

.empty-todos {
  padding: 40px 0;
}

/* 快捷操作样式 - 调整为3列 */
.actions-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.action-item:hover {
  border-color: #409EFF;
  background-color: #ecf5ff;
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
}

.action-item.action-primary {
  border-color: #409EFF;
  background-color: #ecf5ff;
}

.action-icon {
  margin-bottom: 12px;
  color: #409EFF;
}

.action-label {
  font-size: 14px;
  color: #606266;
  text-align: center;
  font-weight: 500;
}

.action-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background-color: #F56C6C;
  color: white;
  font-size: 12px;
  font-weight: bold;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 教学动态样式 */
.dynamics-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dynamic-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.dynamic-item:hover {
  background-color: #f5f7fa;
  border-color: #409EFF;
}

.dynamic-type {
  margin-right: 12px;
  min-width: 60px;
}

.dynamic-content {
  flex: 1;
}

.dynamic-title {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.dynamic-info {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #909399;
  align-items: center;
}

.dynamic-count {
  background-color: #ecf5ff;
  color: #409EFF;
  padding: 2px 6px;
  border-radius: 4px;
}

.dynamic-arrow {
  color: #909399;
}

.empty-dynamics {
  padding: 40px 0;
}

/* 系统信息样式 */
.info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f5f7fa;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  color: #606266;
}

.info-value {
  color: #303133;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .right-column {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .welcome-content {
    flex-direction: column;
    gap: 20px;
  }
  
  .quick-stats {
    width: 100%;
    justify-content: space-around;
  }
  
  .actions-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .course-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .course-time {
    flex-direction: row;
    justify-content: space-between;
    width: 100%;
    min-width: auto;
  }
  
  .course-info {
    margin: 0;
  }
  
  .todo-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .todo-content {
    margin-left: 0;
  }
}

@media (max-width: 480px) {
  .actions-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-stats {
    flex-wrap: wrap;
    gap: 16px;
  }
  
  .stat-item {
    min-width: calc(50% - 8px);
  }
}
</style>