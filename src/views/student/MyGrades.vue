<template>
  <div class="my-grades-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>我的成绩</h2>
      <div class="header-subtitle">
        <el-tag type="primary">{{ studentInfo.className }}</el-tag>
        <span class="student-info">学号：{{ studentInfo.studentId }}</span>
        <span class="academic-term">当前学期：{{ currentTerm }}</span>
      </div>
    </div>

    <!-- 成绩概览 -->
    <div class="grades-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="overview-item">
              <div class="overview-icon" style="color: #409EFF;">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-value">{{ overview.averageScore }}</div>
                <div class="overview-label">平均成绩</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="overview-item">
              <div class="overview-icon" style="color: #67C23A;">
                <el-icon><Trophy /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-value">{{ overview.highestScore }}</div>
                <div class="overview-label">最高分</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="overview-item">
              <div class="overview-icon" style="color: #E6A23C;">
                <el-icon><Sort /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-value">{{ overview.classRanking }}</div>
                <div class="overview-label">班级排名</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="overview-item">
              <div class="overview-icon" style="color: #F56C6C;">
                <el-icon><Warning /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-value">{{ overview.warningCount }}</div>
                <div class="overview-label">预警科目</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选和操作 -->
    <el-card class="filter-card" shadow="never">
      <div class="filter-content">
        <div class="filter-left">
          <el-form :model="filterForm" inline>
            <el-form-item label="学期">
              <el-select 
                v-model="filterForm.term" 
                placeholder="选择学期"
                style="width: 200px"
                @change="handleTermChange"
              >
                <el-option 
                  v-for="term in termOptions" 
                  :key="term.value"
                  :label="term.label"
                  :value="term.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="考试类型">
              <el-select 
                v-model="filterForm.examType" 
                placeholder="选择考试类型"
                style="width: 150px"
                clearable
              >
                <el-option label="全部考试" value="" />
                <el-option label="月考" value="MONTHLY" />
                <el-option label="期中考试" value="MIDTERM" />
                <el-option label="期末考试" value="FINAL" />
                <el-option label="平时测验" value="QUIZ" />
              </el-select>
            </el-form-item>
            <el-form-item label="科目">
              <el-select 
                v-model="filterForm.course" 
                placeholder="选择科目"
                style="width: 150px"
                clearable
              >
                <el-option label="全部科目" value="" />
                <el-option 
                  v-for="course in courseOptions" 
                  :key="course.value"
                  :label="course.label"
                  :value="course.value"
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
        </div>
        <div class="filter-right">
          <el-button-group>
            <el-button 
              :type="activeView === 'table' ? 'primary' : 'default'"
              @click="activeView = 'table'"
            >
              <el-icon><Grid /></el-icon>
              表格
            </el-button>
            <el-button 
              :type="activeView === 'chart' ? 'primary' : 'default'"
              @click="activeView = 'chart'"
            >
              <el-icon><DataAnalysis /></el-icon>
              图表
            </el-button>
          </el-button-group>
          <el-button @click="handleExport">
            <el-icon><Download /></el-icon>
            导出成绩单
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 表格视图 -->
    <div v-if="activeView === 'table'" class="table-view">
      <el-card>
        <el-table 
          :data="paginatedGrades"
          stripe
          style="width: 100%"
          v-loading="loading"
          @sort-change="handleSortChange"
        >
          <el-table-column 
            prop="examName" 
            label="考试名称" 
            width="180"
            sortable
          >
            <template #default="scope">
              <div class="exam-name-cell">
                <div class="exam-title">{{ scope.row.examName }}</div>
                <div class="exam-info">
                  <el-tag :type="getExamTypeTag(scope.row.examType)" size="small">
                    {{ getExamTypeText(scope.row.examType) }}
                  </el-tag>
                  <span class="exam-date">{{ scope.row.examDate }}</span>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column 
            prop="courseName" 
            label="科目" 
            width="120"
            sortable
          >
            <template #default="scope">
              <div class="course-cell">
                <div class="course-name">{{ scope.row.courseName }}</div>
                <div class="course-credit">{{ scope.row.credit }}学分</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column 
            prop="score" 
            label="分数" 
            width="100"
            sortable
            align="center"
          >
            <template #default="scope">
              <div class="score-cell" :class="getScoreClass(scope.row.score)">
                <span class="score-value">{{ scope.row.score }}</span>
                <span class="score-full">/{{ scope.row.fullScore }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column 
            prop="grade" 
            label="等级" 
            width="80"
            align="center"
          >
            <template #default="scope">
              <el-tag :type="getGradeType(scope.row.grade)" size="small">
                {{ scope.row.grade }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column 
            prop="classAvg" 
            label="班级平均分" 
            width="110"
            align="center"
          >
            <template #default="scope">
              <span :class="getAvgComparisonClass(scope.row.score, scope.row.classAvg)">
                {{ scope.row.classAvg }}
              </span>
            </template>
          </el-table-column>
          <el-table-column 
            prop="classRanking" 
            label="班级排名" 
            width="110"
            align="center"
          >
            <template #default="scope">
              <div class="ranking-cell">
                <el-tag :type="getRankingType(scope.row.classRanking, scope.row.totalStudents)">
                  {{ scope.row.classRanking }}
                </el-tag>
                <span class="ranking-total">/{{ scope.row.totalStudents }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column 
            prop="gradeRanking" 
            label="年级排名" 
            width="110"
            align="center"
          >
            <template #default="scope">
              <span class="grade-ranking">{{ scope.row.gradeRanking }}</span>
            </template>
          </el-table-column>
          <el-table-column 
            prop="teacherComment" 
            label="教师评语" 
            min-width="200"
          >
            <template #default="scope">
              <div class="comment-cell">
                <div class="comment-text" :title="scope.row.teacherComment">
                  {{ scope.row.teacherComment || '暂无评语' }}
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right" align="center">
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
                @click="handleViewAnalysis(scope.row)"
              >
                分析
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

    <!-- 图表视图 -->
    <div v-else class="chart-view">
      <el-row :gutter="20">
        <!-- 成绩趋势图 -->
        <el-col :span="16">
          <el-card>
            <template #header>
              <div class="chart-header">
                <span>成绩趋势分析</span>
                <div class="chart-actions">
                  <el-select 
                    v-model="chartCourse" 
                    placeholder="选择科目"
                    size="small"
                    style="width: 150px"
                  >
                    <el-option 
                      v-for="course in courseOptions" 
                      :key="course.value"
                      :label="course.label"
                      :value="course.value"
                    />
                  </el-select>
                  <el-button-group size="small">
                    <el-button 
                      :type="chartType === 'line' ? 'primary' : 'default'"
                      @click="chartType = 'line'"
                    >
                      折线图
                    </el-button>
                    <el-button 
                      :type="chartType === 'bar' ? 'primary' : 'default'"
                      @click="chartType = 'bar'"
                    >
                      柱状图
                    </el-button>
                  </el-button-group>
                </div>
              </div>
            </template>
            <div class="chart-container">
              <div class="trend-chart" ref="trendChartRef"></div>
            </div>
          </el-card>
        </el-col>

        <!-- 成绩分布 -->
        <el-col :span="8">
          <el-card>
            <template #header>
              <span>成绩分布</span>
            </template>
            <div class="chart-container">
              <div class="distribution-chart" ref="distributionChartRef"></div>
            </div>
          </el-card>
        </el-col>

        <!-- 各科对比 -->
        <el-col :span="24">
          <el-card style="margin-top: 20px;">
            <template #header>
              <div class="chart-header">
                <span>各科成绩对比</span>
                <div class="chart-actions">
                  <el-select 
                    v-model="comparisonType" 
                    placeholder="选择对比类型"
                    size="small"
                    style="width: 150px"
                  >
                    <el-option label="与班级平均分对比" value="class" />
                    <el-option label="与年级平均分对比" value="grade" />
                    <el-option label="个人各科对比" value="personal" />
                  </el-select>
                </div>
              </div>
            </template>
            <div class="chart-container">
              <div class="comparison-chart" ref="comparisonChartRef"></div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 成绩详情对话框 -->
    <el-dialog
      v-model="detailDialog.visible"
      :title="detailDialog.title"
      width="700px"
    >
      <div v-if="detailDialog.data" class="grade-detail">
        <!-- 基本信息 -->
        <el-descriptions :column="2" border>
          <el-descriptions-item label="考试名称">
            {{ detailDialog.data.examName }}
          </el-descriptions-item>
          <el-descriptions-item label="考试类型">
            <el-tag :type="getExamTypeTag(detailDialog.data.examType)">
              {{ getExamTypeText(detailDialog.data.examType) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="科目">
            {{ detailDialog.data.courseName }}
          </el-descriptions-item>
          <el-descriptions-item label="考试日期">
            {{ detailDialog.data.examDate }}
          </el-descriptions-item>
          <el-descriptions-item label="成绩">
            <div class="detail-score">
              <span :class="getScoreClass(detailDialog.data.score)">
                {{ detailDialog.data.score }}
              </span>
              <span class="score-full">/{{ detailDialog.data.fullScore }}</span>
              <el-tag :type="getGradeType(detailDialog.data.grade)" style="margin-left: 12px;">
                {{ detailDialog.data.grade }}
              </el-tag>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="班级排名">
            <div class="detail-ranking">
              <el-tag :type="getRankingType(detailDialog.data.classRanking, detailDialog.data.totalStudents)">
                第 {{ detailDialog.data.classRanking }} 名
              </el-tag>
              <span class="ranking-total">/{{ detailDialog.data.totalStudents }}</span>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="班级平均分">
            <span :class="getAvgComparisonClass(detailDialog.data.score, detailDialog.data.classAvg)">
              {{ detailDialog.data.classAvg }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="年级排名">
            第 {{ detailDialog.data.gradeRanking }} 名
          </el-descriptions-item>
        </el-descriptions>

        <!-- 成绩分析 -->
        <div class="grade-analysis">
          <h4>成绩分析</h4>
          <div class="analysis-content">
            <div class="analysis-item">
              <div class="analysis-label">与班级平均分差距：</div>
              <div :class="getDifferenceClass(detailDialog.data.score - detailDialog.data.classAvg)">
                {{ (detailDialog.data.score - detailDialog.data.classAvg).toFixed(1) }}
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">班级百分比：</div>
              <div class="analysis-value">
                {{ ((1 - (detailDialog.data.classRanking - 1) / detailDialog.data.totalStudents) * 100).toFixed(1) }}%
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">成绩等级分布：</div>
              <div class="analysis-value">
                <el-progress 
                  :percentage="getGradePercentage(detailDialog.data.grade)"
                  :color="getGradeColor(detailDialog.data.grade)"
                  style="width: 200px;"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 教师评语 -->
        <div class="teacher-comment">
          <h4>教师评语</h4>
          <div class="comment-content">
            <el-input
              v-model="detailDialog.data.teacherComment"
              type="textarea"
              :rows="4"
              readonly
              placeholder="暂无评语"
            />
          </div>
        </div>

        <!-- 试卷分析 -->
        <div class="paper-analysis" v-if="detailDialog.data.paperAnalysis">
          <h4>试卷分析</h4>
          <div class="analysis-sections">
            <div class="section-item">
              <div class="section-title">得分情况：</div>
              <div class="section-content">
                选择题：{{ detailDialog.data.paperAnalysis.choiceScore }}/{{ detailDialog.data.paperAnalysis.choiceTotal }}分
              </div>
            </div>
            <div class="section-item">
              <div class="section-title">薄弱环节：</div>
              <div class="section-content">
                {{ detailDialog.data.paperAnalysis.weakPoints || '无' }}
              </div>
            </div>
            <div class="section-item">
              <div class="section-title">建议：</div>
              <div class="section-content">
                {{ detailDialog.data.paperAnalysis.suggestions || '无' }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialog.visible = false">关闭</el-button>
          <el-button 
            type="primary" 
            @click="handlePrintGrade(detailDialog.data)"
            v-if="detailDialog.data"
          >
            打印成绩单
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 成绩分析对话框 -->
    <el-dialog
      v-model="analysisDialog.visible"
      title="成绩分析报告"
      width="800px"
    >
      <div v-if="analysisDialog.data" class="analysis-report">
        <div class="report-header">
          <h3>{{ analysisDialog.data.courseName }} 成绩分析报告</h3>
          <p>学号：{{ studentInfo.studentId }} | 姓名：{{ studentInfo.name }} | 班级：{{ studentInfo.className }}</p>
        </div>

        <div class="report-content">
          <!-- 成绩趋势 -->
          <div class="report-section">
            <h4>成绩趋势</h4>
            <div class="section-content">
              <div class="trend-stats">
                <div class="trend-item">
                  <div class="trend-label">平均分</div>
                  <div class="trend-value">{{ analysisDialog.data.trendStats.avgScore }}</div>
                </div>
                <div class="trend-item">
                  <div class="trend-label">最高分</div>
                  <div class="trend-value">{{ analysisDialog.data.trendStats.highestScore }}</div>
                </div>
                <div class="trend-item">
                  <div class="trend-label">最低分</div>
                  <div class="trend-value">{{ analysisDialog.data.trendStats.lowestScore }}</div>
                </div>
                <div class="trend-item">
                  <div class="trend-label">波动系数</div>
                  <div class="trend-value">{{ analysisDialog.data.trendStats.volatility }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 知识点掌握情况 -->
          <div class="report-section" v-if="analysisDialog.data.knowledgePoints">
            <h4>知识点掌握情况</h4>
            <div class="section-content">
              <el-table :data="analysisDialog.data.knowledgePoints" size="small">
                <el-table-column prop="point" label="知识点" />
                <el-table-column prop="score" label="得分率" width="100">
                  <template #default="scope">
                    <el-progress 
                      :percentage="scope.row.score" 
                      :color="scope.row.score >= 80 ? '#67C23A' : scope.row.score >= 60 ? '#E6A23C' : '#F56C6C'"
                    />
                  </template>
                </el-table-column>
                <el-table-column prop="level" label="掌握程度" width="100">
                  <template #default="scope">
                    <el-tag :type="getKnowledgeLevelType(scope.row.level)">
                      {{ scope.row.level }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>

          <!-- 改进建议 -->
          <div class="report-section">
            <h4>学习建议</h4>
            <div class="section-content">
              <ul class="suggestions-list">
                <li v-for="(suggestion, index) in analysisDialog.data.suggestions" :key="index">
                  {{ suggestion }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="analysisDialog.visible = false">关闭</el-button>
          <el-button type="primary" @click="handleExportReport">导出报告</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  Search,
  Refresh,
  Download,
  Grid,
  DataAnalysis,
  TrendCharts,
  Trophy,
  Sort,
  Warning
} from '@element-plus/icons-vue'

// 响应式数据
const activeView = ref('table')
const loading = ref(false)
const currentTerm = ref('2024-2025学年第一学期')

// 学生信息
const studentInfo = reactive({
  name: '张三',
  studentId: '20240001',
  className: '高一(1)班'
})

// 成绩概览
const overview = reactive({
  averageScore: '85.5',
  highestScore: '96',
  classRanking: '12',
  warningCount: '2'
})

// 筛选表单
const filterForm = reactive({
  term: '2024-2025-1',
  examType: '',
  course: ''
})

// 学期选项
const termOptions = [
  { label: '2024-2025学年第一学期', value: '2024-2025-1' },
  { label: '2024-2025学年第二学期', value: '2024-2025-2' },
  { label: '2023-2024学年第一学期', value: '2023-2024-1' },
  { label: '2023-2024学年第二学期', value: '2023-2024-2' }
]

// 科目选项
const courseOptions = [
  { label: '语文', value: 'CHINESE' },
  { label: '数学', value: 'MATH' },
  { label: '英语', value: 'ENGLISH' },
  { label: '物理', value: 'PHYSICS' },
  { label: '化学', value: 'CHEMISTRY' },
  { label: '生物', value: 'BIOLOGY' },
  { label: '历史', value: 'HISTORY' },
  { label: '地理', value: 'GEOGRAPHY' },
  { label: '政治', value: 'POLITICS' }
]

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 成绩数据
const gradesData = ref([
  {
    id: 1,
    examName: '第一次月考',
    examType: 'MONTHLY',
    examDate: '2024-10-08',
    courseName: '数学',
    courseCode: 'MATH101',
    credit: 4,
    score: 85,
    fullScore: 100,
    grade: 'B',
    classAvg: 78.5,
    classRanking: 12,
    totalStudents: 45,
    gradeRanking: 65,
    teacherComment: '基础知识掌握较好，但解题思路需要拓展。继续努力！',
    paperAnalysis: {
      choiceScore: 36,
      choiceTotal: 40,
      weakPoints: '函数应用',
      suggestions: '多做函数应用题'
    }
  },
  {
    id: 2,
    examName: '第一次月考',
    examType: 'MONTHLY',
    examDate: '2024-10-09',
    courseName: '语文',
    courseCode: 'CHINESE101',
    credit: 4,
    score: 92,
    fullScore: 100,
    grade: 'A',
    classAvg: 85.2,
    classRanking: 5,
    totalStudents: 45,
    gradeRanking: 25,
    teacherComment: '阅读理解能力较强，作文表达流畅。继续保持！'
  },
  {
    id: 3,
    examName: '第一次月考',
    examType: 'MONTHLY',
    examDate: '2024-10-10',
    courseName: '英语',
    courseCode: 'ENGLISH101',
    credit: 4,
    score: 88,
    fullScore: 100,
    grade: 'B+',
    classAvg: 82.3,
    classRanking: 8,
    totalStudents: 45,
    gradeRanking: 42,
    teacherComment: '听力部分表现优秀，但语法知识需要加强。'
  },
  {
    id: 4,
    examName: '期中考试',
    examType: 'MIDTERM',
    examDate: '2024-11-15',
    courseName: '数学',
    courseCode: 'MATH101',
    credit: 4,
    score: 90,
    fullScore: 100,
    grade: 'A-',
    classAvg: 80.1,
    classRanking: 6,
    totalStudents: 45,
    gradeRanking: 38,
    teacherComment: '进步明显，继续保持！'
  },
  {
    id: 5,
    examName: '期中考试',
    examType: 'MIDTERM',
    examDate: '2024-11-16',
    courseName: '物理',
    courseCode: 'PHYSICS101',
    credit: 3,
    score: 76,
    fullScore: 100,
    grade: 'C+',
    classAvg: 72.5,
    classRanking: 25,
    totalStudents: 45,
    gradeRanking: 120,
    teacherComment: '力学部分掌握不够牢固，需要重点复习。',
    paperAnalysis: {
      choiceScore: 32,
      choiceTotal: 40,
      weakPoints: '牛顿定律',
      suggestions: '加强力学基础练习'
    }
  },
  {
    id: 6,
    examName: '平时测验',
    examType: 'QUIZ',
    examDate: '2024-10-20',
    courseName: '化学',
    courseCode: 'CHEMISTRY101',
    credit: 3,
    score: 82,
    fullScore: 100,
    grade: 'B',
    classAvg: 75.8,
    classRanking: 15,
    totalStudents: 45,
    gradeRanking: 85,
    teacherComment: '化学方程式掌握较好。'
  },
  {
    id: 7,
    examName: '期末考试',
    examType: 'FINAL',
    examDate: '2025-01-10',
    courseName: '数学',
    courseCode: 'MATH101',
    credit: 4,
    score: 94,
    fullScore: 100,
    grade: 'A',
    classAvg: 85.3,
    classRanking: 3,
    totalStudents: 45,
    gradeRanking: 18,
    teacherComment: '期末表现优异！继续保持！'
  }
])

// 图表相关
const trendChartRef = ref(null)
const distributionChartRef = ref(null)
const comparisonChartRef = ref(null)
const chartCourse = ref('MATH')
const chartType = ref('line')
const comparisonType = ref('class')

// 对话框
const detailDialog = reactive({
  visible: false,
  title: '',
  data: null
})

const analysisDialog = reactive({
  visible: false,
  data: null
})

// 计算属性：过滤后的成绩数据
const filteredGrades = computed(() => {
  let filtered = [...gradesData.value]
  
  // 按考试类型筛选
  if (filterForm.examType) {
    filtered = filtered.filter(grade => grade.examType === filterForm.examType)
  }
  
  // 按科目筛选
  if (filterForm.course) {
    filtered = filtered.filter(grade => grade.courseCode.startsWith(filterForm.course))
  }
  
  return filtered
})

// 计算属性：分页后的数据（纯函数，无副作用）
const paginatedGrades = computed(() => {
  // 只进行分页处理，不修改其他数据
  const startIndex = (pagination.currentPage - 1) * pagination.pageSize
  const endIndex = startIndex + pagination.pageSize
  return filteredGrades.value.slice(startIndex, endIndex)
})

// 使用 watch 来更新分页总数（将副作用移出计算属性）
watch(filteredGrades, (newFilteredGrades) => {
  pagination.total = newFilteredGrades.length
  // 如果当前页超过了总页数，重置到第一页
  const totalPages = Math.ceil(pagination.total / pagination.pageSize)
  if (pagination.currentPage > totalPages && totalPages > 0) {
    pagination.currentPage = 1
  }
}, { immediate: true })

// 方法：获取考试类型标签
const getExamTypeTag = (type) => {
  const typeMap = {
    'MONTHLY': 'primary',
    'MIDTERM': 'warning',
    'FINAL': 'danger',
    'QUIZ': 'info'
  }
  return typeMap[type] || 'default'
}

// 方法：获取考试类型文本
const getExamTypeText = (type) => {
  const textMap = {
    'MONTHLY': '月考',
    'MIDTERM': '期中',
    'FINAL': '期末',
    'QUIZ': '测验'
  }
  return textMap[type] || '未知'
}

// 方法：获取成绩样式
const getScoreClass = (score) => {
  if (score >= 90) return 'score-excellent'
  if (score >= 80) return 'score-good'
  if (score >= 60) return 'score-pass'
  return 'score-fail'
}

// 方法：获取等级类型
const getGradeType = (grade) => {
  const gradeMap = {
    'A': 'success',
    'A-': 'success',
    'B+': 'primary',
    'B': 'primary',
    'B-': 'primary',
    'C+': 'warning',
    'C': 'warning',
    'D': 'danger',
    'F': 'danger'
  }
  return gradeMap[grade] || 'info'
}

// 方法：获取平均分比较样式
const getAvgComparisonClass = (score, avg) => {
  if (score > avg + 10) return 'avg-higher'
  if (score < avg - 10) return 'avg-lower'
  return 'avg-normal'
}

// 方法：获取排名类型
const getRankingType = (ranking, total) => {
  const rate = ranking / total
  if (rate <= 0.2) return 'success'  // 前20%
  if (rate <= 0.5) return 'warning'  // 前50%
  return 'danger'  // 后50%
}

// 方法：获取知识点掌握程度类型
const getKnowledgeLevelType = (level) => {
  const levelMap = {
    '优秀': 'success',
    '良好': 'primary',
    '一般': 'warning',
    '薄弱': 'danger'
  }
  return levelMap[level] || 'info'
}

// 方法：获取差距样式
const getDifferenceClass = (difference) => {
  if (difference > 0) return 'difference-positive'
  if (difference < 0) return 'difference-negative'
  return 'difference-zero'
}

// 方法：获取等级百分比
const getGradePercentage = (grade) => {
  const gradeMap = {
    'A': 95,
    'A-': 90,
    'B+': 85,
    'B': 80,
    'B-': 75,
    'C+': 70,
    'C': 65,
    'D': 60,
    'F': 50
  }
  return gradeMap[grade] || 70
}

// 方法：获取等级颜色
const getGradeColor = (grade) => {
  const colorMap = {
    'A': '#67C23A',
    'A-': '#67C23A',
    'B+': '#409EFF',
    'B': '#409EFF',
    'B-': '#409EFF',
    'C+': '#E6A23C',
    'C': '#E6A23C',
    'D': '#F56C6C',
    'F': '#F56C6C'
  }
  return colorMap[grade] || '#909399'
}

// 事件处理
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleReset = () => {
  filterForm.term = '2024-2025-1'
  filterForm.examType = ''
  filterForm.course = ''
  handleSearch()
}

const handleTermChange = (term) => {
  const selectedTerm = termOptions.find(t => t.value === term)
  if (selectedTerm) {
    currentTerm.value = selectedTerm.label
  }
}

const handleExport = () => {
  ElMessage.success('开始导出成绩单...')
  // 这里可以实现导出功能
}

const handleSortChange = ({ column, prop, order }) => {
  console.log('排序:', column, prop, order)
}

const handlePageSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
}

const handlePageChange = (page) => {
  pagination.currentPage = page
}

const handleViewDetail = (grade) => {
  detailDialog.title = `${grade.courseName} - ${grade.examName} 成绩详情`
  detailDialog.data = { ...grade }
  detailDialog.visible = true
}

const handleViewAnalysis = (grade) => {
  analysisDialog.data = {
    ...grade,
    trendStats: {
      avgScore: '87.5',
      highestScore: '94',
      lowestScore: '76',
      volatility: '0.12'
    },
    knowledgePoints: [
      { point: '函数与方程', score: 85, level: '良好' },
      { point: '几何证明', score: 92, level: '优秀' },
      { point: '概率统计', score: 78, level: '一般' },
      { point: '导数应用', score: 65, level: '薄弱' }
    ],
    suggestions: [
      '加强导数应用部分的练习',
      '多做综合性题目提高解题能力',
      '定期复习已学知识点',
      '注意审题和计算准确性'
    ]
  }
  analysisDialog.visible = true
}

const handlePrintGrade = (grade) => {
  ElMessage.info(`打印 ${grade.courseName} 成绩单`)
}

const handleExportReport = () => {
  ElMessage.success('导出分析报告')
}

// 初始化ECharts图表
const initCharts = () => {
  nextTick(() => {
    // 成绩趋势图
    if (trendChartRef.value) {
      const trendChart = echarts.init(trendChartRef.value)
      const trendOption = {
        title: {
          text: '数学成绩趋势',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['个人成绩', '班级平均分'],
          top: '30'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '20%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ['第一次月考', '期中考试', '第二次月考', '期末考试']
        },
        yAxis: {
          type: 'value',
          name: '分数'
        },
        series: [
          {
            name: '个人成绩',
            type: chartType.value,
            data: [85, 90, 88, 94],
            smooth: true,
            lineStyle: {
              color: '#409EFF',
              width: 3
            },
            itemStyle: {
              color: '#409EFF'
            }
          },
          {
            name: '班级平均分',
            type: chartType.value,
            data: [78.5, 80.1, 79.3, 85.3],
            smooth: true,
            lineStyle: {
              color: '#67C23A',
              width: 3
            },
            itemStyle: {
              color: '#67C23A'
            }
          }
        ]
      }
      trendChart.setOption(trendOption)
      
      // 监听窗口大小变化
      window.addEventListener('resize', () => {
        trendChart.resize()
      })
    }

    // 成绩分布图
    if (distributionChartRef.value) {
      const distributionChart = echarts.init(distributionChartRef.value)
      const distributionOption = {
        title: {
          text: '成绩分布',
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          data: ['90-100分', '80-89分', '70-79分', '60-69分', '60分以下']
        },
        series: [
          {
            name: '成绩分布',
            type: 'pie',
            radius: '50%',
            data: [
              { value: 12, name: '90-100分', itemStyle: { color: '#67C23A' } },
              { value: 18, name: '80-89分', itemStyle: { color: '#409EFF' } },
              { value: 10, name: '70-79分', itemStyle: { color: '#E6A23C' } },
              { value: 4, name: '60-69分', itemStyle: { color: '#F56C6C' } },
              { value: 1, name: '60分以下', itemStyle: { color: '#909399' } }
            ],
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }
      distributionChart.setOption(distributionOption)
      
      window.addEventListener('resize', () => {
        distributionChart.resize()
      })
    }

    // 成绩对比图
    if (comparisonChartRef.value) {
      const comparisonChart = echarts.init(comparisonChartRef.value)
      const comparisonOption = {
        title: {
          text: '各科成绩对比',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        legend: {
          data: ['个人成绩', '班级平均分', '年级平均分'],
          top: '30'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '20%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ['语文', '数学', '英语', '物理', '化学', '生物']
        },
        yAxis: {
          type: 'value',
          name: '分数'
        },
        series: [
          {
            name: '个人成绩',
            type: 'bar',
            data: [92, 90, 88, 76, 82, 85],
            itemStyle: {
              color: '#409EFF'
            }
          },
          {
            name: '班级平均分',
            type: 'bar',
            data: [85.2, 80.1, 82.3, 72.5, 75.8, 78.2],
            itemStyle: {
              color: '#67C23A'
            }
          },
          {
            name: '年级平均分',
            type: 'bar',
            data: [83.5, 78.6, 80.9, 70.2, 73.5, 76.8],
            itemStyle: {
              color: '#E6A23C'
            }
          }
        ]
      }
      comparisonChart.setOption(comparisonOption)
      
      window.addEventListener('resize', () => {
        comparisonChart.resize()
      })
    }
  })
}

// 初始化
onMounted(() => {
  handleSearch()
  
  // 计算概览数据
  const scores = gradesData.value.map(g => g.score)
  overview.averageScore = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
  overview.highestScore = Math.max(...scores)
  
  // 计算预警科目数
  overview.warningCount = gradesData.value.filter(g => g.score < 70).length
  
  // 初始化图表
  initCharts()
})
</script>

<style scoped>
.my-grades-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0 0 12px 0;
  color: #303133;
}

.header-subtitle {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #606266;
}

.student-info,
.academic-term {
  font-size: 14px;
}

.grades-overview {
  margin-bottom: 20px;
}

.overview-item {
  display: flex;
  align-items: center;
}

.overview-icon {
  font-size: 36px;
  margin-right: 16px;
}

.overview-content {
  flex: 1;
}

.overview-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 4px;
}

.overview-label {
  color: #909399;
  font-size: 14px;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

/* 表格单元格样式 */
.exam-name-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.exam-title {
  font-weight: 500;
  color: #303133;
}

.exam-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.exam-date {
  font-size: 12px;
  color: #909399;
}

.course-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.course-name {
  font-weight: 500;
  color: #303133;
}

.course-credit {
  font-size: 12px;
  color: #909399;
}

.score-cell {
  font-weight: bold;
}

.score-excellent {
  color: #67C23A;
}

.score-good {
  color: #409EFF;
}

.score-pass {
  color: #E6A23C;
}

.score-fail {
  color: #F56C6C;
}

.score-full {
  font-size: 12px;
  color: #909399;
  margin-left: 4px;
}

.avg-higher {
  color: #67C23A;
  font-weight: 500;
}

.avg-normal {
  color: #606266;
}

.avg-lower {
  color: #F56C6C;
  font-weight: 500;
}

.ranking-cell {
  display: flex;
  align-items: center;
  gap: 4px;
  justify-content: center;
}

.ranking-total {
  font-size: 12px;
  color: #909399;
}

.grade-ranking {
  color: #606266;
}

.comment-cell {
  max-width: 300px;
}

.comment-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #606266;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 图表视图 */
.chart-view {
  margin-top: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.chart-container {
  height: 300px;
}

.trend-chart,
.distribution-chart,
.comparison-chart {
  width: 100%;
  height: 100%;
}

/* 成绩详情对话框 */
.grade-detail {
  padding: 10px 0;
}

.detail-score {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-ranking {
  display: flex;
  align-items: center;
  gap: 8px;
}

.grade-analysis,
.teacher-comment,
.paper-analysis {
  margin-top: 20px;
}

.grade-analysis h4,
.teacher-comment h4,
.paper-analysis h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.analysis-content {
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.analysis-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.analysis-item:last-child {
  margin-bottom: 0;
}

.analysis-label {
  width: 120px;
  color: #606266;
  font-weight: 500;
}

.analysis-value {
  flex: 1;
}

.difference-positive {
  color: #67C23A;
  font-weight: bold;
}

.difference-negative {
  color: #F56C6C;
  font-weight: bold;
}

.difference-zero {
  color: #606266;
}

.comment-content {
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.analysis-sections {
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.section-item {
  margin-bottom: 12px;
}

.section-item:last-child {
  margin-bottom: 0;
}

.section-title {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.section-content {
  color: #606266;
  line-height: 1.6;
}

/* 分析报告 */
.analysis-report {
  padding: 10px 0;
}

.report-header {
  text-align: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.report-header h3 {
  margin: 0 0 8px 0;
  color: #303133;
}

.report-header p {
  margin: 0;
  color: #606266;
}

.report-section {
  margin-bottom: 20px;
}

.report-section h4 {
  margin: 0 0 12px 0;
  color: #303133;
  padding-left: 8px;
  border-left: 4px solid #409EFF;
}

.section-content {
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.trend-stats {
  display: flex;
  justify-content: space-around;
}

.trend-item {
  text-align: center;
}

.trend-label {
  color: #606266;
  margin-bottom: 8px;
}

.trend-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
}

.suggestions-list {
  margin: 0;
  padding-left: 20px;
  color: #606266;
}

.suggestions-list li {
  margin-bottom: 8px;
}

.suggestions-list li:last-child {
  margin-bottom: 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .filter-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .filter-right {
    width: 100%;
    justify-content: flex-end;
  }
}

@media (max-width: 768px) {
  .grades-overview .el-col {
    margin-bottom: 16px;
  }
  
  .chart-view .el-col {
    margin-bottom: 16px;
  }
  
  .chart-container {
    height: 250px;
  }
  
  .exam-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .comment-cell {
    max-width: 150px;
  }
}

@media (max-width: 480px) {
  .header-subtitle {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .filter-left .el-form--inline .el-form-item {
    margin-right: 8px;
    margin-bottom: 8px;
  }
  
  .filter-right {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>