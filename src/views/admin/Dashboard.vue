<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h1>控制台</h1>
      <p>欢迎回来，{{ userStore.userInfo.name || '管理员'}}！</p>
    </div>

    <!-- 统计卡片 -->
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
                <div class="stat-label">学生总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="12" :sm="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon teacher">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value" v-loading="loading">
                  {{ formatNumber(statistics.teacherCount) }}
                </div>
                <div class="stat-label">教师总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="12" :sm="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon course">
                <el-icon><Notebook /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value" v-loading="loading">
                  {{ formatNumber(statistics.courseCount) }}
                </div>
                <div class="stat-label">课程总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="12" :sm="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon class">
                <el-icon><OfficeBuilding /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value" v-loading="loading">
                  {{ formatNumber(statistics.classCount) }}
                </div>
                <div class="stat-label">班级总数</div>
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
          <el-card header="学生人数趋势" class="chart-card">
            <div ref="studentTrendChart" style="height: 300px;"></div>
          </el-card>
        </el-col>
        <el-col :xs="24" :lg="12">
          <el-card header="课程分布" class="chart-card">
            <div ref="courseDistributionChart" style="height: 300px;"></div>
          </el-card>
        </el-col>
      </el-row>
      
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :xs="24" :lg="12">
          <el-card header="教师科目分布" class="chart-card">
            <div ref="teacherDistributionChart" style="height: 300px;"></div>
          </el-card>
        </el-col>
        <el-col :xs="24" :lg="12">
          <el-card header="班级人数统计" class="chart-card">
            <div ref="classStatisticsChart" style="height: 300px;"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 内容区域 -->
    <div class="dashboard-content">
      <el-row :gutter="20">
        <el-col :xs="24" :lg="16">
          <el-card header="最近活动">
            <el-timeline v-loading="loading">
              <el-timeline-item
                v-for="activity in activities"
                :key="activity.id"
                :timestamp="activity.time"
                :type="getActivityType(activity.type)"
              >
                {{ activity.content }}
              </el-timeline-item>
            </el-timeline>
            <div class="load-more" v-if="activities.length > 0">
              <el-button text @click="loadMoreActivities">加载更多</el-button>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="24" :lg="8">
          <el-card header="快捷操作">
            <div class="quick-actions">
              <el-button type="primary" @click="$router.push('/admin/students')" class="action-button">
                <el-icon><User /></el-icon>
                学生管理
              </el-button>
              <el-button type="success" @click="$router.push('/admin/teachers')" class="action-button">
                <el-icon><User /></el-icon>
                教师管理
              </el-button>
              <el-button type="warning" @click="$router.push('/admin/courses')" class="action-button">
                <el-icon><Notebook /></el-icon>
                课程管理
              </el-button>
              <!-- 添加角色管理按钮 -->
              <el-button type="danger" @click="$router.push('/admin/roles')" class="action-button">
                <el-icon><UserFilled /></el-icon>
                角色管理
              </el-button>
              <el-button type="primary" @click="$router.push('/admin/classes')" class="action-button" style="--el-button-bg-color: #b19cd9; --el-button-border-color: #b19cd9;">
                <el-icon><OfficeBuilding /></el-icon>
                班级管理
              </el-button>
              <el-button type="info" @click="toggleCharts" class="action-button">
                <el-icon><DataAnalysis /></el-icon>
                {{ showCharts ? '隐藏图表' : '显示图表' }}
              </el-button>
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
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { 
  User, 
  Notebook, 
  OfficeBuilding, 
  DataAnalysis,
  UserFilled  // 添加这一行
} from '@element-plus/icons-vue'

// API
//import { dashboardApi } from '@/api/dashboard'
import { mockDashboardData } from '@/api/mock/dashboard'

const userStore = useUserStore()

// 响应式数据
const loading = ref(true)
const showCharts = ref(true)
const lastUpdateTime = ref(new Date().toLocaleString())

const statistics = reactive({
  studentCount: 0,
  teacherCount: 0,
  courseCount: 0,
  classCount: 0
})

const activities = ref([])

// 图表引用
const studentTrendChart = ref(null)
const courseDistributionChart = ref(null)
const teacherDistributionChart = ref(null)
const classStatisticsChart = ref(null)

// 图表实例
let trendChartInstance = null
let courseChartInstance = null
let teacherChartInstance = null
let classChartInstance = null

// 格式化数字
const formatNumber = (num) => {
  return new Intl.NumberFormat().format(num)
}

// 获取活动类型
const getActivityType = (type) => {
  const typeMap = {
    login: 'primary',
    create: 'success',
    update: 'warning',
    delete: 'danger',
    system: 'info',
    application: ''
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
    // 这里可以加载更多活动记录
    ElMessage.info('已加载所有活动记录')
  } catch (error) {
    console.error('加载活动失败:', error)
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    loading.value = true
    
    // 使用模拟数据，实际开发中替换为API调用
    // const response = await dashboardApi.getStatistics()
    // Object.assign(statistics, response.data)
    
    // 使用模拟数据
    await new Promise(resolve => setTimeout(resolve, 800)) // 模拟网络延迟
    Object.assign(statistics, mockDashboardData.statistics)
    activities.value = mockDashboardData.activities
    
    lastUpdateTime.value = new Date().toLocaleString()
    
  } catch (error) {
    console.error('获取统计失败:', error)
    ElMessage.error('获取统计数据失败')
    
    // 失败时使用默认数据
    Object.assign(statistics, {
      studentCount: 0,
      teacherCount: 0,
      courseCount: 0,
      classCount: 0
    })
  } finally {
    loading.value = false
  }
}

// 初始化图表
const initCharts = () => {
  if (!showCharts.value) return
  
  // 学生趋势图
  if (studentTrendChart.value) {
    trendChartInstance = echarts.init(studentTrendChart.value)
    const trendOption = {
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: mockDashboardData.studentTrend.dates
      },
      yAxis: {
        type: 'value'
      },
      series: [{
        data: mockDashboardData.studentTrend.counts,
        type: 'line',
        smooth: true,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        },
        lineStyle: {
          color: '#409EFF'
        },
        itemStyle: {
          color: '#409EFF'
        }
      }],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      }
    }
    trendChartInstance.setOption(trendOption)
  }

  // 课程分布图
  if (courseDistributionChart.value) {
    courseChartInstance = echarts.init(courseDistributionChart.value)
    const courseOption = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [{
        name: '课程分布',
        type: 'pie',
        radius: '50%',
        data: mockDashboardData.courseDistribution,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }]
    }
    courseChartInstance.setOption(courseOption)
  }

  // 教师分布图
  if (teacherDistributionChart.value) {
    teacherChartInstance = echarts.init(teacherDistributionChart.value)
    const teacherOption = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center'
      },
      series: [{
        name: '教师分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: mockDashboardData.teacherSubjectDistribution
      }]
    }
    teacherChartInstance.setOption(teacherOption)
  }

  // 班级统计图
  if (classStatisticsChart.value) {
    classChartInstance = echarts.init(classStatisticsChart.value)
    const classOption = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      xAxis: {
        type: 'category',
        data: mockDashboardData.classStatistics.map(item => item.className)
      },
      yAxis: {
        type: 'value'
      },
      series: [{
        data: mockDashboardData.classStatistics.map(item => item.studentCount),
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
    classChartInstance.setOption(classOption)
  }
}

// 窗口大小变化时重绘图表
const handleResize = () => {
  if (trendChartInstance) trendChartInstance.resize()
  if (courseChartInstance) courseChartInstance.resize()
  if (teacherChartInstance) teacherChartInstance.resize()
  if (classChartInstance) classChartInstance.resize()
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
  if (trendChartInstance) trendChartInstance.dispose()
  if (courseChartInstance) courseChartInstance.dispose()
  if (teacherChartInstance) teacherChartInstance.dispose()
  if (classChartInstance) classChartInstance.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.dashboard-container {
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

.stat-icon.teacher {
  background: #67C23A;
}

.stat-icon.course {
  background: #E6A23C;
}

.stat-icon.class {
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

/* 确保图标和文字对齐 */
.quick-actions .action-button .el-icon {
  margin-right: 8px;
}

/* 浅紫色按钮的悬停效果 */
.quick-actions .action-button[style*="--el-button-bg-color: #b19cd9"]:hover {
  background-color: #9b87c5 !important;
  border-color: #9b87c5 !important;
}

.load-more {
  text-align: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.system-info {
  font-size: 14px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.info-item .label {
  color: #909399;
}

.info-item .value {
  color: #303133;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .dashboard-container {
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
}
</style>