<template>
  <div class="teacher-dashboard-container">
    <div class="dashboard-header">
      <h1>班主任工作台</h1>
      <p>欢迎回来，{{ userStore.userInfo.name || '班主任' }}！今天是 {{ currentDate }}</p>
    </div>

    <!-- 班级核心数据统计 -->
    <div class="stat-cards">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon student">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value" v-loading="loading">
                  {{ formatNumber(statistics.studentCount) }}
                </div>
                <div class="stat-label">班级学生</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="12" :sm="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon attendance">
                <el-icon><Calendar /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value" v-loading="loading">
                  {{ statistics.attendanceRate }}
                </div>
                <div class="stat-label">今日出勤率</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="12" :sm="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon score">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value" v-loading="loading">
                  {{ statistics.averageScore }}
                </div>
                <div class="stat-label">平均成绩</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="12" :sm="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon task">
                <el-icon><Bell /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value" v-loading="loading">
                  {{ formatNumber(statistics.pendingTasks) }}
                </div>
                <div class="stat-label">待办事项</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 图表区域 -->
    <div class="chart-section" v-if="showCharts">
      <el-row :gutter="20">
        <el-col :xs="24" :lg="12">
          <el-card header="学生出勤趋势" class="chart-card">
            <div ref="attendanceChart" style="height: 300px;"></div>
          </el-card>
        </el-col>
        <el-col :xs="24" :lg="12">
          <el-card header="成绩分布" class="chart-card">
            <div ref="scoreDistributionChart" style="height: 300px;"></div>
          </el-card>
        </el-col>
      </el-row>
      
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :xs="24" :lg="12">
          <el-card header="班级活动统计" class="chart-card">
            <div ref="activityChart" style="height: 300px;"></div>
          </el-card>
        </el-col>
        <el-col :xs="24" :lg="12">
          <el-card header="学生表现评级" class="chart-card">
            <div ref="performanceChart" style="height: 300px;"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 内容区域 -->
    <div class="dashboard-content">
      <el-row :gutter="20">
        <el-col :xs="24" :lg="16">
          <!-- 左侧：班级动态和待办事项 -->
          <el-row :gutter="20">
            <el-col :xs="24" :lg="12">
              <el-card header="班级动态" class="dynamic-card">
                <el-timeline v-loading="loading">
                  <el-timeline-item
                    v-for="activity in classActivities"
                    :key="activity.id"
                    :timestamp="activity.time"
                    :type="getActivityType(activity.type)"
                    :icon="getActivityIcon(activity.type)"
                  >
                    <div class="activity-content">
                      <div class="activity-title">{{ activity.title }}</div>
                      <div class="activity-desc">{{ activity.description }}</div>
                    </div>
                  </el-timeline-item>
                </el-timeline>
                <div class="load-more" v-if="classActivities.length > 0">
                  <el-button text @click="loadMoreActivities">查看更多动态</el-button>
                </div>
              </el-card>
            </el-col>
            <el-col :xs="24" :lg="12">
              <el-card header="待办事项" class="task-card">
                <template #header>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span>待办事项</span>
                    <el-tag type="success" size="small">
                      已完成: {{ completedTasks }}/{{ pendingTasks.length }}
                    </el-tag>
                  </div>
                </template>
                <div class="task-list">
                  <div 
                    v-for="task in pendingTasks" 
                    :key="task.id"
                    class="task-item"
                    :class="{ urgent: task.priority === 'high' }"
                  >
                    <div class="task-checkbox">
                      <el-checkbox v-model="task.completed" @change="handleTaskComplete(task)" />
                    </div>
                    <div class="task-content">
                      <div class="task-title">{{ task.title }}</div>
                      <div class="task-meta">
                        <el-tag 
                          :type="getTaskType(task.type)" 
                          size="small"
                        >
                          {{ task.typeText }}
                        </el-tag>
                        <span class="task-time">{{ task.deadline }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="task-actions">
                  <el-button text @click="handleAddTask">添加待办</el-button>
                  <el-button text @click="handleViewAllTasks">查看全部</el-button>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <!-- 学生表现提醒 -->
          <el-card header="学生表现提醒" style="margin-top: 20px;">
            <el-table
              :data="studentAlerts"
              style="width: 100%"
              v-loading="loading"
            >
              <el-table-column prop="studentName" label="学生姓名" width="100" />
              <el-table-column prop="className" label="班级" width="100" />
              <el-table-column prop="alertType" label="提醒类型" width="120">
                <template #default="scope">
                  <el-tag :type="getAlertType(scope.row.alertType)" size="small">
                    {{ scope.row.alertTypeText }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="描述" show-overflow-tooltip />
              <el-table-column prop="date" label="日期" width="120" />
              <el-table-column label="操作" width="100">
                <template #default="scope">
                  <el-button link type="primary" size="small" @click="handleViewStudent(scope.row)">
                    查看
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
        
        <el-col :xs="24" :lg="8">
          <!-- 右侧：快捷操作和班级信息 -->
          <el-card header="快捷操作" class="quick-actions-card">
            <div class="quick-actions">
              <el-button 
                type="primary" 
                @click="$router.push('/teacher/students')" 
                class="action-button"
              >
                <el-icon><User /></el-icon>
                班级学生管理
              </el-button>
              <el-button 
                type="success" 
                @click="$router.push('/teacher/attendance')" 
                class="action-button"
              >
                <el-icon><Calendar /></el-icon>
                考勤登记
              </el-button>
              <el-button 
                type="warning" 
                @click="handleScoreEntry" 
                class="action-button"
              >
                <el-icon><EditPen /></el-icon>
                成绩录入
              </el-button>
              <el-button 
                type="info" 
                @click="handleParentContact" 
                class="action-button"
              >
                <el-icon><Phone /></el-icon>
                家校沟通
              </el-button>
              <el-button 
                type="danger" 
                @click="handleRewardPunishment" 
                class="action-button"
              >
                <el-icon><Trophy /></el-icon>
                奖惩登记
              </el-button>
              <el-button 
                type="primary" 
                @click="toggleCharts" 
                class="action-button"
                style="--el-button-bg-color: #b19cd9; --el-button-border-color: #b19cd9;"
              >
                <el-icon><DataAnalysis /></el-icon>
                {{ showCharts ? '隐藏图表' : '显示图表' }}
              </el-button>
            </div>
            
            <!-- 班级信息 -->
            <div class="class-info" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #ebeef5;">
              <div class="info-header">
                <el-icon><School /></el-icon>
                <span>班级信息</span>
              </div>
              <div class="info-item">
                <span class="label">班级名称:</span>
                <span class="value">{{ classInfo.className }}</span>
              </div>
              <div class="info-item">
                <span class="label">年级:</span>
                <span class="value">{{ classInfo.grade }}</span>
              </div>
              <div class="info-item">
                <span class="label">学生人数:</span>
                <span class="value">{{ classInfo.studentCount }}人</span>
              </div>
              <div class="info-item">
                <span class="label">班主任:</span>
                <span class="value">{{ classInfo.teacherName }}</span>
              </div>
              <div class="info-item">
                <span class="label">学期:</span>
                <span class="value">{{ classInfo.semester }}</span>
              </div>
            </div>

            <!-- 系统信息 -->
            <div class="system-info" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #ebeef5;">
              <div class="info-item">
                <span class="label">系统版本:</span>
                <span class="value">v1.0.0</span>
              </div>
              <div class="info-item">
                <span class="label">最后更新:</span>
                <span class="value">{{ lastUpdateTime }}</span>
              </div>
              <div class="info-item">
                <span class="label">数据状态:</span>
                <el-tag type="success" size="small">正常</el-tag>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { 
  User, 
  Calendar, 
  TrendCharts, 
  Bell, 
  DataAnalysis,
  EditPen,
  Phone,
  Trophy,
  School
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const loading = ref(true)
const showCharts = ref(true)
const lastUpdateTime = ref(new Date().toLocaleString())
const currentDate = ref(new Date().toLocaleDateString('zh-CN', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric',
  weekday: 'long'
}))

// 统计数据
const statistics = reactive({
  studentCount: 0,
  attendanceRate: '0%',
  averageScore: 0,
  pendingTasks: 0
})

// 班级信息
const classInfo = reactive({
  className: '',
  grade: '',
  studentCount: 0,
  teacherName: '',
  semester: ''
})

// 班级动态
const classActivities = ref([])

// 待办事项
const pendingTasks = ref([])

// 学生提醒
const studentAlerts = ref([])

// 图表引用
const attendanceChart = ref(null)
const scoreDistributionChart = ref(null)
const activityChart = ref(null)
const performanceChart = ref(null)

// 图表实例
let attendanceChartInstance = null
let scoreChartInstance = null
let activityChartInstance = null
let performanceChartInstance = null

// 计算属性
const completedTasks = computed(() => {
  return pendingTasks.value.filter(task => task.completed).length
})

// 格式化数字
const formatNumber = (num) => {
  return new Intl.NumberFormat().format(num)
}

// 获取活动类型
const getActivityType = (type) => {
  const typeMap = {
    attendance: 'primary',
    score: 'success',
    reward: 'warning',
    punishment: 'danger',
    notice: 'info'
  }
  return typeMap[type] || ''
}

// 获取活动图标
const getActivityIcon = (type) => {
  const iconMap = {
    attendance: Calendar,
    score: TrendCharts,
    reward: Trophy,
    punishment: Bell,
    notice: Bell
  }
  return iconMap[type] || Bell
}

// 获取任务类型
const getTaskType = (type) => {
  const typeMap = {
    attendance: 'primary',
    score: 'success',
    parent: 'warning',
    meeting: 'info',
    other: ''
  }
  return typeMap[type] || ''
}

// 获取提醒类型
const getAlertType = (type) => {
  const typeMap = {
    attendance: 'warning',
    score: 'danger',
    behavior: 'info',
    other: ''
  }
  return typeMap[type] || ''
}

// 切换图表显示
const toggleCharts = () => {
  showCharts.value = !showCharts.value
  if (showCharts.value) {
    nextTick(() => {
      initCharts()
    })
  }
}

// 加载更多活动
const loadMoreActivities = async () => {
  try {
    ElMessage.info('已加载所有动态')
  } catch (error) {
    console.error('加载动态失败:', error)
  }
}

// 完成任务
const handleTaskComplete = (task) => {
  if (task.completed) {
    statistics.pendingTasks = Math.max(0, statistics.pendingTasks - 1)
    ElMessage.success(`已完成: ${task.title}`)
  } else {
    statistics.pendingTasks += 1
  }
}

// 添加待办
const handleAddTask = () => {
  ElMessage.info('打开添加待办对话框')
}

// 查看所有任务
const handleViewAllTasks = () => {
  ElMessage.info('跳转到任务管理页面')
}

// 查看学生
const handleViewStudent = (student) => {
  router.push(`/teacher/students?studentId=${student.studentId}`)
}

// 成绩录入
const handleScoreEntry = () => {
  router.push('/teacher/scores')
}

// 家校沟通
const handleParentContact = () => {
  router.push('/teacher/communication')
}

// 奖惩登记
const handleRewardPunishment = () => {
  router.push('/teacher/rewards')
}

// 模拟数据
const mockTeacherDashboardData = {
  statistics: {
    studentCount: 45,
    attendanceRate: '96.5%',
    averageScore: 82.5,
    pendingTasks: 5
  },
  classInfo: {
    className: '高一(1)班',
    grade: '高一',
    studentCount: 45,
    teacherName: '张老师',
    semester: '2024-2025学年第一学期'
  },
  activities: [
    {
      id: 1,
      type: 'attendance',
      title: '今日考勤完成',
      description: '已完成今日学生考勤登记，2人请假',
      time: '今天 08:30'
    },
    {
      id: 2,
      type: 'score',
      title: '数学月考成绩发布',
      description: '数学月考成绩已录入系统',
      time: '昨天 16:20'
    },
    {
      id: 3,
      type: 'notice',
      title: '家长会通知',
      description: '发布了本周五家长会通知',
      time: '昨天 14:15'
    }
  ],
  tasks: [
    {
      id: 1,
      title: '批改语文作业',
      type: 'score',
      typeText: '作业批改',
      deadline: '今天',
      completed: false,
      priority: 'high'
    },
    {
      id: 2,
      title: '联系张三家长',
      type: 'parent',
      typeText: '家校沟通',
      deadline: '明天',
      completed: false,
      priority: 'medium'
    },
    {
      id: 3,
      title: '准备班会材料',
      type: 'meeting',
      typeText: '会议准备',
      deadline: '本周五',
      completed: true,
      priority: 'medium'
    }
  ],
  alerts: [
    {
      id: 1,
      studentName: '李四',
      className: '高一(1)班',
      alertType: 'attendance',
      alertTypeText: '考勤异常',
      description: '连续3天迟到',
      date: '2024-01-20'
    },
    {
      id: 2,
      studentName: '王五',
      className: '高一(1)班',
      alertType: 'score',
      alertTypeText: '成绩下降',
      description: '数学成绩下降15分',
      date: '2024-01-19'
    }
  ]
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    loading.value = true
    
    // 使用模拟数据
    await new Promise(resolve => setTimeout(resolve, 800))
    Object.assign(statistics, mockTeacherDashboardData.statistics)
    Object.assign(classInfo, mockTeacherDashboardData.classInfo)
    classActivities.value = mockTeacherDashboardData.activities
    pendingTasks.value = mockTeacherDashboardData.tasks
    studentAlerts.value = mockTeacherDashboardData.alerts
    
    lastUpdateTime.value = new Date().toLocaleString()
    
  } catch (error) {
    console.error('获取统计失败:', error)
    ElMessage.error('获取统计数据失败')
  } finally {
    loading.value = false
  }
}

// 初始化图表
const initCharts = () => {
  if (!showCharts.value) return
  
  // 出勤趋势图
  if (attendanceChart.value) {
    attendanceChartInstance = echarts.init(attendanceChart.value)
    const attendanceOption = {
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      },
      yAxis: {
        type: 'value',
        max: 100,
        axisLabel: {
          formatter: '{value}%'
        }
      },
      series: [{
        data: [98, 96, 97, 95, 96, 94, 92],
        type: 'line',
        smooth: true,
        lineStyle: {
          color: '#409EFF'
        },
        itemStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        }
      }],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      }
    }
    attendanceChartInstance.setOption(attendanceOption)
  }

  // 成绩分布图
  if (scoreDistributionChart.value) {
    scoreChartInstance = echarts.init(scoreDistributionChart.value)
    const scoreOption = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [{
        name: '成绩分布',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 8, name: '优秀 (90-100)' },
          { value: 15, name: '良好 (80-89)' },
          { value: 12, name: '中等 (70-79)' },
          { value: 7, name: '及格 (60-69)' },
          { value: 3, name: '不及格 (<60)' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }]
    }
    scoreChartInstance.setOption(scoreOption)
  }

  // 活动统计图
  if (activityChart.value) {
    activityChartInstance = echarts.init(activityChart.value)
    const activityOption = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      xAxis: {
        type: 'category',
        data: ['班会', '家长会', '课外活动', '考试', '其他']
      },
      yAxis: {
        type: 'value'
      },
      series: [{
        data: [5, 3, 8, 4, 2],
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      }
    }
    activityChartInstance.setOption(activityOption)
  }

  // 表现评级图
  if (performanceChart.value) {
    performanceChartInstance = echarts.init(performanceChart.value)
    const performanceOption = {
      tooltip: {
        trigger: 'item'
      },
      radar: {
        indicator: [
          { name: '学习成绩', max: 100 },
          { name: '课堂表现', max: 100 },
          { name: '作业完成', max: 100 },
          { name: '出勤情况', max: 100 },
          { name: '行为规范', max: 100 }
        ]
      },
      series: [{
        type: 'radar',
        data: [
          {
            value: [85, 90, 88, 95, 92],
            name: '班级平均',
            areaStyle: {
              color: 'rgba(64, 158, 255, 0.3)'
            },
            lineStyle: {
              color: '#409EFF'
            }
          }
        ]
      }]
    }
    performanceChartInstance.setOption(performanceOption)
  }
}

// 窗口大小变化时重绘图表
const handleResize = () => {
  if (attendanceChartInstance) attendanceChartInstance.resize()
  if (scoreChartInstance) scoreChartInstance.resize()
  if (activityChartInstance) activityChartInstance.resize()
  if (performanceChartInstance) performanceChartInstance.resize()
}

// 生命周期
onMounted(async () => {
  await fetchStatistics()
  if (showCharts.value) {
    nextTick(() => {
      initCharts()
    })
  }
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (attendanceChartInstance) attendanceChartInstance.dispose()
  if (scoreChartInstance) scoreChartInstance.dispose()
  if (activityChartInstance) activityChartInstance.dispose()
  if (performanceChartInstance) performanceChartInstance.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.teacher-dashboard-container {
  padding: 20px;
}

.dashboard-header {
  margin-bottom: 30px;
}

.dashboard-header h1 {
  margin-bottom: 8px;
  color: #303133;
  font-size: 24px;
}

.dashboard-header p {
  color: #909399;
  margin: 0;
}

.stat-cards {
  margin-bottom: 30px;
}

.stat-card {
  border-radius: 8px;
  border: none;
}

.stat-card:hover {
  transform: translateY(-2px);
  transition: transform 0.3s ease;
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 24px;
  color: white;
}

.stat-icon.student {
  background: #409EFF;
}

.stat-icon.attendance {
  background: #67C23A;
}

.stat-icon.score {
  background: #E6A23C;
}

.stat-icon.task {
  background: #F56C6C;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
  min-height: 32px;
  display: flex;
  align-items: center;
}

.stat-label {
  color: #909399;
  font-size: 14px;
}

.chart-section {
  margin-bottom: 30px;
}

.chart-card {
  border-radius: 8px;
  border: none;
}

/* 动态卡片 */
.dynamic-card {
  height: 100%;
}

.activity-content {
  padding: 4px 0;
}

.activity-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.activity-desc {
  color: #909399;
  font-size: 13px;
}

/* 任务卡片 */
.task-card {
  height: 100%;
}

.task-list {
  max-height: 300px;
  overflow-y: auto;
}

.task-item {
  display: flex;
  align-items: flex-start;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.task-item:last-child {
  border-bottom: none;
}

.task-item.urgent {
  background: #fff2f2;
  margin: 0 -20px;
  padding: 12px 20px;
}

.task-checkbox {
  margin-right: 12px;
  margin-top: 2px;
}

.task-content {
  flex: 1;
}

.task-title {
  margin-bottom: 4px;
  line-height: 1.4;
}

.task-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-time {
  font-size: 12px;
  color: #909399;
}

.task-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

/* 快捷操作 */
.quick-actions-card {
  height: 100%;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-actions .action-button {
  justify-content: flex-start;
  width: 100%;
  padding: 12px 16px;
  height: auto;
  min-height: 44px;
}

.quick-actions .action-button .el-icon {
  margin-right: 8px;
}

/* 班级信息 */
.class-info .info-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-weight: 500;
  color: #303133;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
}

.info-item .label {
  color: #909399;
}

.info-item .value {
  color: #303133;
  font-weight: 500;
}

.system-info {
  font-size: 14px;
}

.load-more {
  text-align: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .teacher-dashboard-container {
    padding: 10px;
  }
  
  .stat-content {
    flex-direction: column;
    text-align: center;
  }
  
  .stat-icon {
    margin-right: 0;
    margin-bottom: 8px;
  }
  
  .task-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .task-checkbox {
    margin-bottom: 8px;
  }
}
</style>