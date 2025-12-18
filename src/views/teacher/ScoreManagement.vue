<template>
  <div class="score-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="score-info">
            <span class="title">成绩管理</span>
            <div class="class-info" v-if="classInfo.className">
              <el-tag type="primary">{{ classInfo.grade }}</el-tag>
              <span class="class-name">{{ classInfo.className }}</span>
              <span class="score-summary">
                平均分: {{ classStats.average || '--' }} / 最高分: {{ classStats.highest || '--' }}
              </span>
              <span class="pass-rate" :class="getRateClass(classStats.passRate)">
                及格率: {{ classStats.passRate || '--' }}
              </span>
            </div>
          </div>
          <div class="header-actions">
            <el-button @click="handleExport">
              <el-icon><Download /></el-icon>
              导出成绩
            </el-button>
            <el-button @click="handleDownloadTemplate">
              <el-icon><Document /></el-icon>
              下载模板
            </el-button>
            <el-button type="primary" @click="handleRecordScore">
              <el-icon><Edit /></el-icon>
              录入成绩
            </el-button>
          </div>
        </div>
      </template>

      <!-- 选项卡 -->
      <el-tabs v-model="activeTab" class="score-tabs">
        <el-tab-pane label="成绩列表" name="list">
          <div class="score-list-section">
            <!-- 搜索条件 -->
            <el-form :model="searchForm" inline>
              <el-form-item label="学生姓名">
                <el-input
                  v-model="searchForm.studentName"
                  placeholder="请输入学生姓名"
                  clearable
                  style="width: 150px"
                />
              </el-form-item>
              <el-form-item label="课程">
                <el-select
                  v-model="searchForm.courseId"
                  placeholder="请选择课程"
                  clearable
                  style="width: 150px"
                >
                  <el-option 
                    v-for="course in courseOptions" 
                    :key="course.id"
                    :label="course.name"
                    :value="course.id"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="考试类型">
                <el-select
                  v-model="searchForm.examType"
                  placeholder="请选择类型"
                  clearable
                  style="width: 120px"
                >
                  <el-option label="期中考试" value="midterm" />
                  <el-option label="期末考试" value="final" />
                  <el-option label="单元测验" value="quiz" />
                  <el-option label="作业" value="homework" />
                </el-select>
              </el-form-item>
              <el-form-item label="考试时间">
                <el-date-picker
                  v-model="searchForm.examDateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  style="width: 240px"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSearch">
                  <el-icon><Search /></el-icon>
                  搜索
                </el-button>
                <el-button @click="handleReset">
                  <el-icon><Refresh /></el-icon>
                  重置
                </el-button>
              </el-form-item>
            </el-form>

            <!-- 成绩表格 -->
            <el-table
              v-loading="loading"
              :data="scoreList"
              style="width: 100%"
              @selection-change="handleSelectionChange"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="studentId" label="学号" width="100" />
              <el-table-column prop="studentName" label="姓名" width="90" />
              <el-table-column prop="courseName" label="课程" width="120" />
              <el-table-column prop="examType" label="考试类型" width="100">
                <template #default="scope">
                  <el-tag :type="getExamTypeTag(scope.row.examType)" size="small">
                    {{ getExamTypeText(scope.row.examType) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="score" label="成绩" width="90" align="center">
                <template #default="scope">
                  <span :class="getScoreClass(scope.row.score)">
                    {{ scope.row.score || '--' }}
                  </span>
                  <div style="color: #999; font-size: 12px">
                    {{ scope.row.fullScore ? `/ ${scope.row.fullScore}` : '' }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="grade" label="等级" width="80" align="center">
                <template #default="scope">
                  <el-tag :type="getGradeTag(scope.row.grade)" size="small">
                    {{ scope.row.grade || '--' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="ranking" label="排名" width="80" align="center">
                <template #default="scope">
                  <span v-if="scope.row.ranking" class="ranking">
                    第{{ scope.row.ranking }}名
                  </span>
                  <span v-else>--</span>
                </template>
              </el-table-column>
              <el-table-column prop="examDate" label="考试日期" width="120" />
              <el-table-column prop="teacherComment" label="评语" min-width="150">
                <template #default="scope">
                  <span class="comment" :title="scope.row.teacherComment">
                    {{ scope.row.teacherComment || '--' }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" fixed="right">
                <template #default="scope">
                  <el-button
                    type="primary"
                    link
                    size="small"
                    @click="handleEdit(scope.row)"
                  >
                    编辑
                  </el-button>
                  <el-button
                    type="danger"
                    link
                    size="small"
                    @click="handleDelete(scope.row)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-container">
              <div class="batch-actions" v-if="selectedScores.length > 0">
                <span>已选择 {{ selectedScores.length }} 项</span>
                <el-button type="primary" link @click="handleBatchExport">
                  批量导出
                </el-button>
                <el-button type="danger" link @click="handleBatchDelete">
                  批量删除
                </el-button>
              </div>
              <el-pagination
                v-model:current-page="pagination.currentPage"
                v-model:page-size="pagination.pageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="total"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
              />
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="成绩统计" name="stats">
          <div class="score-stats-section">
            <!-- 统计条件 -->
            <div class="stats-filter">
              <el-select
                v-model="statsForm.courseId"
                placeholder="请选择课程"
                clearable
                style="width: 200px; margin-right: 16px"
              >
                <el-option 
                  v-for="course in courseOptions" 
                  :key="course.id"
                  :label="course.name"
                  :value="course.id"
                />
              </el-select>
              <el-select
                v-model="statsForm.examType"
                placeholder="请选择考试类型"
                clearable
                style="width: 150px; margin-right: 16px"
              >
                <el-option label="期中考试" value="midterm" />
                <el-option label="期末考试" value="final" />
                <el-option label="所有考试" value="all" />
              </el-select>
              <el-button type="primary" @click="handleLoadStats">
                查询统计
              </el-button>
            </div>

            <!-- 统计卡片 -->
            <div class="stats-cards">
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">平均分</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ scoreStats.average || '--' }}</div>
                  <div class="stats-trend">
                    <span :class="getTrendClass(scoreStats.trend)">
                      <el-icon v-if="scoreStats.trend > 0"><Top /></el-icon>
                      <el-icon v-if="scoreStats.trend < 0"><Bottom /></el-icon>
                      {{ Math.abs(scoreStats.trend) || 0 }}
                    </span>
                    较上次考试
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">最高分</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ scoreStats.highest || '--' }}</div>
                  <div class="stats-label">
                    <span v-if="scoreStats.highestStudent">
                      {{ scoreStats.highestStudent }}
                    </span>
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">及格率</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ scoreStats.passRate || '--' }}</div>
                  <div class="stats-label">
                    不及格: {{ scoreStats.failCount || 0 }}人
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">优秀率</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ scoreStats.excellentRate || '--' }}</div>
                  <div class="stats-label">
                    优秀: {{ scoreStats.excellentCount || 0 }}人
                  </div>
                </div>
              </el-card>
            </div>

            <!-- 成绩分布图 -->
            <div class="distribution-chart">
              <el-card>
                <template #header>
                  <span>成绩分布图</span>
                </template>
                <div class="chart-container">
                  <div v-if="!showDistributionChart" class="chart-placeholder">
                    <el-empty description="选择课程查看成绩分布" />
                  </div>
                  <div v-else class="chart-real">
                    <!-- 成绩分布数据 -->
                    <div class="distribution-data">
                      <div 
                        v-for="(item, index) in distributionData" 
                        :key="index"
                        class="distribution-item"
                      >
                        <div class="range">{{ item.range }}</div>
                        <div class="bar-container">
                          <div 
                            class="bar" 
                            :style="{ width: item.percentage + '%' }"
                            :class="getRangeClass(item.range)"
                          ></div>
                        </div>
                        <div class="count">{{ item.count }}人 ({{ item.percentage }}%)</div>
                      </div>
                    </div>
                  </div>
                </div>
              </el-card>
            </div>

            <!-- 学生排名 -->
            <div class="ranking-table">
              <el-card>
                <template #header>
                  <div class="ranking-header">
                    <span>学生成绩排名</span>
                    <el-button 
                      type="primary" 
                      link
                      @click="handleExportRanking"
                    >
                      导出排名表
                    </el-button>
                  </div>
                </template>
                <el-table :data="rankingList" style="width: 100%">
                  <el-table-column prop="ranking" label="排名" width="80" align="center">
                    <template #default="scope">
                      <el-tag v-if="scope.row.ranking <= 3" type="success">
                        {{ scope.row.ranking }}
                      </el-tag>
                      <span v-else>{{ scope.row.ranking }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="studentName" label="姓名" width="100" />
                  <el-table-column prop="score" label="成绩" width="90" align="center">
                    <template #default="scope">
                      <span :class="getScoreClass(scope.row.score)">
                        {{ scope.row.score }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="grade" label="等级" width="80" align="center">
                    <template #default="scope">
                      <el-tag :type="getGradeTag(scope.row.grade)" size="small">
                        {{ scope.row.grade }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="progress" label="进步情况" width="100">
                    <template #default="scope">
                      <span :class="getProgressClass(scope.row.progress)">
                        <el-icon v-if="scope.row.progress > 0"><Top /></el-icon>
                        <el-icon v-if="scope.row.progress < 0"><Bottom /></el-icon>
                        {{ Math.abs(scope.row.progress) || 0 }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="teacherComment" label="评语" />
                </el-table>
              </el-card>
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="成绩预警" name="alerts">
          <div class="score-alerts-section">
            <!-- 预警统计 -->
            <div class="alert-stats">
              <el-card shadow="hover">
                <div class="alert-stats-content">
                  <div class="alert-item">
                    <div class="alert-count warning">{{ alertStats.warningCount || 0 }}</div>
                    <div class="alert-label">成绩下降预警</div>
                  </div>
                  <div class="alert-item">
                    <div class="alert-count danger">{{ alertStats.dangerCount || 0 }}</div>
                    <div class="alert-label">不及格预警</div>
                  </div>
                  <div class="alert-item">
                    <div class="alert-count info">{{ alertStats.infoCount || 0 }}</div>
                    <div class="alert-label">缺考记录</div>
                  </div>
                </div>
              </el-card>
            </div>

            <!-- 预警列表 -->
            <el-table :data="alertList" style="width: 100%">
              <el-table-column prop="studentName" label="学生" width="100" />
              <el-table-column prop="courseName" label="课程" width="120" />
              <el-table-column prop="alertType" label="预警类型" width="120">
                <template #default="scope">
                  <el-tag :type="getAlertTag(scope.row.alertType)" size="small">
                    {{ getAlertText(scope.row.alertType) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="预警描述" width="200" />
              <el-table-column prop="currentScore" label="当前成绩" width="90" align="center">
                <template #default="scope">
                  <span :class="getScoreClass(scope.row.currentScore)">
                    {{ scope.row.currentScore || '--' }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="previousScore" label="上次成绩" width="90" align="center">
                <template #default="scope">
                  <span>{{ scope.row.previousScore || '--' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="change" label="变化" width="80" align="center">
                <template #default="scope">
                  <span :class="getChangeClass(scope.row.change)">
                    {{ scope.row.change > 0 ? '+' : '' }}{{ scope.row.change || 0 }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="alertDate" label="预警时间" width="120" />
              <el-table-column label="操作" width="150" fixed="right">
                <template #default="scope">
                  <el-button
                    type="primary"
                    link
                    size="small"
                    @click="handleViewStudent(scope.row)"
                  >
                    查看详情
                  </el-button>
                  <el-button
                    type="warning"
                    link
                    size="small"
                    @click="handleContactParent(scope.row)"
                  >
                    联系家长
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 成绩录入/编辑对话框 -->
    <ScoreEntryDialog
      v-model="entryDialog.visible"
      :data="entryDialog.data"
      :class-info="classInfo"
      :course-options="courseOptions"
      @success="handleEntrySuccess"
    />
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { scoreApi } from '@/api/score'
//import { teacherApi } from '@/api/teacher'
import { exportToExcel } from '@/utils/excel'
import ScoreEntryDialog from './components/ScoreEntryDialog.vue'

// 导入图标组件
import { Search, Refresh, Download, Document, Edit, Top, Bottom } from '@element-plus/icons-vue'

export default {
  name: 'ScoreManagement',
  components: {
    ScoreEntryDialog,
    Search,
    Refresh,
    Download,
    Document,
    Edit,
    Top,
    Bottom
  },
  setup() {
    // 模拟数据
    const mockClassInfo = {
      id: 'C001',
      className: '高一(1)班',
      grade: '高一',
      studentCount: 45
    }

    const mockCourseOptions = [
      { id: 'C001', name: '语文' },
      { id: 'C002', name: '数学' },
      { id: 'C003', name: '英语' },
      { id: 'C004', name: '物理' },
      { id: 'C005', name: '化学' },
      { id: 'C006', name: '生物' }
    ]

    const mockScoreList = [
      {
        id: 'SC001',
        studentId: '20240001',
        studentName: '张三',
        courseId: 'C002',
        courseName: '数学',
        examType: 'midterm',
        score: 85,
        fullScore: 100,
        grade: 'B',
        ranking: 10,
        examDate: '2024-01-15',
        teacherComment: '进步明显，继续保持',
        createTime: '2024-01-15 16:30:00'
      },
      {
        id: 'SC002',
        studentId: '20240002',
        studentName: '李四',
        courseId: 'C002',
        courseName: '数学',
        examType: 'midterm',
        score: 92,
        fullScore: 100,
        grade: 'A',
        ranking: 3,
        examDate: '2024-01-15',
        teacherComment: '成绩优秀，继续努力',
        createTime: '2024-01-15 16:32:00'
      },
      {
        id: 'SC003',
        studentId: '20240003',
        studentName: '王五',
        courseId: 'C002',
        courseName: '数学',
        examType: 'midterm',
        score: 76,
        fullScore: 100,
        grade: 'C',
        ranking: 25,
        examDate: '2024-01-15',
        teacherComment: '基础需要加强',
        createTime: '2024-01-15 16:34:00'
      },
      {
        id: 'SC004',
        studentId: '20240001',
        studentName: '张三',
        courseId: 'C001',
        courseName: '语文',
        examType: 'midterm',
        score: 78,
        fullScore: 100,
        grade: 'C',
        ranking: 18,
        examDate: '2024-01-16',
        teacherComment: '作文有进步',
        createTime: '2024-01-16 14:20:00'
      }
    ]

    const mockScoreStats = {
      average: 76.5,
      highest: 95,
      highestStudent: '李四',
      lowest: 45,
      passRate: '85%',
      excellentRate: '25%',
      excellentCount: 11,
      failCount: 7,
      trend: 2.5
    }

    const mockDistributionData = [
      { range: '90-100', count: 5, percentage: 11.1 },
      { range: '80-89', count: 12, percentage: 26.7 },
      { range: '70-79', count: 15, percentage: 33.3 },
      { range: '60-69', count: 8, percentage: 17.8 },
      { range: '0-59', count: 5, percentage: 11.1 }
    ]

    const mockRankingList = [
      { ranking: 1, studentName: '李四', score: 92, grade: 'A', progress: 5, teacherComment: '继续保持' },
      { ranking: 2, studentName: '赵六', score: 89, grade: 'B', progress: 8, teacherComment: '进步很大' },
      { ranking: 3, studentName: '钱七', score: 87, grade: 'B', progress: -2, teacherComment: '稍有退步' },
      { ranking: 10, studentName: '张三', score: 85, grade: 'B', progress: 3, teacherComment: '稳定进步' },
      { ranking: 25, studentName: '王五', score: 76, grade: 'C', progress: 0, teacherComment: '需要努力' }
    ]

    const mockAlertList = [
      {
        id: 'AL001',
        studentId: '20240003',
        studentName: '王五',
        courseId: 'C002',
        courseName: '数学',
        alertType: 'warning',
        description: '成绩连续两次下降',
        currentScore: 76,
        previousScore: 82,
        change: -6,
        alertDate: '2024-01-20'
      },
      {
        id: 'AL002',
        studentId: '20240005',
        studentName: '孙八',
        courseId: 'C001',
        courseName: '语文',
        alertType: 'danger',
        description: '连续两次不及格',
        currentScore: 55,
        previousScore: 58,
        change: -3,
        alertDate: '2024-01-19'
      }
    ]

    // 响应式数据
    const loading = ref(false)
    const classInfo = ref({})
    const scoreList = ref([])
    const total = ref(0)
    const selectedScores = ref([])
    const courseOptions = ref([])
    const scoreStats = ref({})
    const showDistributionChart = ref(false)
    const distributionData = ref([])
    const rankingList = ref([])
    const alertList = ref([])
    const alertStats = ref({})

    // 当前激活的选项卡
    const activeTab = ref('list')

    // 搜索表单
    const searchForm = reactive({
      studentName: '',
      courseId: '',
      examType: '',
      examDateRange: []
    })

    // 统计表单
    const statsForm = reactive({
      courseId: '',
      examType: 'all'
    })

    // 分页
    const pagination = reactive({
      currentPage: 1,
      pageSize: 10
    })

    // 班级统计
    const classStats = computed(() => {
      // 这里可以从scoreStats计算
      return {
        average: scoreStats.value.average,
        highest: scoreStats.value.highest,
        passRate: scoreStats.value.passRate
      }
    })

    // 对话框
    const entryDialog = reactive({
      visible: false,
      data: null
    })

    // 方法：获取考试类型标签
    const getExamTypeTag = (type) => {
      switch(type) {
        case 'midterm': return 'primary'
        case 'final': return 'success'
        case 'quiz': return 'warning'
        case 'homework': return 'info'
        default: return 'default'
      }
    }

    const getExamTypeText = (type) => {
      switch(type) {
        case 'midterm': return '期中'
        case 'final': return '期末'
        case 'quiz': return '测验'
        case 'homework': return '作业'
        default: return '未知'
      }
    }

    // 方法：获取成绩样式
    const getScoreClass = (score) => {
      if (score === undefined || score === null) return ''
      if (score >= 90) return 'score-excellent'
      if (score >= 80) return 'score-good'
      if (score >= 60) return 'score-pass'
      return 'score-fail'
    }

    // 方法：获取等级标签
    const getGradeTag = (grade) => {
      switch(grade) {
        case 'A': return 'success'
        case 'B': return 'primary'
        case 'C': return 'warning'
        case 'D': return 'info'
        case 'F': return 'danger'
        default: return 'default'
      }
    }

    // 方法：获取通过率样式
    const getRateClass = (rate) => {
      if (!rate) return ''
      const num = parseFloat(rate)
      if (num >= 90) return 'rate-excellent'
      if (num >= 80) return 'rate-good'
      if (num >= 60) return 'rate-normal'
      return 'rate-poor'
    }

    // 方法：获取趋势样式
    const getTrendClass = (trend) => {
      if (trend > 0) return 'trend-up'
      if (trend < 0) return 'trend-down'
      return 'trend-stable'
    }

    // 方法：获取分数段样式
    const getRangeClass = (range) => {
      if (range.startsWith('90')) return 'range-excellent'
      if (range.startsWith('80')) return 'range-good'
      if (range.startsWith('70')) return 'range-normal'
      if (range.startsWith('60')) return 'range-pass'
      return 'range-fail'
    }

    // 方法：获取进步样式
    const getProgressClass = (progress) => {
      if (progress > 0) return 'progress-up'
      if (progress < 0) return 'progress-down'
      return 'progress-stable'
    }

    // 方法：获取预警标签
    const getAlertTag = (type) => {
      switch(type) {
        case 'warning': return 'warning'
        case 'danger': return 'danger'
        case 'info': return 'info'
        default: return 'default'
      }
    }

    const getAlertText = (type) => {
      switch(type) {
        case 'warning': return '下降预警'
        case 'danger': return '不及格预警'
        case 'info': return '缺考记录'
        default: return '未知'
      }
    }

    // 方法：获取变化样式
    const getChangeClass = (change) => {
      if (change > 0) return 'change-up'
      if (change < 0) return 'change-down'
      return 'change-stable'
    }

    // 事件处理
    const handleSearch = () => {
      pagination.currentPage = 1
      loadScoreList()
    }

    const handleReset = () => {
      Object.assign(searchForm, {
        studentName: '',
        courseId: '',
        examType: '',
        examDateRange: []
      })
      pagination.currentPage = 1
      loadScoreList()
    }

    const handleSelectionChange = (selection) => {
      selectedScores.value = selection
    }

    const handleSizeChange = (size) => {
      pagination.pageSize = size
      pagination.currentPage = 1
      loadScoreList()
    }

    const handleCurrentChange = (page) => {
      pagination.currentPage = page
      loadScoreList()
    }

    // 录入成绩
    const handleRecordScore = () => {
      entryDialog.data = null
      entryDialog.visible = true
    }

    // 编辑成绩
    const handleEdit = (score) => {
      entryDialog.data = { ...score }
      entryDialog.visible = true
    }

    // 删除成绩
    const handleDelete = (score) => {
      ElMessageBox.confirm(
        `确定要删除 ${score.studentName} 的${score.courseName}成绩吗？`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(async () => {
        try {
          loading.value = true
          // 调用API
          await scoreApi.deleteScore(score.id)
          ElMessage.success('删除成功')
          loadScoreList()
        } catch (error) {
          ElMessage.error('删除失败')
        } finally {
          loading.value = false
        }
      }).catch(() => {})
    }

    // 批量删除
    const handleBatchDelete = () => {
      if (selectedScores.value.length === 0) {
        ElMessage.warning('请先选择要删除的成绩')
        return
      }

      const studentNames = selectedScores.value.map(s => s.studentName).join('、')
      ElMessageBox.confirm(
        `确定要删除选中的 ${selectedScores.value.length} 条成绩记录吗？\n涉及学生：${studentNames}`,
        '批量删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        ElMessage.info(`开始批量删除 ${selectedScores.value.length} 条记录`)
        // 这里可以调用批量删除API
      }).catch(() => {})
    }

    // 成绩录入成功
    const handleEntrySuccess = () => {
      ElMessage.success('成绩保存成功')
      loadScoreList()
      loadStats()
    }

    // 导出成绩
    const handleExport = () => {
      if (scoreList.value.length === 0) {
        ElMessage.warning('没有数据可导出')
        return
      }

      const headers = [
        { key: 'studentId', title: '学号', width: 12 },
        { key: 'studentName', title: '姓名', width: 10 },
        { key: 'courseName', title: '课程', width: 12 },
        { key: 'examType', title: '考试类型', width: 10 },
        { key: 'score', title: '成绩', width: 8 },
        { key: 'fullScore', title: '满分', width: 8 },
        { key: 'grade', title: '等级', width: 6 },
        { key: 'ranking', title: '排名', width: 8 },
        { key: 'examDate', title: '考试日期', width: 12 },
        { key: 'teacherComment', title: '评语', width: 20 }
      ]

      exportToExcel(scoreList.value, headers, '成绩数据')
    }

    // 批量导出
    const handleBatchExport = () => {
      if (selectedScores.value.length === 0) {
        ElMessage.warning('请先选择要导出的成绩')
        return
      }

      const headers = [
        { key: 'studentId', title: '学号', width: 12 },
        { key: 'studentName', title: '姓名', width: 10 },
        { key: 'courseName', title: '课程', width: 12 },
        { key: 'examType', title: '考试类型', width: 10 },
        { key: 'score', title: '成绩', width: 8 },
        { key: 'fullScore', title: '满分', width: 8 },
        { key: 'grade', title: '等级', width: 6 },
        { key: 'ranking', title: '排名', width: 8 },
        { key: 'examDate', title: '考试日期', width: 12 }
      ]

      exportToExcel(selectedScores.value, headers, '选中的成绩数据')
    }

    // 下载模板
    const handleDownloadTemplate = () => {
      ElMessage.info('成绩导入模板下载')
      // 这里可以调用API下载模板
    }

    // 加载统计
    const handleLoadStats = () => {
      if (!statsForm.courseId) {
        ElMessage.warning('请选择课程')
        return
      }

      showDistributionChart.value = true
      loadStats()
    }

    // 导出排名表
    const handleExportRanking = () => {
      if (rankingList.value.length === 0) {
        ElMessage.warning('没有排名数据可导出')
        return
      }

      const headers = [
        { key: 'ranking', title: '排名', width: 8 },
        { key: 'studentName', title: '姓名', width: 10 },
        { key: 'score', title: '成绩', width: 8 },
        { key: 'grade', title: '等级', width: 6 },
        { key: 'progress', title: '进步情况', width: 10 },
        { key: 'teacherComment', title: '评语', width: 20 }
      ]

      exportToExcel(rankingList.value, headers, '成绩排名表')
    }

    // 查看学生详情
    const handleViewStudent = (alert) => {
      ElMessage.info(`查看学生 ${alert.studentName} 的详情`)
      // 这里可以跳转到学生详情页面
    }

    // 联系家长
    const handleContactParent = (alert) => {
      ElMessageBox.confirm(
        `确定要联系 ${alert.studentName} 的家长吗？\n预警原因：${alert.description}`,
        '联系家长',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'info'
        }
      ).then(() => {
        ElMessage.success(`正在联系 ${alert.studentName} 的家长...`)
      })
    }

    // 加载成绩列表
    const loadScoreList = async () => {
      loading.value = true
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 800))
        
        // 模拟过滤
        let filtered = [...mockScoreList]
        
        if (searchForm.studentName) {
          filtered = filtered.filter(item => 
            item.studentName.includes(searchForm.studentName)
          )
        }
        
        if (searchForm.courseId) {
          filtered = filtered.filter(item => item.courseId === searchForm.courseId)
        }
        
        if (searchForm.examType) {
          filtered = filtered.filter(item => item.examType === searchForm.examType)
        }
        
        if (searchForm.examDateRange && searchForm.examDateRange.length === 2) {
          const [startDate, endDate] = searchForm.examDateRange
          filtered = filtered.filter(item => {
            const examDate = new Date(item.examDate)
            return examDate >= startDate && examDate <= endDate
          })
        }
        
        // 模拟分页
        const startIndex = (pagination.currentPage - 1) * pagination.pageSize
        const endIndex = startIndex + pagination.pageSize
        
        scoreList.value = filtered.slice(startIndex, endIndex)
        total.value = filtered.length
        
      } catch (error) {
        ElMessage.error('加载成绩列表失败')
      } finally {
        loading.value = false
      }
    }

    // 加载统计信息
    const loadStats = async () => {
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 600))
        
        scoreStats.value = mockScoreStats
        distributionData.value = mockDistributionData
        rankingList.value = mockRankingList
        
      } catch (error) {
        ElMessage.error('加载统计信息失败')
      }
    }

    // 加载预警信息
    const loadAlerts = async () => {
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 500))
        
        alertList.value = mockAlertList
        
        // 计算预警统计
        alertStats.value = {
          warningCount: alertList.value.filter(item => item.alertType === 'warning').length,
          dangerCount: alertList.value.filter(item => item.alertType === 'danger').length,
          infoCount: alertList.value.filter(item => item.alertType === 'info').length
        }
        
      } catch (error) {
        ElMessage.error('加载预警信息失败')
      }
    }

    // 初始化数据
    const initData = async () => {
      loading.value = true
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        classInfo.value = mockClassInfo
        courseOptions.value = mockCourseOptions
        
        // 加载初始数据
        loadScoreList()
        loadStats()
        loadAlerts()
        
      } catch (error) {
        ElMessage.error('初始化数据失败')
      } finally {
        loading.value = false
      }
    }

    // 监听选项卡变化
    watch(activeTab, (newTab) => {
      if (newTab === 'stats' && !showDistributionChart.value) {
        showDistributionChart.value = true
      }
      if (newTab === 'alerts' && alertList.value.length === 0) {
        loadAlerts()
      }
    })

    onMounted(() => {
      initData()
    })

    return {
      loading,
      classInfo,
      scoreList,
      total,
      selectedScores,
      courseOptions,
      scoreStats,
      showDistributionChart,
      distributionData,
      rankingList,
      alertList,
      alertStats,
      activeTab,
      searchForm,
      statsForm,
      pagination,
      classStats,
      entryDialog,
      getExamTypeTag,
      getExamTypeText,
      getScoreClass,
      getGradeTag,
      getRateClass,
      getTrendClass,
      getRangeClass,
      getProgressClass,
      getAlertTag,
      getAlertText,
      getChangeClass,
      handleSearch,
      handleReset,
      handleSelectionChange,
      handleSizeChange,
      handleCurrentChange,
      handleRecordScore,
      handleEdit,
      handleDelete,
      handleBatchDelete,
      handleEntrySuccess,
      handleExport,
      handleBatchExport,
      handleDownloadTemplate,
      handleLoadStats,
      handleExportRanking,
      handleViewStudent,
      handleContactParent
    }
  }
}
</script>

<style scoped>
.score-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.score-info .title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
  display: block;
}

.class-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.class-name {
  font-size: 14px;
  color: #409EFF;
  font-weight: 500;
}

.score-summary,
.pass-rate {
  font-size: 13px;
  color: #666;
}

.pass-rate.rate-excellent {
  color: #67C23A;
  font-weight: bold;
}

.pass-rate.rate-good {
  color: #409EFF;
  font-weight: bold;
}

.pass-rate.rate-normal {
  color: #E6A23C;
}

.pass-rate.rate-poor {
  color: #F56C6C;
  font-weight: bold;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.score-tabs {
  margin-top: 20px;
}

.score-list-section,
.score-stats-section,
.score-alerts-section {
  margin-top: 10px;
}

.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.comment {
  display: inline-block;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stats-filter {
  margin-bottom: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stats-content {
  text-align: center;
  padding: 20px 0;
}

.stats-value {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #409EFF;
}

.stats-label {
  color: #666;
  font-size: 14px;
}

.stats-trend {
  color: #666;
  font-size: 12px;
}

.trend-up {
  color: #67C23A;
}

.trend-down {
  color: #F56C6C;
}

.trend-stable {
  color: #909399;
}

.distribution-chart {
  margin-top: 24px;
  margin-bottom: 24px;
}

.chart-container {
  padding: 20px;
}

.distribution-data {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.distribution-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.range {
  width: 60px;
  font-weight: bold;
}

.bar-container {
  flex: 1;
  height: 24px;
  background-color: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
}

.bar {
  height: 100%;
  transition: width 0.3s ease;
}

.range-excellent {
  background-color: #67C23A;
}

.range-good {
  background-color: #409EFF;
}

.range-normal {
  background-color: #E6A23C;
}

.range-pass {
  background-color: #909399;
}

.range-fail {
  background-color: #F56C6C;
}

.count {
  width: 120px;
  text-align: right;
  font-size: 14px;
  color: #606266;
}

.ranking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ranking {
  font-weight: bold;
  color: #409EFF;
}

.progress-up {
  color: #67C23A;
}

.progress-down {
  color: #F56C6C;
}

.progress-stable {
  color: #909399;
}

.alert-stats {
  margin-bottom: 20px;
}

.alert-stats-content {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 20px 0;
}

.alert-item {
  text-align: center;
}

.alert-count {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 8px;
}

.alert-count.warning {
  color: #E6A23C;
}

.alert-count.danger {
  color: #F56C6C;
}

.alert-count.info {
  color: #909399;
}

.alert-label {
  color: #666;
  font-size: 14px;
}

.change-up {
  color: #67C23A;
}

.change-down {
  color: #F56C6C;
}

.change-stable {
  color: #909399;
}

/* 成绩样式 */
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

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .class-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .alert-stats-content {
    flex-direction: column;
    gap: 20px;
  }
}
</style>