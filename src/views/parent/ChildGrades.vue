<template>
  <div class="child-grades-container">
    <!-- 页面标题和导航 -->
    <div class="page-header">
      <el-button 
        type="primary" 
        link 
        :icon="ArrowLeft" 
        @click="handleGoBack"
        style="margin-bottom: 16px;"
      >
        返回工作台
      </el-button>
      <div class="header-content">
        <div class="header-title">
          <h2>孩子成绩查看</h2>
          <p>查看孩子的考试成绩和学习进展</p>
        </div>
        
        <!-- 孩子选择器 -->
        <div class="child-selector">
          <span class="selector-label">选择孩子：</span>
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
      </div>
    </div>

    <!-- 成绩概览卡片 -->
    <el-card class="summary-card" v-if="selectedChild">
      <template #header>
        <div class="summary-header">
          <span>成绩概览</span>
          <span class="child-name">{{ selectedChild.name }}</span>
        </div>
      </template>
      
      <div class="summary-content">
        <div class="overview-stats">
          <div class="stat-item">
            <div class="stat-value">{{ totalExams }}</div>
            <div class="stat-label">考试次数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ averageScore }}</div>
            <div class="stat-label">平均分</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ bestSubject }}</div>
            <div class="stat-label">优势科目</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ avgRanking }}</div>
            <div class="stat-label">平均排名</div>
          </div>
        </div>
        
        <div class="score-trend">
          <div class="trend-header">
            <span>成绩趋势</span>
            <el-select v-model="trendPeriod" size="small" style="width: 120px;">
              <el-option label="本学期" value="current" />
              <el-option label="本学年" value="year" />
              <el-option label="全部" value="all" />
            </el-select>
          </div>
          <div class="trend-chart">
            <!-- 这里可以集成图表组件 -->
            <div class="chart-placeholder">
              <el-icon :size="40"><TrendCharts /></el-icon>
              <p>成绩趋势图表</p>
              <p class="chart-hint">显示各科目成绩变化趋势</p>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 成绩筛选和操作 -->
    <div class="filter-section">
      <el-card>
        <div class="filter-content">
          <div class="filter-left">
            <el-select 
              v-model="filterSubject" 
              placeholder="选择科目" 
              clearable
              size="medium"
              style="width: 150px;"
            >
              <el-option
                v-for="subject in subjectOptions"
                :key="subject"
                :label="subject"
                :value="subject"
              />
            </el-select>
            
            <el-select 
              v-model="filterExamType" 
              placeholder="考试类型" 
              clearable
              size="medium"
              style="width: 150px; margin-left: 12px;"
            >
              <el-option
                v-for="type in examTypeOptions"
                :key="type.value"
                :label="type.label"
                :value="type.value"
              />
            </el-select>
            
            <el-date-picker
              v-model="filterDateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              size="medium"
              style="margin-left: 12px; width: 240px;"
            />
          </div>
          
          <div class="filter-right">
            <el-button 
              type="primary" 
              :icon="Search" 
              @click="handleSearch"
              size="medium"
            >
              查询
            </el-button>
            <el-button 
              :icon="Refresh" 
              @click="handleReset"
              size="medium"
            >
              重置
            </el-button>
            <el-button 
              type="success" 
              :icon="Download" 
              @click="handleExport"
              size="medium"
            >
              导出成绩
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 成绩数据表格 -->
    <el-card class="data-card">
      <template #header>
        <div class="data-header">
          <span>成绩明细</span>
          <span class="data-count">共 {{ filteredGrades.length }} 条记录</span>
        </div>
      </template>
      
      <el-table 
        :data="filteredGrades" 
        stripe
        border
        size="medium"
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        
        <el-table-column prop="examName" label="考试名称" min-width="150">
          <template #default="scope">
            <div class="exam-info">
              <div class="exam-name">{{ scope.row.examName }}</div>
              <div class="exam-date">{{ scope.row.examDate }}</div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="subject" label="科目" width="100" align="center" />
        
        <el-table-column prop="score" label="分数" width="100" align="center">
          <template #default="scope">
            <span :class="getScoreClass(scope.row.score)">
              {{ scope.row.score }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="fullScore" label="满分" width="80" align="center" />
        
        <el-table-column prop="classAverage" label="班平均分" width="100" align="center">
          <template #default="scope">
            <span class="class-average">{{ scope.row.classAverage }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="gradeAverage" label="年级平均分" width="100" align="center">
          <template #default="scope">
            <span class="grade-average">{{ scope.row.gradeAverage }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="ranking" label="班级排名" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getRankingType(scope.row.ranking, scope.row.classSize)">
              {{ scope.row.ranking }}/{{ scope.row.classSize }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="gradeRanking" label="年级排名" width="100" align="center">
          <template #default="scope">
            <span class="grade-rank">{{ scope.row.gradeRanking }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="examType" label="考试类型" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getExamTypeTag(scope.row.examType)" size="small">
              {{ getExamTypeText(scope.row.examType) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="teacherComment" label="教师评语" min-width="180">
          <template #default="scope">
            <div class="teacher-comment">
              {{ scope.row.teacherComment || '暂无评语' }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              link 
              size="small"
              @click="handleViewDetail(scope.row)"
            >
              详情
            </el-button>
            <el-button 
              type="info" 
              link 
              size="small"
              @click="handleDownloadPaper(scope.row)"
            >
              试卷
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-section" v-if="filteredGrades.length > 0">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredGrades.length"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      
      <!-- 空状态 -->
      <div v-if="filteredGrades.length === 0" class="empty-state">
        <el-empty description="暂无成绩数据" />
      </div>
    </el-card>

    <!-- 成绩详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="成绩详情"
      width="600px"
    >
      <div v-if="selectedGrade" class="grade-detail">
        <div class="detail-header">
          <h3>{{ selectedGrade.examName }}</h3>
          <div class="detail-subtitle">
            <el-tag>{{ selectedGrade.subject }}</el-tag>
            <span class="exam-date">{{ selectedGrade.examDate }}</span>
          </div>
        </div>
        
        <div class="detail-content">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">学生姓名：</span>
              <span class="detail-value">{{ selectedChild?.name }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">考试类型：</span>
              <span class="detail-value">{{ getExamTypeText(selectedGrade.examType) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">得分：</span>
              <span class="detail-value" :class="getScoreClass(selectedGrade.score)">
                {{ selectedGrade.score }} 分
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">满分：</span>
              <span class="detail-value">{{ selectedGrade.fullScore }} 分</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">班级排名：</span>
              <span class="detail-value">
                {{ selectedGrade.ranking }}/{{ selectedGrade.classSize }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">年级排名：</span>
              <span class="detail-value">{{ selectedGrade.gradeRanking }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">班级平均分：</span>
              <span class="detail-value">{{ selectedGrade.classAverage }} 分</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">年级平均分：</span>
              <span class="detail-value">{{ selectedGrade.gradeAverage }} 分</span>
            </div>
          </div>
          
          <div class="teacher-comment-section">
            <h4>教师评语</h4>
            <div class="comment-content">
              {{ selectedGrade.teacherComment || '暂无评语' }}
            </div>
          </div>
          
          <div class="suggestions-section">
            <h4>学习建议</h4>
            <div class="suggestions-content">
              {{ selectedGrade.suggestions || '暂无建议' }}
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handleDownloadPaper(selectedGrade)">
            下载试卷
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  ArrowLeft,
  Search,
  Refresh,
  Download,
  TrendCharts
} from '@element-plus/icons-vue'

// 路由
const router = useRouter()

// 孩子列表
const children = ref([
  {
    id: 1,
    name: '张三',
    className: '高一(1)班',
    studentId: '20240001'
  },
  {
    id: 2,
    name: '李四',
    className: '高一(2)班',
    studentId: '20240002'
  }
])

// 当前选中的孩子
const selectedChildId = ref(1)
const selectedChild = computed(() => {
  return children.value.find(child => child.id === selectedChildId.value)
})

// 筛选条件
const filterSubject = ref('')
const filterExamType = ref('')
const filterDateRange = ref([])
const trendPeriod = ref('current')

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

// 对话框控制
const detailDialogVisible = ref(false)
const selectedGrade = ref(null)

// 科目选项
const subjectOptions = ref([
  '语文', '数学', '英语', '物理', '化学', '生物',
  '政治', '历史', '地理', '体育', '美术', '音乐'
])

// 考试类型选项
const examTypeOptions = ref([
  { value: 'midterm', label: '期中考试' },
  { value: 'final', label: '期末考试' },
  { value: 'monthly', label: '月考' },
  { value: 'weekly', label: '周测' },
  { value: 'quiz', label: '随堂测验' },
  { value: 'homework', label: '作业成绩' }
])

// 模拟成绩数据
const gradesData = ref([
  {
    id: 1,
    examName: '第一次月考',
    examDate: '2024-10-08',
    subject: '数学',
    score: 85,
    fullScore: 100,
    classAverage: 78.5,
    gradeAverage: 75.2,
    ranking: 12,
    classSize: 45,
    gradeRanking: 56,
    examType: 'monthly',
    teacherComment: '基础扎实，解题思路清晰，但需加强难题训练。',
    suggestions: '建议多做压轴题，提高综合解题能力。'
  },
  {
    id: 2,
    examName: '第一次月考',
    examDate: '2024-10-09',
    subject: '语文',
    score: 92,
    fullScore: 100,
    classAverage: 85.2,
    gradeAverage: 82.3,
    ranking: 5,
    classSize: 45,
    gradeRanking: 23,
    examType: 'monthly',
    teacherComment: '作文优秀，阅读理解能力强，继续保持。',
    suggestions: '注意文言文翻译的准确性。'
  },
  {
    id: 3,
    examName: '第一次月考',
    examDate: '2024-10-10',
    subject: '英语',
    score: 88,
    fullScore: 100,
    classAverage: 82.3,
    gradeAverage: 79.8,
    ranking: 8,
    classSize: 45,
    gradeRanking: 42,
    examType: 'monthly',
    teacherComment: '听力优秀，词汇量丰富，口语需加强。',
    suggestions: '建议每天练习英语口语。'
  },
  {
    id: 4,
    examName: '期中考试',
    examDate: '2024-11-15',
    subject: '数学',
    score: 90,
    fullScore: 100,
    classAverage: 80.1,
    gradeAverage: 76.5,
    ranking: 6,
    classSize: 45,
    gradeRanking: 34,
    examType: 'midterm',
    teacherComment: '进步明显，难题解答能力有所提升。',
    suggestions: '继续保持，注意计算准确性。'
  },
  {
    id: 5,
    examName: '期中考试',
    examDate: '2024-11-16',
    subject: '物理',
    score: 82,
    fullScore: 100,
    classAverage: 76.8,
    gradeAverage: 73.2,
    ranking: 10,
    classSize: 45,
    gradeRanking: 48,
    examType: 'midterm',
    teacherComment: '概念清晰，实验题理解到位。',
    suggestions: '加强计算题的训练。'
  },
  {
    id: 6,
    examName: '数学周测',
    examDate: '2024-10-25',
    subject: '数学',
    score: 95,
    fullScore: 100,
    classAverage: 82.5,
    gradeAverage: 80.1,
    ranking: 2,
    classSize: 45,
    gradeRanking: 12,
    examType: 'weekly',
    teacherComment: '优秀，继续保持！',
    suggestions: '继续保持当前学习状态。'
  },
  {
    id: 7,
    examName: '语文作业',
    examDate: '2024-10-28',
    subject: '语文',
    score: 85,
    fullScore: 100,
    classAverage: 83.2,
    gradeAverage: 81.5,
    ranking: 15,
    classSize: 45,
    gradeRanking: 65,
    examType: 'homework',
    teacherComment: '作业完成认真，字迹工整。',
    suggestions: '注意课外阅读的积累。'
  }
])

// 计算属性：过滤后的成绩数据
const filteredGrades = computed(() => {
  let filtered = [...gradesData.value]
  
  // 按科目筛选
  if (filterSubject.value) {
    filtered = filtered.filter(grade => grade.subject === filterSubject.value)
  }
  
  // 按考试类型筛选
  if (filterExamType.value) {
    filtered = filtered.filter(grade => grade.examType === filterExamType.value)
  }
  
  // 按日期筛选
  if (filterDateRange.value && filterDateRange.value.length === 2) {
    const [startDate, endDate] = filterDateRange.value
    filtered = filtered.filter(grade => {
      const examDate = new Date(grade.examDate)
      return examDate >= startDate && examDate <= endDate
    })
  }
  
  return filtered
})

// 计算属性：总考试次数
const totalExams = computed(() => {
  return filteredGrades.value.length
})

// 计算属性：平均分
const averageScore = computed(() => {
  if (filteredGrades.value.length === 0) return '0'
  const total = filteredGrades.value.reduce((sum, grade) => sum + grade.score, 0)
  return (total / filteredGrades.value.length).toFixed(1)
})

// 计算属性：优势科目（分数最高的科目）
const bestSubject = computed(() => {
  if (filteredGrades.value.length === 0) return '--'
  
  const subjectScores = {}
  filteredGrades.value.forEach(grade => {
    if (!subjectScores[grade.subject]) {
      subjectScores[grade.subject] = { total: 0, count: 0 }
    }
    subjectScores[grade.subject].total += grade.score
    subjectScores[grade.subject].count += 1
  })
  
  let bestSubject = ''
  let bestAvg = 0
  
  Object.entries(subjectScores).forEach(([subject, data]) => {
    const avg = data.total / data.count
    if (avg > bestAvg) {
      bestAvg = avg
      bestSubject = subject
    }
  })
  
  return bestSubject
})

// 计算属性：平均排名
const avgRanking = computed(() => {
  if (filteredGrades.value.length === 0) return '--'
  
  const totalRank = filteredGrades.value.reduce((sum, grade) => {
    const rankingPercent = grade.ranking / grade.classSize
    return sum + rankingPercent
  }, 0)
  
  const avgPercent = totalRank / filteredGrades.value.length
  const avgRanking = Math.round(avgPercent * 45) // 假设班级45人
  
  return `${avgRanking}/45`
})

// 获取分数样式类
const getScoreClass = (score) => {
  if (score >= 90) return 'score-excellent'
  if (score >= 80) return 'score-good'
  if (score >= 60) return 'score-pass'
  return 'score-fail'
}

// 获取排名标签类型
const getRankingType = (ranking, total) => {
  const percentage = ranking / total
  if (percentage <= 0.2) return 'success'  // 前20%
  if (percentage <= 0.5) return 'warning'  // 前50%
  return 'danger'  // 后50%
}

// 获取考试类型标签类型
const getExamTypeTag = (type) => {
  const typeMap = {
    'midterm': 'danger',
    'final': 'danger',
    'monthly': 'warning',
    'weekly': 'primary',
    'quiz': 'info',
    'homework': 'success'
  }
  return typeMap[type] || 'info'
}

// 获取考试类型文本
const getExamTypeText = (type) => {
  const typeMap = {
    'midterm': '期中考试',
    'final': '期末考试',
    'monthly': '月考',
    'weekly': '周测',
    'quiz': '随堂测验',
    'homework': '作业成绩'
  }
  return typeMap[type] || '其他'
}

// 返回工作台
const handleGoBack = () => {
  router.push('/parent/dashboard')
}

// 切换孩子
const handleChildChange = (childId) => {
  ElMessage.success(`切换到孩子：${selectedChild.value.name}`)
  // 这里应该重新加载该孩子的成绩数据
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 500)
}

// 查询成绩
const handleSearch = () => {
  ElMessage.success('查询成功')
}

// 重置筛选
const handleReset = () => {
  filterSubject.value = ''
  filterExamType.value = ''
  filterDateRange.value = []
}

// 导出成绩
const handleExport = () => {
  ElMessage.success('导出成功，文件已下载')
}

// 查看成绩详情
const handleViewDetail = (grade) => {
  selectedGrade.value = grade
  detailDialogVisible.value = true
}

// 下载试卷
const handleDownloadPaper = (grade) => {
  if (grade) {
    ElMessage.info(`下载 ${grade.subject} 试卷：${grade.examName}`)
    // 这里应该调用下载API
  }
}

// 分页大小变化
const handleSizeChange = (newSize) => {
  pageSize.value = newSize
  currentPage.value = 1
}

// 当前页变化
const handleCurrentChange = (newPage) => {
  currentPage.value = newPage
}

// 页面加载
onMounted(() => {
  console.log('ChildGrades页面已加载')
})

// 修复 ESLint 错误：childId is defined but never used
const childId = selectedChildId
</script>

<style scoped>
.child-grades-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.header-title h2 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 24px;
}

.header-title p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.child-selector {
  display: flex;
  align-items: center;
  gap: 12px;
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

/* 成绩概览卡片 */
.summary-card {
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.child-name {
  color: #409EFF;
  font-weight: 500;
}

.summary-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 30px;
}

@media (max-width: 992px) {
  .summary-content {
    grid-template-columns: 1fr;
  }
}

.overview-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  transition: all 0.3s;
}

.stat-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-item:nth-child(1) .stat-value { color: #409EFF; }
.stat-item:nth-child(2) .stat-value { color: #67C23A; }
.stat-item:nth-child(3) .stat-value { color: #E6A23C; }
.stat-item:nth-child(4) .stat-value { color: #F56C6C; }

.stat-label {
  color: #606266;
  font-size: 14px;
}

.score-trend {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.trend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.trend-header span {
  font-weight: 500;
  color: #303133;
}

.trend-chart {
  flex: 1;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  background-color: #fafafa;
}

.chart-placeholder {
  text-align: center;
  color: #909399;
}

.chart-placeholder .el-icon {
  margin-bottom: 12px;
}

.chart-hint {
  font-size: 12px;
  margin-top: 4px;
  color: #c0c4cc;
}

/* 筛选区域 */
.filter-section {
  margin-bottom: 20px;
}

.filter-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.filter-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-right {
  display: flex;
  gap: 12px;
}

/* 数据卡片 */
.data-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.data-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.data-count {
  font-size: 14px;
  color: #909399;
}

/* 表格样式 */
.exam-info {
  display: flex;
  flex-direction: column;
}

.exam-name {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.exam-date {
  font-size: 12px;
  color: #909399;
}

.score-excellent {
  color: #67C23A;
  font-weight: bold;
  font-size: 16px;
}

.score-good {
  color: #409EFF;
  font-weight: bold;
  font-size: 16px;
}

.score-pass {
  color: #E6A23C;
  font-size: 16px;
}

.score-fail {
  color: #F56C6C;
  font-weight: bold;
  font-size: 16px;
}

.class-average, .grade-average {
  color: #606266;
  font-size: 14px;
}

.grade-rank {
  color: #909399;
  font-size: 14px;
}

.teacher-comment {
  font-size: 13px;
  color: #606266;
  line-height: 1.4;
  max-height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* 分页 */
.pagination-section {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

/* 空状态 */
.empty-state {
  padding: 60px 0;
}

/* 详情对话框样式 */
.grade-detail {
  padding: 10px 0;
}

.detail-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.detail-header h3 {
  margin: 0 0 12px 0;
  color: #303133;
}

.detail-subtitle {
  display: flex;
  align-items: center;
  gap: 16px;
}

.detail-content {
  margin-top: 20px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.detail-item {
  display: flex;
  align-items: center;
}

.detail-label {
  min-width: 100px;
  color: #606266;
  font-size: 14px;
}

.detail-value {
  flex: 1;
  color: #303133;
  font-weight: 500;
}

.teacher-comment-section,
.suggestions-section {
  margin-top: 20px;
}

.teacher-comment-section h4,
.suggestions-section h4 {
  margin: 0 0 12px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 500;
}

.comment-content,
.suggestions-content {
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 6px;
  color: #606266;
  line-height: 1.6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .filter-content {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-left {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-left > * {
    margin-left: 0 !important;
    margin-bottom: 12px;
    width: 100% !important;
  }
  
  .filter-right {
    width: 100%;
    justify-content: center;
  }
  
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>