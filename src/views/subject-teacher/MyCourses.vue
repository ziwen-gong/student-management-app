<template>
  <div class="my-courses">
    <el-card>
      <template #header>
        <div class="card-header">
          <span class="title">我的课程</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleExportSchedule">
              <el-icon><Calendar /></el-icon>
              导出课表
            </el-button>
            <el-button @click="handleViewAll">
              <el-icon><Search /></el-icon>
              查看详情
            </el-button>
          </div>
        </div>
      </template>

      <!-- 课程表选项卡 -->
      <el-tabs v-model="activeTab" class="course-tabs">
        <el-tab-pane label="本周课表" name="week">
          <div class="week-schedule">
            <!-- 周选择器 -->
            <div class="week-selector">
              <el-button-group>
                <el-button @click="handlePrevWeek">上一周</el-button>
                <el-button type="primary">{{ currentWeekRange }}</el-button>
                <el-button @click="handleNextWeek">下一周</el-button>
              </el-button-group>
              <el-button @click="handleCurrentWeek" style="margin-left: 16px">
                本周
              </el-button>
            </div>

            <!-- 课程表 -->
            <div class="schedule-table">
              <el-table
                :data="weekSchedule"
                style="width: 100%"
                border
                v-loading="loading"
              >
                <el-table-column prop="timeSlot" label="时间" width="120" fixed />
                <el-table-column 
                  v-for="day in weekDays" 
                  :key="day.value"
                  :label="day.label"
                  width="180"
                >
                  <template #default="scope">
                    <div 
                      v-if="getCourseByDayAndTime(day.value, scope.row.timeSlot)"
                      class="course-cell"
                      :class="getCourseCellClass(getCourseByDayAndTime(day.value, scope.row.timeSlot))"
                      @click="handleViewCourse(getCourseByDayAndTime(day.value, scope.row.timeSlot))"
                    >
                      <div class="course-name">
                        {{ getCourseByDayAndTime(day.value, scope.row.timeSlot)?.name }}
                      </div>
                      <div class="course-info">
                        <span class="class-name">
                          {{ getCourseByDayAndTime(day.value, scope.row.timeSlot)?.className }}
                        </span>
                        <span class="classroom">
                          {{ getCourseByDayAndTime(day.value, scope.row.timeSlot)?.classroom }}
                        </span>
                      </div>
                      <div class="course-time">
                        {{ scope.row.startTime }}-{{ scope.row.endTime }}
                      </div>
                    </div>
                    <div v-else class="empty-cell">
                      --
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="课程列表" name="list">
          <div class="course-list-section">
            <!-- 搜索条件 -->
            <el-form :model="searchForm" inline>
              <el-form-item label="课程名称">
                <el-input
                  v-model="searchForm.courseName"
                  placeholder="请输入课程名称"
                  clearable
                  style="width: 150px"
                />
              </el-form-item>
              <el-form-item label="班级">
                <el-select
                  v-model="searchForm.classId"
                  placeholder="请选择班级"
                  clearable
                  style="width: 150px"
                >
                  <el-option 
                    v-for="classItem in availableClasses" 
                    :key="classItem.id"
                    :label="classItem.name"
                    :value="classItem.id"
                  />
                </el-select>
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

            <!-- 课程列表 -->
            <el-table
              :data="courseList"
              style="width: 100%"
              v-loading="loading"
            >
              <el-table-column prop="name" label="课程" width="120" />
              <el-table-column prop="className" label="班级" width="120" />
              <el-table-column prop="classroom" label="教室" width="120" />
              <el-table-column label="上课时间" width="200">
                <template #default="scope">
                  <div>{{ scope.row.week }} {{ scope.row.timeSlot }}</div>
                  <div style="color: #999; font-size: 12px">
                    {{ scope.row.startTime }}-{{ scope.row.endTime }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="studentCount" label="学生数" width="90" align="center" />
              <el-table-column prop="courseWeeks" label="周次" width="100">
                <template #default="scope">
                  <el-tag size="small">
                    {{ scope.row.courseWeeks }}周
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getCourseStatusTag(scope.row.status)" size="small">
                    {{ getCourseStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180" fixed="right">
                <template #default="scope">
                  <el-button
                    type="primary"
                    link
                    size="small"
                    @click="handleViewCourseDetail(scope.row)"
                  >
                    详情
                  </el-button>
                  <el-button
                    type="warning"
                    link
                    size="small"
                    @click="handleTakeAttendance(scope.row)"
                  >
                    考勤
                  </el-button>
                  <el-button
                    type="success"
                    link
                    size="small"
                    @click="handleRecordScore(scope.row)"
                  >
                    成绩
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <!-- 分页和导出按钮 -->
            <div class="pagination-container">
              <div class="export-actions">
                <el-button type="success" @click="handleExportCourseList" :disabled="courseList.length === 0">
                  <el-icon><Download /></el-icon>
                  导出列表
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
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Calendar, Search, Refresh, Download } from '@element-plus/icons-vue'

// 路由
const router = useRouter()

// 响应式数据
const loading = ref(false)
const activeTab = ref('week')
const currentWeek = ref(1)

// 星期数据
const weekDays = [
  { value: 1, label: '星期一' },
  { value: 2, label: '星期二' },
  { value: 3, label: '星期三' },
  { value: 4, label: '星期四' },
  { value: 5, label: '星期五' },
  { value: 6, label: '星期六' },
  { value: 0, label: '星期日' }
]

// 时间节次（更完整的时间段）
const timeSlots = [
  { timeSlot: '第一节', startTime: '08:00', endTime: '08:45', duration: 45 },
  { timeSlot: '第二节', startTime: '08:55', endTime: '09:40', duration: 45 },
  { timeSlot: '第三节', startTime: '10:10', endTime: '10:55', duration: 45 },
  { timeSlot: '第四节', startTime: '11:05', endTime: '11:50', duration: 45 },
  { timeSlot: '第五节', startTime: '14:00', endTime: '14:45', duration: 45 },
  { timeSlot: '第六节', startTime: '14:55', endTime: '15:40', duration: 45 },
  { timeSlot: '第七节', startTime: '16:00', endTime: '16:45', duration: 45 },
  { timeSlot: '第八节', startTime: '16:55', endTime: '17:40', duration: 45 },
  { timeSlot: '晚自习', startTime: '19:00', endTime: '20:30', duration: 90 }
]

// 搜索表单
const searchForm = reactive({
  courseName: '',
  classId: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10
})

const total = ref(0)

// 可选班级
const availableClasses = ref([
  { id: 'C001', name: '高一(1)班' },
  { id: 'C002', name: '高一(2)班' },
  { id: 'C003', name: '高一(3)班' }
])

// 科目数据（用于颜色区分）
const subjects = [
  { id: 'MATH', name: '数学', color: '#409EFF' },
  { id: 'CHINESE', name: '语文', color: '#67C23A' },
  { id: 'ENGLISH', name: '英语', color: '#E6A23C' },
  { id: 'PHYSICS', name: '物理', color: '#F56C6C' },
  { id: 'CHEMISTRY', name: '化学', color: '#909399' },
  { id: 'BIOLOGY', name: '生物', color: '#8E44AD' },
  { id: 'HISTORY', name: '历史', color: '#16A085' },
  { id: 'GEOGRAPHY', name: '地理', color: '#27AE60' }
]

// 模拟课程数据（更丰富的实例）
const mockCourses = [
  // 周一课程
  { id: 1, subjectId: 'MATH', name: '数学', className: '高一(1)班', classroom: '教学楼A-301', week: '周一', timeSlot: '第一节', startTime: '08:00', endTime: '08:45', studentCount: 45, courseWeeks: '1-16', status: 'teaching', teacher: '张老师' },
  { id: 2, subjectId: 'CHINESE', name: '数学', className: '高一(1)班', classroom: '教学楼A-301', week: '周一', timeSlot: '第二节', startTime: '08:55', endTime: '09:40', studentCount: 45, courseWeeks: '1-16', status: 'teaching', teacher: '李老师' },
  { id: 3, subjectId: 'ENGLISH', name: '数学', className: '高一(2)班', classroom: '教学楼A-302', week: '周一', timeSlot: '第三节', startTime: '10:10', endTime: '10:55', studentCount: 46, courseWeeks: '1-16', status: 'teaching', teacher: '王老师' },
  { id: 4, subjectId: 'PHYSICS', name: '数学', className: '高一(3)班', classroom: '实验楼B-201', week: '周一', timeSlot: '第四节', startTime: '11:05', endTime: '11:50', studentCount: 44, courseWeeks: '1-16', status: 'teaching', teacher: '赵老师' },
  
  // 周二课程
  { id: 5, subjectId: 'MATH', name: '数学', className: '高一(2)班', classroom: '教学楼A-302', week: '周二', timeSlot: '第一节', startTime: '08:00', endTime: '08:45', studentCount: 46, courseWeeks: '1-16', status: 'teaching', teacher: '张老师' },
  { id: 6, subjectId: 'CHEMISTRY', name: '数学', className: '高一(1)班', classroom: '实验楼B-202', week: '周二', timeSlot: '第五节', startTime: '14:00', endTime: '14:45', studentCount: 45, courseWeeks: '1-16', status: 'teaching', teacher: '孙老师' },
  { id: 7, subjectId: 'BIOLOGY', name: '数学', className: '高一(2)班', classroom: '实验楼B-203', week: '周二', timeSlot: '第六节', startTime: '14:55', endTime: '15:40', studentCount: 46, courseWeeks: '1-16', status: 'teaching', teacher: '周老师' },
  
  // 周三课程
  { id: 8, subjectId: 'MATH', name: '数学', className: '高一(3)班', classroom: '教学楼A-303', week: '周三', timeSlot: '第二节', startTime: '08:55', endTime: '09:40', studentCount: 44, courseWeeks: '1-16', status: 'teaching', teacher: '张老师' },
  { id: 9, subjectId: 'ENGLISH', name: '数学', className: '高一(1)班', classroom: '教学楼A-301', week: '周三', timeSlot: '第三节', startTime: '10:10', endTime: '10:55', studentCount: 45, courseWeeks: '1-16', status: 'teaching', teacher: '王老师' },
  { id: 10, subjectId: 'HISTORY', name: '数学', className: '高一(3)班', classroom: '教学楼A-303', week: '周三', timeSlot: '第七节', startTime: '16:00', endTime: '16:45', studentCount: 44, courseWeeks: '1-16', status: 'teaching', teacher: '吴老师' },
  
  // 周四课程
  { id: 11, subjectId: 'MATH', name: '数学', className: '高一(1)班', classroom: '教学楼A-301', week: '周四', timeSlot: '第四节', startTime: '11:05', endTime: '11:50', studentCount: 45, courseWeeks: '1-16', status: 'teaching', teacher: '张老师' },
  { id: 12, subjectId: 'GEOGRAPHY', name: '数学', className: '高一(2)班', classroom: '教学楼A-302', week: '周四', timeSlot: '第五节', startTime: '14:00', endTime: '14:45', studentCount: 46, courseWeeks: '1-16', status: 'teaching', teacher: '郑老师' },
  { id: 13, subjectId: 'MATH', name: '数学辅导', className: '数学兴趣小组', classroom: '教学楼A-304', week: '周四', timeSlot: '晚自习', startTime: '19:00', endTime: '20:30', studentCount: 15, courseWeeks: '2-16双周', status: 'optional', teacher: '张老师' },
  
  // 周五课程
  { id: 14, subjectId: 'ENGLISH', name: '数学', className: '高一(3)班', classroom: '教学楼A-303', week: '周五', timeSlot: '第一节', startTime: '08:00', endTime: '08:45', studentCount: 44, courseWeeks: '1-16', status: 'teaching', teacher: '王老师' },
  { id: 15, subjectId: 'PHYSICS', name: '数学', className: '高一(1)班', classroom: '实验楼B-201', week: '周五', timeSlot: '第六节', startTime: '14:55', endTime: '15:40', studentCount: 45, courseWeeks: '单周', status: 'teaching', teacher: '赵老师' },
  
  // 教研活动
  { id: 16, subjectId: 'OTHER', name: '教研活动', className: '全体教师', classroom: '会议室101', week: '周三', timeSlot: '第八节', startTime: '16:55', endTime: '17:40', studentCount: 0, courseWeeks: '1,3,5,7,9,11,13,15', status: 'fixed', teacher: '教务处' }
]

// 课程列表
const courseList = ref([])
const weekSchedule = ref([])

// 计算属性：本周日期范围
const currentWeekRange = computed(() => {
  const today = new Date()
  const dayOfWeek = today.getDay() || 7
  const startDate = new Date(today)
  startDate.setDate(today.getDate() - dayOfWeek + 1)
  
  const endDate = new Date(today)
  endDate.setDate(today.getDate() + (7 - dayOfWeek))
  
  const format = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}年${month}月${day}日`
  }
  
  return `第${currentWeek.value}周 (${format(startDate)}-${format(endDate)})`
})

// 初始化周课表
const initWeekSchedule = () => {
  weekSchedule.value = timeSlots.map(slot => ({
    timeSlot: slot.timeSlot,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: slot.duration
  }))
}

// 获取某天某时间的课程
const getCourseByDayAndTime = (day, timeSlot) => {
  const dayText = weekDays.find(d => d.value === day)?.label.replace('星期', '周')
  return mockCourses.find(course => 
    course.week === dayText && course.timeSlot === timeSlot
  )
}

// 获取课程单元格样式
const getCourseCellClass = (course) => {
  if (!course) return ''
  
  const subject = subjects.find(s => s.id === course.subjectId)
  if (subject) {
    const styleMap = {
      'MATH': 'course-math',
      'CHINESE': 'course-chinese',
      'ENGLISH': 'course-english',
      'PHYSICS': 'course-physics',
      'CHEMISTRY': 'course-chemistry',
      'BIOLOGY': 'course-biology',
      'HISTORY': 'course-history',
      'GEOGRAPHY': 'course-geography'
    }
    return styleMap[course.subjectId] || 'course-default'
  }
  
  return 'course-default'
}

// 获取课程状态标签
const getCourseStatusTag = (status) => {
  switch(status) {
    case 'teaching': return 'success'
    case 'fixed': return 'primary'
    case 'optional': return 'info'
    case 'ended': return ''
    case 'suspended': return 'warning'
    default: return 'default'
  }
}

const getCourseStatusText = (status) => {
  switch(status) {
    case 'teaching': return '授课中'
    case 'fixed': return '固定活动'
    case 'optional': return '选修课'
    case 'ended': return '已结课'
    case 'suspended': return '停课中'
    default: return '未知'
  }
}

// 获取科目名称
const getSubjectName = (subjectId) => {
  const subject = subjects.find(s => s.id === subjectId)
  return subject?.name || '其他'
}

// 方法：上一周
const handlePrevWeek = () => {
  if (currentWeek.value > 1) {
    currentWeek.value--
    loadCourses()
  }
}

// 方法：下一周
const handleNextWeek = () => {
  currentWeek.value++
  loadCourses()
}

// 方法：本周
const handleCurrentWeek = () => {
  currentWeek.value = 1
  loadCourses()
}

// 方法：导出课表
const handleExportSchedule = () => {
  try {
    // 准备导出数据
    const exportData = []
    
    // 1. 添加标题
    exportData.push([`${getTeacherName()} 教师课表`])
    exportData.push([`导出时间：${new Date().toLocaleString()}`])
    exportData.push([`${currentWeekRange.value}`])
    exportData.push([]) // 空行
    
    // 2. 添加表头
    const headers = ['时间/节次', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日']
    exportData.push(headers)
    
    // 3. 添加课程数据
    timeSlots.forEach(slot => {
      const row = [slot.timeSlot]
      
      weekDays.forEach(day => {
        const course = getCourseByDayAndTime(day.value, slot.timeSlot)
        if (course) {
          const courseText = `${course.name}\n${course.className}(${course.studentCount}人)\n${course.classroom}\n${course.startTime}-${course.endTime}`
          row.push(courseText)
        } else {
          row.push('')
        }
      })
      
      exportData.push(row)
    })
    
    // 4. 添加统计信息
    exportData.push([]) // 空行
    exportData.push(['课程统计信息'])
    
    const stats = calculateCourseStats()
    exportData.push(['总课程数', stats.totalCourses])
    exportData.push(['总课时数', `${stats.totalHours}课时`])
    exportData.push(['授课班级数', stats.totalClasses])
    exportData.push(['总学生人次', stats.totalStudents])
    exportData.push(['平均每班人数', `${stats.averageStudents}人`])
    
    // 5. 添加备注
    exportData.push([])
    exportData.push(['备注：'])
    exportData.push(['1. 颜色说明：数学-蓝色，语文-绿色，英语-橙色，物理-红色，化学-灰色，生物-紫色，历史-青色，地理-深绿'])
    exportData.push(['2. 状态说明：●授课中 ●固定活动 ○选修课'])
    
    // 调用导出函数
    exportToExcel(exportData, '我的课表')
    
    ElMessage.success('课表导出成功！')
    
  } catch (error) {
    console.error('导出课表失败:', error)
    ElMessage.error('导出课表失败')
  }
}

// 方法：导出课程列表
const handleExportCourseList = () => {
  if (courseList.value.length === 0) {
    ElMessage.warning('没有课程数据可导出')
    return
  }
  
  try {
    // 准备导出数据
    const exportData = []
    
    // 1. 添加标题
    exportData.push(['我的课程列表'])
    exportData.push([`导出时间：${new Date().toLocaleString()}`])
    exportData.push([`教师：${getTeacherName()}`])
    exportData.push([])
    
    // 2. 添加表头
    const headers = ['课程名称', '班级', '教室', '星期', '节次', '上课时间', '学生数', '上课周次', '课程状态', '任课教师', '科目']
    exportData.push(headers)
    
    // 3. 添加课程数据
    courseList.value.forEach(course => {
      exportData.push([
        course.name,
        course.className,
        course.classroom,
        course.week,
        course.timeSlot,
        `${course.startTime}-${course.endTime}`,
        course.studentCount,
        course.courseWeeks,
        getCourseStatusText(course.status),
        course.teacher,
        getSubjectName(course.subjectId)
      ])
    })
    
    // 4. 添加统计信息
    exportData.push([])
    exportData.push(['统计信息'])
    
    const allCourses = mockCourses
    const stats = {
      totalCourses: allCourses.length,
      totalStudents: allCourses.reduce((sum, course) => sum + course.studentCount, 0),
      teachingCourses: allCourses.filter(course => course.status === 'teaching').length,
      totalClasses: [...new Set(allCourses.map(course => course.className))].length,
      totalSubjects: [...new Set(allCourses.map(course => course.subjectId))].length
    }
    
    exportData.push(['课程总数', stats.totalCourses])
    exportData.push(['学生总人次', stats.totalStudents])
    exportData.push(['授课课程数', stats.teachingCourses])
    exportData.push(['授课班级数', stats.totalClasses])
    exportData.push(['涉及科目数', stats.totalSubjects])
    
    // 调用导出函数
    exportToExcel(exportData, '课程列表')
    
    ElMessage.success('课程列表导出成功！')
    
  } catch (error) {
    console.error('导出课程列表失败:', error)
    ElMessage.error('导出课程列表失败')
  }
}

// 简化的导出Excel函数（如果utils/excel有问题，使用这个）
const exportToExcel = (data, fileName) => {
  try {
    // 创建CSV格式数据
    const csvContent = data.map(row => 
      row.map(cell => {
        // 处理单元格内容（转义逗号和引号）
        if (typeof cell === 'string' && (cell.includes(',') || cell.includes('"') || cell.includes('\n'))) {
          return `"${cell.replace(/"/g, '""')}"`
        }
        return cell
      }).join(',')
    ).join('\n')
    
    // 创建Blob对象
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    
    // 创建下载链接
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.href = url
    link.setAttribute('download', `${fileName}_${new Date().getTime()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    console.log(`导出成功：${fileName}`)
    
  } catch (error) {
    console.error('导出失败:', error)
    // 如果导出失败，显示下载提示
    ElMessage.info(`已生成 ${fileName} 文件，请手动复制以下数据进行保存：`)
    console.log('导出的数据：', data)
  }
}

// 计算课程统计信息
const calculateCourseStats = () => {
  const allCourses = mockCourses
  const totalCourses = allCourses.length
  const totalStudents = allCourses.reduce((sum, course) => sum + course.studentCount, 0)
  const totalClasses = [...new Set(allCourses.map(course => course.className))].length
  const totalHours = allCourses.length // 假设每节课1小时
  
  return {
    totalCourses,
    totalStudents,
    totalClasses,
    totalHours,
    averageStudents: Math.round(totalStudents / totalCourses)
  }
}

// 获取教师姓名
const getTeacherName = () => {
  // 这里可以从用户信息获取，暂时写死
  return '张老师'
}

// 其他方法保持不变...
// handleViewAll, handleSearch, handleReset, handleSizeChange, handleCurrentChange,
// handleViewCourseDetail, handleViewCourse, handleTakeAttendance, handleRecordScore,
// loadCourses 等方法保持原样
// 方法：查看全部
const handleViewAll = () => {
  activeTab.value = 'list'
}

// 方法：搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadCourses()
}

// 方法：重置
const handleReset = () => {
  Object.assign(searchForm, {
    courseName: '',
    classId: ''
  })
  pagination.currentPage = 1
  loadCourses()
}

// 方法：分页大小变化
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadCourses()
}

// 方法：当前页变化
const handleCurrentChange = (page) => {
  pagination.currentPage = page
  loadCourses()
}
// 方法：查看课程详情
const handleViewCourseDetail = (course) => {
  ElMessage.info(`查看${course.name}课程详情`)
}

// 方法：查看课程（课表中）
const handleViewCourse = (course) => {
  if (course) {
    handleViewCourseDetail(course)
  }
}

// 方法：考勤
const handleTakeAttendance = (course) => {
  ElMessage.info(`为${course.className}进行考勤`)
  router.push('/subject-teacher/attendance')
}

// 方法：成绩
const handleRecordScore = (course) => {
  ElMessage.info(`录入${course.className}的成绩`)
  router.push('/subject-teacher/grades')
}

// 加载课程数据
const loadCourses = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 600))
    
    let filtered = [...mockCourses]
    
    if (searchForm.courseName) {
      filtered = filtered.filter(item => 
        item.name.includes(searchForm.courseName)
      )
    }
    
    if (searchForm.classId) {
      filtered = filtered.filter(item => 
        item.className.includes(searchForm.classId.replace('C00', '高一(') + '班')
      )
    }
    
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize
    const endIndex = startIndex + pagination.pageSize
    
    courseList.value = filtered.slice(startIndex, endIndex)
    total.value = filtered.length
    
  } catch (error) {
    ElMessage.error('加载课程数据失败')
  } finally {
    loading.value = false
  }
}

// 初始化
onMounted(() => {
  initWeekSchedule()
  loadCourses()
})
</script>

<style scoped>
/* 原有样式保持不变，添加导出按钮样式 */
.export-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.export-button {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 课程单元格样式优化 */
.course-cell {
  padding: 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid #e4e7ed;
  position: relative;
  overflow: hidden;
  min-height: 80px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.course-cell:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.course-cell::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
}

/* 科目颜色样式 */
.course-math { background-color: rgba(64, 158, 255, 0.1); border-color: rgba(64, 158, 255, 0.3); }
.course-math::before { background-color: #409EFF; }

.course-chinese { background-color: rgba(103, 194, 58, 0.1); border-color: rgba(103, 194, 58, 0.3); }
.course-chinese::before { background-color: #67C23A; }

.course-english { background-color: rgba(230, 162, 60, 0.1); border-color: rgba(230, 162, 60, 0.3); }
.course-english::before { background-color: #E6A23C; }

.course-physics { background-color: rgba(245, 108, 108, 0.1); border-color: rgba(245, 108, 108, 0.3); }
.course-physics::before { background-color: #F56C6C; }

.course-chemistry { background-color: rgba(144, 147, 153, 0.1); border-color: rgba(144, 147, 153, 0.3); }
.course-chemistry::before { background-color: #909399; }

.course-biology { background-color: rgba(142, 68, 173, 0.1); border-color: rgba(142, 68, 173, 0.3); }
.course-biology::before { background-color: #8E44AD; }

.course-history { background-color: rgba(22, 160, 133, 0.1); border-color: rgba(22, 160, 133, 0.3); }
.course-history::before { background-color: #16A085; }

.course-geography { background-color: rgba(39, 174, 96, 0.1); border-color: rgba(39, 174, 96, 0.3); }
.course-geography::before { background-color: #27AE60; }

.course-default { background-color: #f5f7fa; border-color: #e4e7ed; }
.course-default::before { background-color: #909399; }

/* 课程信息样式优化 */
.course-name {
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
  font-size: 13px;
}

.course-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 11px;
  color: #606266;
}

.class-name {
  color: #409EFF;
  font-weight: 500;
}

.classroom {
  color: #E6A23C;
}

.course-time {
  margin-top: 4px;
  font-size: 10px;
  color: #909399;
}

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 6px;
}

.stat-label {
  color: #666;
  font-size: 13px;
}

@media (max-width: 768px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .export-actions {
    flex-direction: column;
    gap: 8px;
  }
}
</style>