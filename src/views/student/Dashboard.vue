<template>
  <div class="student-dashboard">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <el-card>
        <div class="welcome-content">
          <div class="welcome-text">
            <h2>欢迎回来，{{ studentInfo.name || '同学' }}！</h2>
            <p>今天是{{ currentDate }} {{ currentWeek }}</p>
            <div class="student-basic-info">
              <el-tag type="primary">{{ studentInfo.className }}</el-tag>
              <span class="student-id">学号：{{ studentInfo.studentId }}</span>
              <span class="class-teacher">班主任：{{ studentInfo.classTeacher }}</span>
            </div>
          </div>
          <div class="quick-stats">
            <div class="stat-item">
              <div class="stat-value">{{ todayCourseCount }}</div>
              <div class="stat-label">今日课程</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ pendingAssignments }}</div>
              <div class="stat-label">待交作业</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ attendanceRate }}</div>
              <div class="stat-label">出勤率</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ averageScore }}</div>
              <div class="stat-label">平均分</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 主内容区域 -->
    <div class="dashboard-content">
      <!-- 左侧：学习核心数据 -->
      <div class="left-column">
        <!-- 今日课程 -->
        <el-card class="today-courses">
          <template #header>
            <div class="card-header">
              <span>今日课程</span>
              <el-button type="primary" link @click="handleViewAllCourses">
                查看完整课表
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
                'upcoming': course.isUpcoming
              }"
            >
              <div class="course-time">
                <span class="time-period">{{ course.timePeriod }}</span>
                <span class="time">{{ course.startTime }} - {{ course.endTime }}</span>
              </div>
              <div class="course-info">
                <div class="course-name">{{ course.name }}</div>
                <div class="course-details">
                  <span class="teacher">{{ course.teacher }}</span>
                  <span class="classroom">{{ course.classroom }}</span>
                </div>
              </div>
              <div class="course-status">
                <el-tag 
                  :type="getCourseTagType(course)" 
                  size="small"
                >
                  {{ getCourseStatus(course) }}
                </el-tag>
              </div>
            </div>
            <div v-if="todayCourses.length === 0" class="empty-courses">
              <el-empty description="今日暂无课程" />
            </div>
          </div>
        </el-card>

        <!-- 近期成绩 -->
        <el-card class="recent-scores">
          <template #header>
            <div class="card-header">
              <span>近期成绩</span>
              <el-button type="primary" link @click="handleViewAllScores">
                查看全部成绩
              </el-button>
            </div>
          </template>
          <el-table 
            :data="recentScores" 
            size="small"
            stripe
            style="width: 100%"
          >
            <el-table-column prop="examName" label="考试名称" width="150">
              <template #default="scope">
                <div class="exam-name">{{ scope.row.examName }}</div>
                <div class="exam-date">{{ scope.row.examDate }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="courseName" label="科目" width="80" />
            <el-table-column prop="score" label="分数" width="80" align="center">
              <template #default="scope">
                <span :class="getScoreClass(scope.row.score)">
                  {{ scope.row.score }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="classAvg" label="班级平均" width="80" align="center">
              <template #default="scope">
                <span class="class-avg">{{ scope.row.classAvg }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="ranking" label="班级排名" width="80" align="center">
              <template #default="scope">
                <el-tag :type="getRankingType(scope.row.ranking, scope.row.totalStudents)">
                  {{ scope.row.ranking }}/{{ scope.row.totalStudents }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="详情" width="60" align="center">
              <template #default="scope">
                <el-button 
                  type="primary" 
                  link 
                  size="small"
                  @click="handleViewScoreDetail(scope.row)"
                >
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <div v-if="recentScores.length === 0" class="empty-scores">
            <el-empty description="暂无成绩数据" />
          </div>
        </el-card>
      </div>

      <!-- 右侧：通知和快捷操作 -->
      <div class="right-column">
        <!-- 通知公告 -->
        <el-card class="notifications">
          <template #header>
            <div class="card-header">
              <span>通知公告</span>
              <el-button type="primary" link @click="handleViewAllNotifications">
                查看更多
              </el-button>
            </div>
          </template>
          <div class="notifications-list">
            <div 
              v-for="notification in notifications" 
              :key="notification.id"
              class="notification-item"
              @click="handleViewNotification(notification)"
            >
              <div class="notification-type">
                <el-tag 
                  :type="notification.type" 
                  size="small"
                >
                  {{ notification.typeText }}
                </el-tag>
              </div>
              <div class="notification-content">
                <div class="notification-title">
                  {{ notification.title }}
                </div>
                <div class="notification-info">
                  <span class="publisher">{{ notification.publisher }}</span>
                  <span class="time">{{ notification.time }}</span>
                  <el-tag 
                    v-if="!notification.read" 
                    type="danger" 
                    size="small"
                  >
                    未读
                  </el-tag>
                </div>
              </div>
              <div class="notification-arrow">
                <el-icon><ArrowRight /></el-icon>
              </div>
            </div>
            <div v-if="notifications.length === 0" class="empty-notifications">
              <el-empty description="暂无通知" />
            </div>
          </div>
        </el-card>

        <!-- 考勤状态 -->
        <el-card class="attendance-status">
          <template #header>
            <div class="card-header">
              <span>考勤状态</span>
              <span class="attendance-date">{{ attendanceDateRange }}</span>
            </div>
          </template>
          <div class="attendance-content">
            <div class="attendance-stats">
              <div class="stat-box">
                <div class="stat-value attendance-present">{{ attendanceStats.present }}</div>
                <div class="stat-label">出勤</div>
              </div>
              <div class="stat-box">
                <div class="stat-value attendance-absent">{{ attendanceStats.absent }}</div>
                <div class="stat-label">缺勤</div>
              </div>
              <div class="stat-box">
                <div class="stat-value attendance-late">{{ attendanceStats.late }}</div>
                <div class="stat-label">迟到</div>
              </div>
              <div class="stat-box">
                <div class="stat-value attendance-leave">{{ attendanceStats.leave }}</div>
                <div class="stat-label">请假</div>
              </div>
            </div>
            <div class="attendance-rate">
              <div class="rate-text">出勤率</div>
              <div class="rate-value">{{ attendanceRate }}</div>
              <el-progress 
                :percentage="parseFloat(attendanceRate)" 
                :color="getAttendanceColor(parseFloat(attendanceRate))"
                :show-text="false"
              />
            </div>
            <div class="attendance-actions">
              <el-button 
                type="primary" 
                size="small" 
                @click="handleViewAttendanceDetail"
              >
                查看考勤详情
              </el-button>
              <el-button 
                type="info" 
                size="small" 
                @click="handleApplyLeave"
              >
                请假申请
              </el-button>
            </div>
          </div>
        </el-card>

        <!-- 快捷操作 -->
        <el-card class="quick-actions">
          <template #header>
            <span>快捷操作</span>
          </template>
          <div class="actions-grid">
            <div 
              v-for="action in quickActions" 
              :key="action.id"
              class="action-item"
              @click="handleQuickAction(action)"
            >
              <div class="action-icon">
                <el-icon :size="24">
                  <component :is="action.icon" />
                </el-icon>
              </div>
              <div class="action-label">{{ action.label }}</div>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  ArrowRight,
  Document,
  Calendar,
  Notebook,
  User,
  Bell,
  Edit,
  Setting,
  Download,
  Message
} from '@element-plus/icons-vue'

// 路由
const router = useRouter()

// 学生基本信息
const studentInfo = ref({
  name: '',
  studentId: '',
  className: '',
  classTeacher: '',
  grade: ''
})

// 当前日期
const currentDate = ref('')
const currentWeek = ref('')

// 统计信息
const todayCourseCount = ref(0)
const pendingAssignments = ref(0)
const attendanceRate = ref('100%')
const averageScore = ref('0')

// 今日课程
const todayCourses = ref([
  {
    id: 1,
    name: '数学',
    teacher: '张老师',
    classroom: '教学楼A-301',
    startTime: '08:00',
    endTime: '09:40',
    timePeriod: '第一节',
    isCurrent: true,
    isUpcoming: false
  },
  {
    id: 2,
    name: '语文',
    teacher: '李老师',
    classroom: '教学楼A-302',
    startTime: '10:10',
    endTime: '11:50',
    timePeriod: '第二节',
    isCurrent: false,
    isUpcoming: true
  },
  {
    id: 3,
    name: '英语',
    teacher: '王老师',
    classroom: '教学楼A-303',
    startTime: '14:00',
    endTime: '15:40',
    timePeriod: '第三节',
    isCurrent: false,
    isUpcoming: false
  }
])

// 近期成绩
const recentScores = ref([
  {
    id: 1,
    examName: '第一次月考',
    examDate: '2024-10-08',
    courseName: '数学',
    score: 85,
    classAvg: 78.5,
    ranking: 12,
    totalStudents: 45,
    fullScore: 100
  },
  {
    id: 2,
    examName: '第一次月考',
    examDate: '2024-10-09',
    courseName: '语文',
    score: 92,
    classAvg: 85.2,
    ranking: 5,
    totalStudents: 45,
    fullScore: 100
  },
  {
    id: 3,
    examName: '第一次月考',
    examDate: '2024-10-10',
    courseName: '英语',
    score: 88,
    classAvg: 82.3,
    ranking: 8,
    totalStudents: 45,
    fullScore: 100
  },
  {
    id: 4,
    examName: '数学小测',
    examDate: '2024-10-15',
    courseName: '数学',
    score: 90,
    classAvg: 80.1,
    ranking: 6,
    totalStudents: 45,
    fullScore: 100
  }
])

// 通知公告
const notifications = ref([
  {
    id: 1,
    type: 'primary',
    typeText: '班级通知',
    title: '关于期中考试安排的通知',
    publisher: '班主任 张老师',
    time: '今天 08:30',
    read: false
  },
  {
    id: 2,
    type: 'warning',
    typeText: '学校通知',
    title: '校园安全月活动通知',
    publisher: '校长办公室',
    time: '昨天 15:20',
    read: true
  },
  {
    id: 3,
    type: 'success',
    typeText: '教学通知',
    title: '下周数学测试安排',
    publisher: '数学组',
    time: '昨天 10:15',
    read: false
  },
  {
    id: 4,
    type: 'info',
    typeText: '活动通知',
    title: '秋季运动会报名开始',
    publisher: '体育部',
    time: '前天 14:00',
    read: true
  }
])

// 考勤统计
const attendanceStats = ref({
  present: 18,
  absent: 0,
  late: 1,
  leave: 1,
  total: 20
})

const attendanceDateRange = ref('本月 (10月)')

// 快捷操作
const quickActions = ref([
  { id: 1, label: '我的课程', icon: 'Notebook', path: '/student/courses' },
  { id: 2, label: '成绩查询', icon: 'Document', path: '/student/grades' },
  { id: 3, label: '考勤查看', icon: 'Calendar', path: '/student/attendance' },
  { id: 4, label: '个人信息', icon: 'User', path: '/student/profile' },
  { id: 5, label: '消息中心', icon: 'Message', path: '/student/messages' },
  { id: 6, label: '系统设置', icon: 'Setting', path: '/student/settings' }
])

// 计算属性
const unreadNotifications = computed(() => {
  return notifications.value.filter(n => !n.read).length
})

// 初始化日期时间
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
  
  // 更新统计信息
  todayCourseCount.value = todayCourses.value.length
}

// 获取课程标签类型
const getCourseTagType = (course) => {
  if (course.isCurrent) return 'success'
  if (course.isUpcoming) return 'warning'
  return 'info'
}

// 获取课程状态
const getCourseStatus = (course) => {
  if (course.isCurrent) return '进行中'
  if (course.isUpcoming) return '待上课'
  return '已结束'
}

// 获取成绩样式
const getScoreClass = (score) => {
  if (score >= 90) return 'score-excellent'
  if (score >= 80) return 'score-good'
  if (score >= 60) return 'score-pass'
  return 'score-fail'
}

// 获取排名类型
const getRankingType = (ranking, total) => {
  const rate = ranking / total
  if (rate <= 0.2) return 'success'  // 前20%
  if (rate <= 0.5) return 'warning'  // 前50%
  return 'danger'  // 后50%
}

// 获取考勤率颜色
const getAttendanceColor = (percentage) => {
  if (percentage >= 95) return '#67C23A'
  if (percentage >= 90) return '#E6A23C'
  return '#F56C6C'
}

// 事件处理
const handleViewAllCourses = () => {
  router.push('/student/courses')
}

const handleViewAllScores = () => {
  router.push('/student/grades')
}

const handleViewScoreDetail = (score) => {
  ElMessage.info(`查看${score.courseName}成绩详情`)
  // 这里可以跳转到成绩详情页面
}

const handleViewAllNotifications = () => {
  ElMessage.info('查看所有通知')
  // 这里可以跳转到通知列表页面
}

const handleViewNotification = (notification) => {
  // 标记为已读
  notification.read = true
  ElMessage.info(`查看通知：${notification.title}`)
}

const handleViewAttendanceDetail = () => {
  router.push('/student/attendance')
}

const handleApplyLeave = () => {
  ElMessage.info('打开请假申请')
  // 这里可以打开请假申请对话框
}

const handleQuickAction = (action) => {
  if (action.path) {
    router.push(action.path)
  } else {
    ElMessage.info(`执行操作：${action.label}`)
  }
}

// 初始化
onMounted(() => {
  initDateTime()
  
  // 模拟加载学生信息
  setTimeout(() => {
    studentInfo.value = {
      name: '张三',
      studentId: '20240001',
      className: '高一(1)班',
      classTeacher: '张老师',
      grade: '高一'
    }
    
    // 计算平均分
    if (recentScores.value.length > 0) {
      const total = recentScores.value.reduce((sum, score) => sum + score.score, 0)
      averageScore.value = (total / recentScores.value.length).toFixed(1)
    }
    
    // 计算出勤率
    const stats = attendanceStats.value
    const totalDays = stats.present + stats.absent + stats.late + stats.leave
    if (totalDays > 0) {
      const rate = ((stats.present + stats.leave) / totalDays * 100).toFixed(1)
      attendanceRate.value = `${rate}%`
    }
    
    // 更新待交作业数量（这里只是示例）
    pendingAssignments.value = 2
    
  }, 500)
})
</script>

<style scoped>
.student-dashboard {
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
  margin: 4px 0 12px 0;
  color: #606266;
}

.student-basic-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.student-id,
.class-teacher {
  font-size: 13px;
  color: #666;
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

.stat-item:nth-child(1) .stat-value { color: #409EFF; }
.stat-item:nth-child(2) .stat-value { color: #F56C6C; }
.stat-item:nth-child(3) .stat-value { color: #67C23A; }
.stat-item:nth-child(4) .stat-value { color: #E6A23C; }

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

.course-item:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.course-time {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 80px;
  margin-right: 16px;
}

.time-period {
  font-weight: 500;
  color: #409EFF;
  margin-bottom: 4px;
}

.time {
  font-size: 12px;
  color: #909399;
}

.course-info {
  flex: 1;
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
}

.teacher {
  color: #409EFF;
}

.classroom {
  color: #E6A23C;
}

.course-status {
  margin-left: 16px;
}

.empty-courses {
  padding: 40px 0;
}

/* 成绩表格样式 */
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

.class-avg {
  color: #909399;
  font-size: 13px;
}

.empty-scores {
  padding: 40px 0;
}

/* 通知样式 */
.notifications-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.notification-item:hover {
  background-color: #f5f7fa;
  border-color: #409EFF;
}

.notification-type {
  margin-right: 12px;
  min-width: 70px;
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
  line-height: 1.4;
}

.notification-info {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #909399;
  align-items: center;
}

.publisher {
  color: #409EFF;
}

.notification-arrow {
  color: #909399;
}

.empty-notifications {
  padding: 40px 0;
}

/* 考勤样式 */
.attendance-content {
  padding: 8px 0;
}

.attendance-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f5f7fa;
}

.stat-box {
  text-align: center;
}

.stat-box .stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 4px;
}

.attendance-present { color: #67C23A; }
.attendance-absent { color: #F56C6C; }
.attendance-late { color: #E6A23C; }
.attendance-leave { color: #409EFF; }

.stat-box .stat-label {
  font-size: 13px;
  color: #909399;
}

.attendance-date {
  font-size: 13px;
  color: #909399;
}

.attendance-rate {
  margin-bottom: 16px;
  text-align: center;
}

.rate-text {
  color: #606266;
  margin-bottom: 4px;
}

.rate-value {
  font-size: 32px;
  font-weight: bold;
  color: #67C23A;
  margin-bottom: 8px;
}

.attendance-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}

/* 快捷操作样式 */
.actions-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.action-item:hover {
  border-color: #409EFF;
  background-color: #ecf5ff;
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
}

.action-icon {
  margin-bottom: 8px;
  color: #409EFF;
}

.action-label {
  font-size: 13px;
  color: #606266;
  text-align: center;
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
  
  .course-status {
    margin-left: 0;
  }
  
  .notification-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .attendance-stats {
    flex-wrap: wrap;
    gap: 16px;
  }
  
  .stat-box {
    min-width: calc(50% - 8px);
  }
}

@media (max-width: 480px) {
  .quick-stats {
    flex-wrap: wrap;
    gap: 16px;
  }
  
  .stat-item {
    min-width: calc(50% - 8px);
  }
  
  .actions-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>