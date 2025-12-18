<template>
  <div class="grade-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="grade-info">
            <span class="title">成绩管理</span>
            <div class="subject-info" v-if="currentSubject">
              <el-tag type="primary">{{ currentSubject.name }}</el-tag>
              <span class="teacher-name">任教教师：{{ teacherInfo.name }}</span>
            </div>
          </div>
          <div class="header-actions">
            <el-button @click="handleExport" :disabled="gradeList.length === 0">
              <el-icon><Download /></el-icon>
              导出成绩
            </el-button>
            <el-button type="primary" @click="handleRecordScore">
              <el-icon><Edit /></el-icon>
              录入成绩
            </el-button>
          </div>
        </div>
      </template>

      <!-- 科目选择 -->
      <div class="subject-filter">
        <div class="filter-title">选择科目：</div>
        <el-select
          v-model="selectedSubjectId"
          placeholder="请选择科目"
          @change="handleSubjectChange"
          style="width: 200px; margin-right: 16px"
        >
          <el-option 
            v-for="subject in teachingSubjects" 
            :key="subject.id"
            :label="subject.name"
            :value="subject.id"
          />
        </el-select>
        <el-select
          v-model="selectedClassId"
          placeholder="请选择班级"
          @change="handleClassChange"
          style="width: 200px; margin-right: 16px"
          :disabled="!selectedSubjectId"
        >
          <el-option 
            v-for="classItem in availableClasses" 
            :key="classItem.id"
            :label="classItem.name"
            :value="classItem.id"
          />
        </el-select>
        <el-button type="primary" @click="handleLoadGrades" :disabled="!selectedClassId">
          <el-icon><Search /></el-icon>
          查询成绩
        </el-button>
      </div>

      <!-- 成绩统计卡片 -->
      <div v-if="selectedClassId && gradeList.length > 0" class="stats-cards">
        <el-card shadow="hover">
          <template #header>
            <span class="stats-title">平均分</span>
          </template>
          <div class="stats-content">
            <div class="stats-value">{{ classStats.average || '--' }}</div>
            <div class="stats-label">满分：{{ classStats.fullScore || 100 }}</div>
          </div>
        </el-card>
        
        <el-card shadow="hover">
          <template #header>
            <span class="stats-title">最高分</span>
          </template>
          <div class="stats-content">
            <div class="stats-value">{{ classStats.highest || '--' }}</div>
            <div class="stats-label">{{ classStats.highestStudent || '--' }}</div>
          </div>
        </el-card>
        
        <el-card shadow="hover">
          <template #header>
            <span class="stats-title">及格率</span>
          </template>
          <div class="stats-content">
            <div class="stats-value">{{ classStats.passRate || '--' }}</div>
            <div class="stats-label">不及格：{{ classStats.failCount || 0 }}人</div>
          </div>
        </el-card>
        
        <el-card shadow="hover">
          <template #header>
            <span class="stats-title">优秀率</span>
          </template>
          <div class="stats-content">
            <div class="stats-value">{{ classStats.excellentRate || '--' }}</div>
            <div class="stats-label">优秀：{{ classStats.excellentCount || 0 }}人</div>
          </div>
        </el-card>
      </div>

      <!-- 成绩列表 -->
      <div v-if="gradeList.length > 0" class="grade-list-section">
        <div class="section-header">
          <h3>{{ currentSubject?.name }} - {{ currentClass?.name }} 成绩列表</h3>
          <div class="section-actions">
            <el-button type="success" @click="handleBatchSave" :disabled="!hasChangedScores">
              <el-icon><Finished /></el-icon>
              保存所有更改
            </el-button>
            <el-button @click="handleDownloadTemplate">
              <el-icon><Document /></el-icon>
              下载模板
            </el-button>
          </div>
        </div>
        
        <el-table
          :data="gradeList"
          style="width: 100%"
          v-loading="loading"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="studentId" label="学号" width="100" />
          <el-table-column prop="studentName" label="姓名" width="90" />
          <el-table-column label="平时成绩" width="120" align="center">
            <template #default="scope">
              <el-input-number
                v-model="scope.row.usualScore"
                :min="0"
                :max="100"
                :step="0.5"
                size="small"
                :controls="false"
                @change="handleScoreChange(scope.row, 'usualScore')"
              />
            </template>
          </el-table-column>
          <el-table-column label="期中成绩" width="120" align="center">
            <template #default="scope">
              <el-input-number
                v-model="scope.row.midtermScore"
                :min="0"
                :max="100"
                :step="0.5"
                size="small"
                :controls="false"
                @change="handleScoreChange(scope.row, 'midtermScore')"
              />
            </template>
          </el-table-column>
          <el-table-column label="期末成绩" width="120" align="center">
            <template #default="scope">
              <el-input-number
                v-model="scope.row.finalScore"
                :min="0"
                :max="100"
                :step="0.5"
                size="small"
                :controls="false"
                @change="handleScoreChange(scope.row, 'finalScore')"
              />
            </template>
          </el-table-column>
          <el-table-column prop="totalScore" label="总评成绩" width="100" align="center">
            <template #default="scope">
              <span :class="getScoreClass(scope.row.totalScore)">
                {{ scope.row.totalScore || '--' }}
              </span>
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
              <span v-if="scope.row.ranking">第{{ scope.row.ranking }}名</span>
              <span v-else>--</span>
            </template>
          </el-table-column>
          <el-table-column label="评语" min-width="150">
            <template #default="scope">
              <el-input
                v-model="scope.row.comment"
                size="small"
                placeholder="输入评语"
                @input="handleCommentChange(scope.row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="scope">
              <el-button 
                type="primary" 
                link 
                size="small" 
                @click="handleSaveStudent(scope.row)"
                :disabled="!scope.row.changed"
              >
                {{ scope.row.changed ? '保存' : '已保存' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 批量操作 -->
        <div v-if="selectedStudents.length > 0" class="batch-actions">
          <span>已选择 {{ selectedStudents.length }} 名学生</span>
          <el-button type="primary" @click="handleSaveSelected" :disabled="!hasChangedSelected">
            保存选中
          </el-button>
          <el-button @click="selectedStudents = []">取消选择</el-button>
        </div>

        <!-- 成绩分布图 -->
        <div v-if="gradeList.length > 0" class="distribution-chart">
          <el-card>
            <template #header>
              <span>成绩分布统计</span>
            </template>
            <div class="distribution-container">
              <div class="distribution-item" v-for="item in distributionData" :key="item.range">
                <div class="range-label">{{ item.range }}</div>
                <div class="bar-container">
                  <div 
                    class="distribution-bar" 
                    :style="{ width: item.percentage + '%' }"
                    :class="getRangeClass(item.range)"
                  ></div>
                </div>
                <div class="distribution-count">{{ item.count }}人 ({{ item.percentage }}%)</div>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <!-- 暂无数据提示 -->
      <div v-else-if="selectedClassId" class="empty-state">
        <el-empty description="暂无成绩数据，请点击'录入成绩'开始录入" />
      </div>
      <div v-else class="empty-state">
        <el-empty description="请先选择科目和班级" />
      </div>
    </el-card>

    <!-- 成绩录入对话框 -->
    <el-dialog
      v-model="showScoreDialog"
      title="成绩录入"
      width="500px"
    >
      <el-form :model="scoreForm" label-width="100px">
        <el-form-item label="考试类型" required>
          <el-select v-model="scoreForm.examType" placeholder="请选择考试类型">
            <el-option label="平时测验" value="usual" />
            <el-option label="期中考试" value="midterm" />
            <el-option label="期末考试" value="final" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="考试时间" required>
          <el-date-picker
            v-model="scoreForm.examDate"
            type="date"
            placeholder="选择考试日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="满分" required>
          <el-input-number
            v-model="scoreForm.fullScore"
            :min="0"
            :max="200"
            :step="10"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="备注">
          <el-input
            v-model="scoreForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showScoreDialog = false">取消</el-button>
          <el-button type="primary" @click="handleConfirmScore">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Download, Search, Document, Finished } from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const teacherInfo = ref({
  name: '张老师',
  teacherId: 'T001'
})

// 科目和班级数据
const teachingSubjects = ref([
  { id: 'MATH', name: '数学', fullScore: 150 },
  { id: 'CHINESE', name: '语文', fullScore: 150 },
  { id: 'ENGLISH', name: '英语', fullScore: 150 },
  { id: 'PHYSICS', name: '物理', fullScore: 100 },
  { id: 'CHEMISTRY', name: '化学', fullScore: 100 }
])

const availableClasses = ref([
  { id: 'C001', name: '高一(1)班', studentCount: 45 },
  { id: 'C002', name: '高一(2)班', studentCount: 46 },
  { id: 'C003', name: '高一(3)班', studentCount: 44 }
])

const selectedSubjectId = ref('')
const selectedClassId = ref('')
const gradeList = ref([])
const selectedStudents = ref([])
const showScoreDialog = ref(false)

// 成绩录入表单
const scoreForm = reactive({
  examType: 'usual',
  examDate: new Date().toISOString().split('T')[0],
  fullScore: 100,
  remark: ''
})

// 统计信息
const classStats = ref({
  average: 0,
  highest: 0,
  highestStudent: '',
  passRate: '0%',
  excellentRate: '0%',
  failCount: 0,
  excellentCount: 0,
  fullScore: 100
})

// 成绩分布数据
const distributionData = ref([])

// 计算属性
const currentSubject = computed(() => {
  return teachingSubjects.value.find(s => s.id === selectedSubjectId.value)
})

const currentClass = computed(() => {
  return availableClasses.value.find(c => c.id === selectedClassId.value)
})

const hasChangedScores = computed(() => {
  return gradeList.value.some(student => student.changed)
})

const hasChangedSelected = computed(() => {
  return selectedStudents.value.some(student => student.changed)
})

// 方法：科目变化
const handleSubjectChange = () => {
  selectedClassId.value = ''
  gradeList.value = []
  classStats.value = {
    average: 0,
    highest: 0,
    highestStudent: '',
    passRate: '0%',
    excellentRate: '0%',
    failCount: 0,
    excellentCount: 0,
    fullScore: currentSubject.value?.fullScore || 100
  }
}

// 方法：班级变化
const handleClassChange = () => {
  if (selectedClassId.value) {
    loadGrades()
  }
}

// 方法：加载成绩
const loadGrades = async () => {
  if (!selectedSubjectId.value || !selectedClassId.value) {
    ElMessage.warning('请先选择科目和班级')
    return
  }

  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // 生成模拟成绩数据
    gradeList.value = generateMockGrades()
    
    // 计算统计
    calculateStats()
    
    // 计算分布数据
    calculateDistribution()
    
  } catch (error) {
    ElMessage.error('加载成绩失败')
  } finally {
    loading.value = false
  }
}

const handleLoadGrades = loadGrades

// 方法：生成模拟成绩数据
const generateMockGrades = () => {
  const students = []
  const studentCount = currentClass.value?.studentCount || 45
  
  for (let i = 1; i <= studentCount; i++) {
    const usualScore = Math.floor(Math.random() * 21) + 80 // 80-100
    const midtermScore = Math.floor(Math.random() * 51) + 50 // 50-100
    const finalScore = Math.floor(Math.random() * 51) + 50 // 50-100
    const totalScore = Math.round(usualScore * 0.3 + midtermScore * 0.3 + finalScore * 0.4)
    
    students.push({
      id: `S${i}`,
      studentId: `202400${String(i).padStart(2, '0')}`,
      studentName: `学生${i}`,
      usualScore,
      midtermScore,
      finalScore,
      totalScore,
      grade: getGradeByScore(totalScore),
      ranking: i,
      comment: getRandomComment(totalScore),
      changed: false
    })
  }
  
  // 按总评分排序
  return students.sort((a, b) => b.totalScore - a.totalScore)
    .map((student, index) => ({
      ...student,
      ranking: index + 1
    }))
}

// 方法：计算统计
const calculateStats = () => {
  if (gradeList.value.length === 0) return
  
  const scores = gradeList.value.map(item => item.totalScore).filter(score => score !== undefined)
  const totalStudents = scores.length
  
  if (totalStudents === 0) return
  
  // 平均分
  const sum = scores.reduce((a, b) => a + b, 0)
  const average = (sum / totalStudents).toFixed(1)
  
  // 最高分
  const highest = Math.max(...scores)
  const highestStudent = gradeList.value.find(item => item.totalScore === highest)?.studentName || ''
  
  // 及格人数（假设60分及格）
  const passCount = scores.filter(score => score >= 60).length
  const passRate = ((passCount / totalStudents) * 100).toFixed(1) + '%'
  
  // 优秀人数（假设90分优秀）
  const excellentCount = scores.filter(score => score >= 90).length
  const excellentRate = ((excellentCount / totalStudents) * 100).toFixed(1) + '%'
  
  classStats.value = {
    average,
    highest,
    highestStudent,
    passRate,
    excellentRate,
    failCount: totalStudents - passCount,
    excellentCount,
    fullScore: currentSubject.value?.fullScore || 100
  }
}

// 方法：计算成绩分布
const calculateDistribution = () => {
  const ranges = [
    { range: '90-100', min: 90, max: 100 },
    { range: '80-89', min: 80, max: 89 },
    { range: '70-79', min: 70, max: 79 },
    { range: '60-69', min: 60, max: 69 },
    { range: '0-59', min: 0, max: 59 }
  ]
  
  const totalStudents = gradeList.value.length
  
  distributionData.value = ranges.map(range => {
    const count = gradeList.value.filter(student => 
      student.totalScore >= range.min && student.totalScore <= range.max
    ).length
    
    const percentage = totalStudents > 0 ? ((count / totalStudents) * 100).toFixed(1) : 0
    
    return {
      range: range.range,
      count,
      percentage: parseFloat(percentage)
    }
  })
}

// 方法：获取等级
const getGradeByScore = (score) => {
  if (score >= 90) return 'A'
  if (score >= 80) return 'B'
  if (score >= 70) return 'C'
  if (score >= 60) return 'D'
  return 'F'
}

// 方法：获取随机评语
const getRandomComment = (score) => {
  if (score >= 90) return '成绩优秀，继续保持！'
  if (score >= 80) return '表现良好，继续努力！'
  if (score >= 70) return '有进步空间，继续加油！'
  if (score >= 60) return '刚及格，需要加倍努力！'
  return '成绩不理想，需要重点关注！'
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

// 方法：获取分数段样式
const getRangeClass = (range) => {
  if (range.startsWith('90')) return 'range-excellent'
  if (range.startsWith('80')) return 'range-good'
  if (range.startsWith('70')) return 'range-normal'
  if (range.startsWith('60')) return 'range-pass'
  return 'range-fail'
}

// 方法：成绩变化
const handleScoreChange = (student) => {
  student.changed = true
  // 重新计算总评成绩（平时30% + 期中30% + 期末40%）
  const usual = student.usualScore || 0
  const midterm = student.midtermScore || 0
  const final = student.finalScore || 0
  student.totalScore = Math.round(usual * 0.3 + midterm * 0.3 + final * 0.4)
  student.grade = getGradeByScore(student.totalScore)
}

// 方法：评语变化
const handleCommentChange = (student) => {
  student.changed = true
}

// 方法：选择变化
const handleSelectionChange = (selection) => {
  selectedStudents.value = selection
}

// 方法：录入成绩
const handleRecordScore = () => {
  if (!selectedSubjectId.value || !selectedClassId.value) {
    ElMessage.warning('请先选择科目和班级')
    return
  }
  
  showScoreDialog.value = true
}

// 方法：确认成绩录入
const handleConfirmScore = async () => {
  if (!scoreForm.examType || !scoreForm.examDate || !scoreForm.fullScore) {
    ElMessage.warning('请填写完整的考试信息')
    return
  }
  
  try {
    loading.value = true
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))
    
    ElMessage.success('考试信息已保存，可以开始录入具体成绩了')
    showScoreDialog.value = false
    
    // 重置表单
    Object.assign(scoreForm, {
      examType: 'usual',
      examDate: new Date().toISOString().split('T')[0],
      fullScore: 100,
      remark: ''
    })
    
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    loading.value = false
  }
}

// 方法：保存单个学生
const handleSaveStudent = async (student) => {
  if (!student.changed) {
    ElMessage.warning('成绩未修改')
    return
  }
  
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    student.changed = false
    ElMessage.success(`${student.studentName}的成绩已保存`)
    
    // 重新计算统计
    calculateStats()
    calculateDistribution()
    
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 方法：批量保存选中
const handleSaveSelected = async () => {
  if (selectedStudents.value.length === 0) {
    ElMessage.warning('请先选择学生')
    return
  }
  
  const changedStudents = selectedStudents.value.filter(s => s.changed)
  if (changedStudents.length === 0) {
    ElMessage.warning('选中的学生成绩未修改')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要保存 ${changedStudents.length} 名学生的成绩吗？`,
      '批量保存确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    loading.value = true
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))
    
    changedStudents.forEach(student => {
      student.changed = false
    })
    
    ElMessage.success(`成功保存 ${changedStudents.length} 名学生的成绩`)
    
    // 重新计算统计
    calculateStats()
    calculateDistribution()
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('保存失败')
    }
  } finally {
    loading.value = false
  }
}

// 方法：批量保存所有
const handleBatchSave = async () => {
  const changedStudents = gradeList.value.filter(s => s.changed)
  if (changedStudents.length === 0) {
    ElMessage.warning('没有需要保存的修改')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要保存所有 ${changedStudents.length} 处修改吗？`,
      '批量保存确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    loading.value = true
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    changedStudents.forEach(student => {
      student.changed = false
    })
    
    ElMessage.success(`成功保存所有 ${changedStudents.length} 处修改`)
    
    // 重新计算统计
    calculateStats()
    calculateDistribution()
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('保存失败')
    }
  } finally {
    loading.value = false
  }
}

// 方法：导出成绩
const handleExport = async () => {
  if (gradeList.value.length === 0) {
    ElMessage.warning('没有成绩数据可导出')
    return
  }
  
  try {
    loading.value = true
    
    // 模拟导出过程
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // 构建导出数据
    const exportData = gradeList.value.map(student => ({
      学号: student.studentId,
      姓名: student.studentName,
      平时成绩: student.usualScore,
      期中成绩: student.midtermScore,
      期末成绩: student.finalScore,
      总评成绩: student.totalScore,
      等级: student.grade,
      排名: student.ranking,
      评语: student.comment
    }))
    
    // 模拟导出功能（实际项目中调用 exportToExcel）
    console.log('导出数据：', exportData) // 使用 exportData 变量
    simulateExportToExcel(exportData) // 调用模拟导出函数
    
    ElMessage.success(`成功导出 ${gradeList.value.length} 条成绩数据`)
    
    // 在实际项目中，这里应该触发文件下载
    // 模拟下载提示
    ElMessage.info('导出文件已生成，请查看下载')
    
  } catch (error) {
    ElMessage.error('导出失败')
  } finally {
    loading.value = false
  }
}

// 添加模拟导出函数
const simulateExportToExcel = (data) => {
  console.log('模拟导出Excel，数据条数：', data.length)
  // 这里可以调用实际的导出功能
  // exportToExcel(data, `${currentSubject.value?.name}_${currentClass.value?.name}_成绩表`)
}

// 方法：下载模板
const handleDownloadTemplate = () => {
  ElMessage.info('成绩导入模板下载功能开发中...')
  // 这里可以调用API下载Excel模板
}

// 初始化
onMounted(() => {
  // 默认选择第一个科目
  if (teachingSubjects.value.length > 0) {
    selectedSubjectId.value = teachingSubjects.value[0].id
  }
})
</script>

<style scoped>
.grade-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.title {
  font-size: 16px;
  font-weight: bold;
}

.subject-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.teacher-name {
  font-size: 14px;
  color: #666;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.subject-filter {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.filter-title {
  font-weight: 500;
  margin-right: 12px;
  color: #606266;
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

.grade-list-section {
  margin-top: 24px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.section-header h3 {
  margin: 0;
  color: #303133;
}

.section-actions {
  display: flex;
  gap: 10px;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
  padding: 16px;
  background-color: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #d9ecff;
}

.distribution-chart {
  margin-top: 24px;
}

.distribution-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
}

.distribution-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.range-label {
  width: 60px;
  font-weight: bold;
  text-align: right;
}

.bar-container {
  flex: 1;
  height: 24px;
  background-color: #f5f7fa;
  border-radius: 12px;
  overflow: hidden;
}

.distribution-bar {
  height: 100%;
  transition: width 0.3s ease;
}

.distribution-count {
  width: 120px;
  text-align: right;
  font-size: 14px;
  color: #606266;
}

.empty-state {
  padding: 60px 0;
  text-align: center;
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

/* 分数段样式 */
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

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .subject-filter {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .filter-title {
    margin-bottom: 8px;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .section-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>