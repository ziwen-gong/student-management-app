<template>
  <el-dialog
    v-model="dialogVisible"
    title="德育分详情"
    width="800px"
    :before-close="handleClose"
  >
    <div v-if="studentData" class="points-detail">
      <!-- 学生信息卡片 -->
      <el-card class="student-info-card">
        <div class="student-header">
          <div class="student-avatar">
            <el-avatar :size="60" :src="studentData.avatar" />
          </div>
          <div class="student-info">
            <h3 class="student-name">{{ studentData.name }}</h3>
            <div class="student-meta">
              <span class="meta-item">
                <el-icon><User /></el-icon>
                学号：{{ studentData.studentId }}
              </span>
              <span class="meta-item">
                <el-icon><OfficeBuilding /></el-icon>
                班级：{{ studentData.className || '未知' }}
              </span>
              <span class="meta-item">
                <el-icon><Calendar /></el-icon>
                入学时间：{{ formatDate(studentData.enrollmentDate) }}
              </span>
            </div>
          </div>
          <div class="points-summary">
            <div class="current-points" :class="getPointsLevelClass(studentData.currentPoints)">
              {{ studentData.currentPoints }}
            </div>
            <div class="points-label">当前德育分</div>
            <div class="points-rank">
              <el-tag :type="getRankTag(studentData.rank)" size="large">
                班级排名：第{{ studentData.rank }}名
              </el-tag>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 统计概览 -->
      <el-card class="stats-card">
        <template #header>
          <span class="card-title">统计概览</span>
        </template>
        <div class="stats-content">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-label">本学期加分次数</div>
              <div class="stat-value add-count">{{ studentData.stats?.addCount || 0 }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">本学期扣分次数</div>
              <div class="stat-value deduct-count">{{ studentData.stats?.deductCount || 0 }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">累计加分</div>
              <div class="stat-value add-total">+{{ studentData.stats?.totalAddPoints || 0 }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">累计扣分</div>
              <div class="stat-value deduct-total">-{{ studentData.stats?.totalDeductPoints || 0 }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">学期平均分</div>
              <div class="stat-value">{{ studentData.stats?.termAverage || 0 }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">排名变化</div>
              <div class="stat-value">
                <span :class="getTrendClass(studentData.stats?.rankChange || 0)">
                  <el-icon v-if="studentData.stats?.rankChange > 0"><Top /></el-icon>
                  <el-icon v-if="studentData.stats?.rankChange < 0"><Bottom /></el-icon>
                  {{ studentData.stats?.rankChange > 0 ? '上升' : studentData.stats?.rankChange < 0 ? '下降' : '不变' }}
                  {{ studentData.stats?.rankChange !== 0 ? Math.abs(studentData.stats.rankChange) + '名' : '' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 分数趋势图 -->
      <el-card class="trend-card" v-if="showChart">
        <template #header>
          <span class="card-title">德育分变化趋势</span>
          <div class="chart-actions">
            <el-radio-group v-model="trendRange" size="small" @change="handleTrendRangeChange">
              <el-radio-button label="week">本周</el-radio-button>
              <el-radio-button label="month">本月</el-radio-button>
              <el-radio-button label="term">本学期</el-radio-button>
            </el-radio-group>
          </div>
        </template>
        <div class="chart-container">
          <div class="chart-placeholder">
            <el-empty description="图表开发中" :image-size="100" />
          </div>
        </div>
      </el-card>

      <!-- 分数记录 -->
      <el-card class="records-card">
        <template #header>
          <span class="card-title">分数记录</span>
          <div class="filter-actions">
            <el-select
              v-model="recordFilter.type"
              placeholder="记录类型"
              size="small"
              style="width: 120px"
            >
              <el-option label="全部记录" value="all" />
              <el-option label="加分记录" value="add" />
              <el-option label="扣分记录" value="deduct" />
            </el-select>
            <el-date-picker
              v-model="recordFilter.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              size="small"
              style="width: 240px; margin-left: 8px"
            />
            <el-button type="primary" size="small" @click="handleSearchRecords">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
          </div>
        </template>
        <div class="records-content">
          <el-timeline>
            <el-timeline-item
              v-for="record in filteredRecords"
              :key="record.id"
              :timestamp="formatDateTime(record.createTime)"
              :type="record.points > 0 ? 'success' : 'danger'"
              placement="top"
              :hide-timestamp="record.hideTimestamp"
            >
              <el-card shadow="hover">
                <div class="record-content">
                  <div class="record-header">
                    <div class="record-points" :class="record.points > 0 ? 'add' : 'deduct'">
                      {{ record.points > 0 ? '+' : '' }}{{ record.points }}
                    </div>
                    <div class="record-title">
                      <strong>{{ record.title || getRecordTitle(record) }}</strong>
                      <el-tag v-if="record.category" size="small" style="margin-left: 8px">
                        {{ getCategoryText(record.category) }}
                      </el-tag>
                      <el-tag v-if="record.isPublic" type="info" size="small" style="margin-left: 8px">
                        已公示
                      </el-tag>
                    </div>
                  </div>
                  <div class="record-details">
                    <div class="record-reason">
                      <span class="label">原因：</span>
                      <span class="value">{{ record.reason }}</span>
                    </div>
                    <div class="record-meta">
                      <span class="meta-item">
                        <el-icon><User /></el-icon>
                        操作人：{{ record.operatorName || '系统' }}
                      </span>
                      <span class="meta-item">
                        <el-icon><Document /></el-icon>
                        来源：{{ getSourceText(record.source) }}
                      </span>
                      <span class="meta-item" v-if="record.notes">
                        <el-icon><Comment /></el-icon>
                        备注：{{ record.notes }}
                      </span>
                    </div>
                    <div class="record-actions" v-if="record.attachments && record.attachments.length > 0">
                      <el-button
                        v-for="(file, index) in record.attachments"
                        :key="index"
                        type="primary"
                        text
                        size="small"
                        @click="handlePreviewAttachment(file)"
                      >
                        <el-icon><Document /></el-icon>
                        {{ file.name }}
                      </el-button>
                    </div>
                  </div>
                </div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
          
          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="recordPagination.currentPage"
              v-model:page-size="recordPagination.pageSize"
              :total="recordPagination.total"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handlePageSizeChange"
              @current-change="handlePageChange"
            />
          </div>
          
          <div v-if="filteredRecords.length === 0" class="empty-records">
            <el-empty description="暂无记录" :image-size="80" />
          </div>
        </div>
      </el-card>

      <!-- 统计分析 -->
      <el-card class="analysis-card" v-if="studentData.analysis">
        <template #header>
          <span class="card-title">统计分析</span>
        </template>
        <div class="analysis-content">
          <div class="analysis-item" v-if="studentData.analysis.mostAddCategory">
            <span class="label">最常加分项：</span>
            <span class="value">{{ getCategoryText(studentData.analysis.mostAddCategory) }}</span>
            <span class="count">（{{ studentData.analysis.mostAddCount }}次）</span>
          </div>
          <div class="analysis-item" v-if="studentData.analysis.mostDeductCategory">
            <span class="label">最常扣分项：</span>
            <span class="value">{{ getCategoryText(studentData.analysis.mostDeductCategory) }}</span>
            <span class="count">（{{ studentData.analysis.mostDeductCount }}次）</span>
          </div>
          <div class="analysis-item" v-if="studentData.analysis.lastAddDate">
            <span class="label">最近加分：</span>
            <span class="value">{{ formatDate(studentData.analysis.lastAddDate) }}</span>
          </div>
          <div class="analysis-item" v-if="studentData.analysis.lastDeductDate">
            <span class="label">最近扣分：</span>
            <span class="value">{{ formatDate(studentData.analysis.lastDeductDate) }}</span>
          </div>
          <div class="analysis-item" v-if="studentData.analysis.improvement">
            <span class="label">进步趋势：</span>
            <el-progress 
              :percentage="studentData.analysis.improvement.percentage" 
              :status="studentData.analysis.improvement.status"
              :text-inside="true"
              :stroke-width="20"
              style="width: 200px; display: inline-block; margin-left: 10px;"
            />
            <span class="trend-text">{{ studentData.analysis.improvement.text }}</span>
          </div>
        </div>
      </el-card>
    </div>

    <div v-else class="empty-state">
      <el-empty description="暂无学生信息" />
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handleExport">
          <el-icon><Download /></el-icon>
          导出记录
        </el-button>
        <el-button type="success" @click="handleAddPoints">
          <el-icon><Plus /></el-icon>
          手动加分
        </el-button>
        <el-button type="warning" @click="handleDeductPoints">
          <el-icon><Minus /></el-icon>
          手动扣分
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  User, 
  OfficeBuilding, 
  Calendar, 
  Top, 
  Bottom, 
  Search, 
  Document, 
  Comment, 
  Download, 
  Plus, 
  Minus 
} from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  studentData: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'add-points', 'deduct-points', 'export'])

// 对话框可见性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 趋势范围
const trendRange = ref('term')

// 是否显示图表
const showChart = ref(false)

// 记录筛选
const recordFilter = reactive({
  type: 'all',
  dateRange: []
})

// 分页
const recordPagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 模拟的记录数据
const mockRecords = [
  {
    id: '1',
    createTime: '2024-01-15 14:30:00',
    points: 5,
    title: '期中考试进步奖',
    reason: '数学成绩从75分提升到92分，进步显著',
    category: 'study_progress',
    source: 'reward',
    operatorName: '张老师',
    isPublic: true,
    attachments: []
  },
  {
    id: '2',
    createTime: '2024-01-14 16:45:00',
    points: -3,
    title: '课堂纪律扣分',
    reason: '上课玩手机，影响课堂纪律',
    category: 'class_discipline',
    source: 'punishment',
    operatorName: '李老师',
    isPublic: true,
    attachments: []
  },
  {
    id: '3',
    createTime: '2024-01-10 10:20:00',
    points: 2,
    title: '帮助同学',
    reason: '主动帮助同学解决学习问题',
    category: 'help_classmates',
    source: 'manual',
    operatorName: '王老师',
    notes: '表现积极',
    isPublic: true
  }
]

// 计算属性
const filteredRecords = computed(() => {
  let records = mockRecords
  
  // 类型筛选
  if (recordFilter.type === 'add') {
    records = records.filter(r => r.points > 0)
  } else if (recordFilter.type === 'deduct') {
    records = records.filter(r => r.points < 0)
  }
  
  // 日期筛选（模拟）
  if (recordFilter.dateRange && recordFilter.dateRange.length === 2) {
    // 这里可以实现日期筛选逻辑
  }
  
  // 分页
  const start = (recordPagination.currentPage - 1) * recordPagination.pageSize
  const end = start + recordPagination.pageSize
  return records.slice(start, end)
})

// 德育分等级
const getPointsLevelClass = (points) => {
  if (points >= 90) return 'points-excellent'
  if (points >= 80) return 'points-good'
  if (points >= 60) return 'points-average'
  return 'points-poor'
}

// 排名标签
const getRankTag = (rank) => {
  if (rank <= 3) return 'success'
  if (rank <= 10) return 'warning'
  return 'info'
}

// 趋势分类
const getTrendClass = (change) => {
  if (change > 0) return 'trend-up'
  if (change < 0) return 'trend-down'
  return 'trend-stable'
}

// 记录标题
const getRecordTitle = (record) => {
  if (record.source === 'reward') return '奖励加分'
  if (record.source === 'punishment') return '处分扣分'
  return record.points > 0 ? '手动加分' : '手动扣分'
}

// 类别文本
const getCategoryText = (category) => {
  const map = {
    'study_progress': '学习进步',
    'excellent_cadre': '优秀干部',
    'competition_award': '竞赛获奖',
    'moral_excellence': '品德优秀',
    'other_add': '其他加分',
    'class_performance': '课堂表现',
    'homework_excellent': '作业优秀',
    'labor_hygiene': '劳动卫生',
    'help_classmates': '帮助同学',
    'participate_activity': '参加活动',
    'class_discipline': '课堂纪律',
    'homework_missing': '作业未交',
    'hygiene_unqualified': '卫生不达标',
    'late_early': '迟到早退',
    'improper_behavior': '行为不当',
    'other_deduct': '其他扣分'
  }
  return map[category] || category
}

// 来源文本
const getSourceText = (source) => {
  switch(source) {
    case 'reward': return '奖励系统'
    case 'punishment': return '处分系统'
    case 'manual': return '手动调整'
    case 'auto': return '自动系统'
    default: return source
  }
}

// 格式化工具函数
const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
  const date = new Date(dateTime)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN')
}

// 事件处理
const handleClose = () => {
  dialogVisible.value = false
}

const handleTrendRangeChange = (range) => {
  console.log('趋势范围变化:', range)
  showChart.value = true
}

const handleSearchRecords = () => {
  ElMessage.info('搜索记录')
}

const handlePageSizeChange = (size) => {
  recordPagination.pageSize = size
  recordPagination.currentPage = 1
}

const handlePageChange = (page) => {
  recordPagination.currentPage = page
}

const handlePreviewAttachment = (file) => {
  if (file.url) {
    window.open(file.url, '_blank')
  } else {
    ElMessage.info('文件预览地址未配置')
  }
}

const handleExport = () => {
  ElMessage.info('导出功能开发中...')
  emit('export', props.studentData)
}

const handleAddPoints = () => {
  dialogVisible.value = false
  emit('add-points', props.studentData)
}

const handleDeductPoints = () => {
  dialogVisible.value = false
  emit('deduct-points', props.studentData)
}
</script>

<style scoped>
.points-detail {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 10px;
}

.student-info-card {
  margin-bottom: 16px;
}

.student-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.student-avatar {
  flex-shrink: 0;
}

.student-info {
  flex: 1;
}

.student-name {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #333;
}

.student-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  color: #666;
  font-size: 14px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.points-summary {
  text-align: center;
  flex-shrink: 0;
}

.current-points {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 4px;
}

.points-excellent {
  color: #67C23A;
}

.points-good {
  color: #409EFF;
}

.points-average {
  color: #E6A23C;
}

.points-poor {
  color: #F56C6C;
}

.points-label {
  color: #666;
  font-size: 14px;
  margin-bottom: 8px;
}

.stats-card,
.trend-card,
.records-card,
.analysis-card {
  margin-bottom: 16px;
}

.card-title {
  font-weight: bold;
}

.stats-content {
  padding: 8px 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-item {
  text-align: center;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.3s;
}

.stat-item:hover {
  border-color: #409EFF;
  background-color: #f0f9ff;
}

.stat-label {
  color: #666;
  font-size: 12px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
}

.add-count,
.add-total {
  color: #67C23A;
}

.deduct-count,
.deduct-total {
  color: #F56C6C;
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

.chart-actions {
  float: right;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.filter-actions {
  float: right;
}

.records-content {
  padding: 16px 0;
}

.record-content {
  padding: 8px 0;
}

.record-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.record-points {
  font-size: 24px;
  font-weight: bold;
  margin-right: 16px;
  min-width: 60px;
}

.record-points.add {
  color: #67C23A;
}

.record-points.deduct {
  color: #F56C6C;
}

.record-title {
  flex: 1;
}

.record-details {
  padding-left: 76px;
}

.record-reason {
  margin-bottom: 8px;
  line-height: 1.5;
}

.record-reason .label {
  color: #606266;
  font-weight: 500;
}

.record-reason .value {
  color: #303133;
}

.record-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 8px;
  color: #909399;
  font-size: 12px;
}

.record-meta .meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.record-actions {
  margin-top: 8px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.empty-records {
  padding: 40px 0;
  text-align: center;
}

.analysis-content {
  padding: 12px 0;
}

.analysis-item {
  margin-bottom: 12px;
  font-size: 14px;
}

.analysis-item .label {
  color: #606266;
  min-width: 100px;
  display: inline-block;
}

.analysis-item .value {
  color: #303133;
  font-weight: 500;
}

.analysis-item .count {
  color: #909399;
  font-size: 12px;
}

.trend-text {
  margin-left: 10px;
  color: #666;
  font-size: 12px;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

@media (max-width: 768px) {
  .student-header {
    flex-direction: column;
    text-align: center;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .record-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .record-details {
    padding-left: 0;
  }
  
  .filter-actions {
    float: none;
    margin-top: 12px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
}
</style>