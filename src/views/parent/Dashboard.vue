<template>
  <div class="parent-dashboard">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <el-card>
        <div class="welcome-content">
          <div class="welcome-text">
            <h2>欢迎回来，{{ parentInfo.name || '家长' }}！</h2>
            <p>今天是{{ currentDate }} {{ currentWeek }}</p>
            <div class="parent-basic-info">
              <el-tag type="success">家长角色</el-tag>
              <span class="parent-id">账号：{{ parentInfo.username }}</span>
            </div>
          </div>
          
          <!-- 孩子选择器 -->
          <div class="child-selector" v-if="children.length > 0">
            <div class="selector-label">选择孩子：</div>
            <el-select 
              v-model="selectedChildId" 
              placeholder="请选择孩子" 
              size="medium"
              @change="handleChildChange"
              style="width: 200px;"
            >
              <el-option
                v-for="child in children"
                :key="child.id"
                :label="`${child.name} - ${child.className}`"
                :value="child.id"
              >
                <div class="child-option">
                  <span class="child-name">{{ child.name }}</span>
                  <span class="child-class">{{ child.className }}</span>
                </div>
              </el-option>
            </el-select>
          </div>
          
          <div class="quick-stats">
            <div class="stat-item">
              <div class="stat-value">{{ selectedChild ? selectedChild.courseCount : 0 }}</div>
              <div class="stat-label">孩子课程</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ unreadMessages }}</div>
              <div class="stat-label">未读消息</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ selectedChild ? selectedChild.attendanceRate : '0%' }}</div>
              <div class="stat-label">出勤率</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ selectedChild ? selectedChild.averageScore : '0' }}</div>
              <div class="stat-label">平均分</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 主内容区域 -->
    <div class="dashboard-content">
      <!-- 左侧：孩子核心信息 -->
      <div class="left-column">
        <!-- 孩子信息卡片 -->
        <el-card class="child-info-card" v-if="selectedChild">
          <template #header>
            <div class="card-header">
              <span>孩子信息</span>
              <el-button 
                type="primary" 
                link 
                @click="handleViewChildDetail"
              >
                查看详情
              </el-button>
            </div>
          </template>
          <div class="child-detail">
            <div class="child-avatar">
              <el-avatar :size="60" :src="selectedChild.avatar">
                {{ selectedChild.name.charAt(0) }}
              </el-avatar>
            </div>
            <div class="child-info">
              <div class="child-name-row">
                <span class="child-name">{{ selectedChild.name }}</span>
                <el-tag type="primary">{{ selectedChild.gender }}</el-tag>
              </div>
              <div class="child-meta">
                <div class="meta-item">
                  <el-icon><User /></el-icon>
                  <span>学号：{{ selectedChild.studentId }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><OfficeBuilding /></el-icon>
                  <span>班级：{{ selectedChild.className }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><User /></el-icon>
                  <span>班主任：{{ selectedChild.classTeacher }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><Phone /></el-icon>
                  <span>联系电话：{{ selectedChild.phone }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 孩子今日课程 -->
        <el-card class="today-courses">
          <template #header>
            <div class="card-header">
              <span>孩子今日课程</span>
              <el-button type="primary" link @click="handleViewAllCourses">
                查看完整课表
              </el-button>
            </div>
          </template>
          <div class="courses-list">
            <div 
              v-for="course in childTodayCourses" 
              :key="course.id"
              class="course-item"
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
            <div v-if="childTodayCourses.length === 0" class="empty-courses">
              <el-empty description="今日暂无课程" />
            </div>
          </div>
        </el-card>

        <!-- 孩子近期成绩 -->
        <el-card class="recent-scores">
          <template #header>
            <div class="card-header">
              <span>孩子近期成绩</span>
              <el-button type="primary" link @click="handleViewAllScores">
                查看全部成绩
              </el-button>
            </div>
          </template>
          <el-table 
            :data="childRecentScores" 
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
          <div v-if="childRecentScores.length === 0" class="empty-scores">
            <el-empty description="暂无成绩数据" />
          </div>
        </el-card>
      </div>

      <!-- 右侧：通知和快捷操作 -->
      <div class="right-column">
        <!-- 家校消息 -->
        <el-card class="messages">
          <template #header>
            <div class="card-header">
              <span>家校消息</span>
              <el-button type="primary" link @click="handleViewAllMessages">
                查看更多
              </el-button>
            </div>
          </template>
          <div class="messages-list">
            <div 
              v-for="message in messages" 
              :key="message.id"
              class="message-item"
              @click="handleViewMessage(message)"
              :class="{ 'unread': !message.read }"
            >
              <div class="message-type">
                <el-tag 
                  :type="message.type" 
                  size="small"
                >
                  {{ message.typeText }}
                </el-tag>
              </div>
              <div class="message-content">
                <div class="message-title">
                  {{ message.title }}
                </div>
                <div class="message-info">
                  <span class="sender">{{ message.sender }}</span>
                  <span class="time">{{ message.time }}</span>
                  <el-tag 
                    v-if="!message.read" 
                    type="danger" 
                    size="small"
                  >
                    未读
                  </el-tag>
                </div>
              </div>
              <div class="message-arrow">
                <el-icon><ArrowRight /></el-icon>
              </div>
            </div>
            <div v-if="messages.length === 0" class="empty-messages">
              <el-empty description="暂无消息" />
            </div>
          </div>
        </el-card>

        <!-- 孩子考勤状态 -->
        <el-card class="attendance-status">
          <template #header>
            <div class="card-header">
              <span>孩子考勤状态</span>
              <span class="attendance-date">{{ attendanceDateRange }}</span>
            </div>
          </template>
          <div class="attendance-content" v-if="selectedChild">
            <div class="attendance-stats">
              <div class="stat-box">
                <div class="stat-value attendance-present">{{ childAttendanceStats.present }}</div>
                <div class="stat-label">出勤</div>
              </div>
              <div class="stat-box">
                <div class="stat-value attendance-absent">{{ childAttendanceStats.absent }}</div>
                <div class="stat-label">缺勤</div>
              </div>
              <div class="stat-box">
                <div class="stat-value attendance-late">{{ childAttendanceStats.late }}</div>
                <div class="stat-label">迟到</div>
              </div>
              <div class="stat-box">
                <div class="stat-value attendance-leave">{{ childAttendanceStats.leave }}</div>
                <div class="stat-label">请假</div>
              </div>
            </div>
            <div class="attendance-rate">
              <div class="rate-text">出勤率</div>
              <div class="rate-value">{{ selectedChild.attendanceRate }}</div>
              <el-progress 
                :percentage="parseAttendanceRate(selectedChild.attendanceRate)" 
                :color="getAttendanceColor(parseAttendanceRate(selectedChild.attendanceRate))"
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
                申请请假
              </el-button>
            </div>
          </div>
          <div v-else class="no-child-selected">
            <el-empty description="请先选择孩子" />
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
  Message,
  OfficeBuilding,
  Phone,
  School
} from '@element-plus/icons-vue'

// 路由
const router = useRouter()

// 家长基本信息
const parentInfo = ref({
  name: '张三家长',
  username: 'parent001',
  role: 'parent'
})

// 当前日期
const currentDate = ref('')
const currentWeek = ref('')

// 孩子列表
const children = ref([
  {
    id: 1,
    name: '张三',
    studentId: '20240001',
    className: '高一(1)班',
    classTeacher: '张老师',
    grade: '高一',
    gender: '男',
    phone: '13800138000',
    avatar: '',
    courseCount: 8,
    attendanceRate: '95%',
    averageScore: '85.5'
  },
  {
    id: 2,
    name: '李四',
    studentId: '20240002',
    className: '高一(2)班',
    classTeacher: '李老师',
    grade: '高一',
    gender: '女',
    phone: '13800138001',
    avatar: '',
    courseCount: 8,
    attendanceRate: '98%',
    averageScore: '92.0'
  }
])

// 当前选中的孩子ID
const selectedChildId = ref(null)

// 未读消息数量
const unreadMessages = ref(3)

// 快捷操作
const quickActions = ref([
  { id: 1, label: '孩子信息', icon: 'User', path: '/parent/child-info' },
  { id: 2, label: '成绩查看', icon: 'Document', path: '/parent/grades' },
  { id: 3, label: '家校消息', icon: 'Message', path: '/parent/messages' },
  { id: 4, label: '联系老师', icon: 'Phone', path: '' },
  { id: 5, label: '考勤详情', icon: 'Calendar', path: '' },
  { id: 6, label: '通知公告', icon: 'Bell', path: '' }
])

// 孩子今日课程
const childTodayCourses = ref([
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
  }
])

// 孩子近期成绩
const childRecentScores = ref([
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
  }
])

// 家校消息
const messages = ref([
  {
    id: 1,
    type: 'primary',
    typeText: '班主任',
    title: '关于期中考试安排的通知',
    sender: '班主任 张老师',
    time: '今天 08:30',
    read: false
  },
  {
    id: 2,
    type: 'warning',
    typeText: '学校通知',
    title: '校园安全月活动通知',
    sender: '校长办公室',
    time: '昨天 15:20',
    read: true
  },
  {
    id: 3,
    type: 'success',
    typeText: '老师反馈',
    title: '近期学习情况反馈',
    sender: '数学王老师',
    time: '昨天 10:15',
    read: false
  }
])

// 孩子考勤统计
const childAttendanceStats = ref({
  present: 18,
  absent: 0,
  late: 1,
  leave: 1,
  total: 20
})

const attendanceDateRange = ref('本月 (10月)')

// 计算属性：当前选中的孩子
const selectedChild = computed(() => {
  return children.value.find(child => child.id === selectedChildId.value)
})

// 计算属性：未读消息数量
const unreadMessagesCount = computed(() => {
  return messages.value.filter(msg => !msg.read).length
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
}

// 解析出勤率字符串
const parseAttendanceRate = (rateStr) => {
  return parseFloat(rateStr) || 0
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
const handleChildChange = (childId) => {
  ElMessage.success(`切换到孩子：${selectedChild.value.name}`)
  // 这里应该根据选中的孩子重新加载数据
  // loadChildData(childId)
}

const handleViewChildDetail = () => {
  if (selectedChildId.value) {
    router.push('/parent/child-info')
  } else {
    ElMessage.warning('请先选择孩子')
  }
}

const handleViewAllCourses = () => {
  if (selectedChildId.value) {
    ElMessage.info('查看孩子完整课表')
    // 这里可以跳转到课表页面
  } else {
    ElMessage.warning('请先选择孩子')
  }
}

const handleViewAllScores = () => {
  if (selectedChildId.value) {
    router.push('/parent/grades')
  } else {
    ElMessage.warning('请先选择孩子')
  }
}

const handleViewScoreDetail = (score) => {
  ElMessage.info(`查看${score.courseName}成绩详情`)
}

const handleViewAllMessages = () => {
  router.push('/parent/messages')
}

const handleViewMessage = (message) => {
  // 标记为已读
  message.read = true
  ElMessage.info(`查看消息：${message.title}`)
}

const handleViewAttendanceDetail = () => {
  if (selectedChildId.value) {
    ElMessage.info('查看孩子考勤详情')
    // 这里可以打开考勤详情弹窗或跳转页面
  } else {
    ElMessage.warning('请先选择孩子')
  }
}

const handleApplyLeave = () => {
  if (selectedChildId.value) {
    ElMessage.info('为孩子申请请假')
    // 这里可以打开请假申请对话框
  } else {
    ElMessage.warning('请先选择孩子')
  }
}

const handleQuickAction = (action) => {
  if (action.path) {
    if (action.path === '/parent/grades' || action.path === '/parent/messages') {
      // 这些页面不需要选择孩子
      router.push(action.path)
    } else if (selectedChildId.value) {
      router.push(action.path)
    } else {
      ElMessage.warning('请先选择孩子')
    }
  } else {
    ElMessage.info(`执行操作：${action.label}`)
  }
}

// 初始化
onMounted(() => {
  initDateTime()
  
  // 模拟加载家长信息
  setTimeout(() => {
    // 默认选中第一个孩子
    if (children.value.length > 0) {
      selectedChildId.value = children.value[0].id
    }
    
    // 更新未读消息数量
    unreadMessages.value = unreadMessagesCount.value
    
  }, 500)
})
</script>

<style scoped>
.parent-dashboard {
  padding: 20px;
}

.welcome-section {
  margin-bottom: 20px;
}

.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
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

.parent-basic-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.parent-id {
  font-size: 13px;
  color: #666;
}

.child-selector {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 10px 0;
}

.selector-label {
  font-size: 14px;
  color: #606266;
}

.child-option {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.child-name {
  font-weight: 500;
}

.child-class {
  font-size: 12px;
  color: #909399;
}

.quick-stats {
  display: flex;
  gap: 32px;
  margin-top: 20px;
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

/* 孩子信息卡片样式 */
.child-info-card {
  margin-bottom: 10px;
}

.child-detail {
  display: flex;
  align-items: center;
  gap: 20px;
}

.child-avatar {
  flex-shrink: 0;
}

.child-info {
  flex: 1;
}

.child-name-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.child-name {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.child-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
  font-size: 14px;
}

.meta-item .el-icon {
  color: #409EFF;
}

/* 课程列表样式 */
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

/* 消息列表样式 */
.messages-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.message-item.unread {
  border-left: 3px solid #409EFF;
  background-color: #f0f7ff;
}

.message-item:hover {
  background-color: #f5f7fa;
  border-color: #409EFF;
}

.message-type {
  margin-right: 12px;
  min-width: 70px;
}

.message-content {
  flex: 1;
}

.message-title {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
  line-height: 1.4;
}

.message-info {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #909399;
  align-items: center;
}

.sender {
  color: #409EFF;
}

.message-arrow {
  color: #909399;
}

.empty-messages {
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

.no-child-selected {
  padding: 40px 0;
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
  
  .child-selector {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .child-meta {
    grid-template-columns: 1fr;
  }
  
  .quick-stats {
    width: 100%;
    justify-content: space-around;
    flex-wrap: wrap;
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
  
  .message-item {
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