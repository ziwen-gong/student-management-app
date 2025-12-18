<template>
  <div class="my-attendance-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>我的考勤</h2>
      <div class="header-subtitle">
        <el-tag type="primary">{{ studentInfo.className }}</el-tag>
        <span class="student-info">学号：{{ studentInfo.studentId }}</span>
        <span class="attendance-term">{{ currentMonth }} 考勤统计</span>
      </div>
    </div>

    <!-- 考勤概览 -->
    <div class="attendance-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card shadow="hover" class="overview-card">
            <div class="overview-item">
              <div class="overview-icon present">
                <el-icon><Check /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-value">{{ overview.presentDays }}</div>
                <div class="overview-label">出勤</div>
                <div class="overview-rate">{{ overview.presentRate }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="overview-card">
            <div class="overview-item">
              <div class="overview-icon absent">
                <el-icon><Close /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-value">{{ overview.absentDays }}</div>
                <div class="overview-label">缺勤</div>
                <div class="overview-rate">{{ overview.absentRate }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="overview-card">
            <div class="overview-item">
              <div class="overview-icon late">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-value">{{ overview.lateTimes }}</div>
                <div class="overview-label">迟到</div>
                <div class="overview-rate">{{ overview.lateRate }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="overview-card">
            <div class="overview-item">
              <div class="overview-icon leave">
                <el-icon><Document /></el-icon>
              </div>
              <div class="overview-content">
                <div class="overview-value">{{ overview.leaveDays }}</div>
                <div class="overview-label">请假</div>
                <div class="overview-rate">{{ overview.leaveRate }}</div>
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
            <el-form-item label="时间范围">
              <el-date-picker
                v-model="filterForm.dateRange"
                type="monthrange"
                range-separator="至"
                start-placeholder="开始月份"
                end-placeholder="结束月份"
                format="YYYY年MM月"
                value-format="YYYY-MM"
                style="width: 300px"
              />
            </el-form-item>
            <el-form-item label="考勤类型">
              <el-select 
                v-model="filterForm.attendanceType" 
                placeholder="选择考勤类型"
                style="width: 150px"
                clearable
              >
                <el-option label="全部" value="" />
                <el-option label="出勤" value="PRESENT" />
                <el-option label="缺勤" value="ABSENT" />
                <el-option label="迟到" value="LATE" />
                <el-option label="早退" value="EARLY" />
                <el-option label="请假" value="LEAVE" />
              </el-select>
            </el-form-item>
            <el-form-item label="课程">
              <el-select 
                v-model="filterForm.course" 
                placeholder="选择课程"
                style="width: 150px"
                clearable
              >
                <el-option label="全部课程" value="" />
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
          <el-button type="primary" @click="handleApplyLeave">
            <el-icon><Edit /></el-icon>
            请假申请
          </el-button>
          <el-button @click="handleExport">
            <el-icon><Download /></el-icon>
            导出考勤记录
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 考勤日历视图 -->
    <div class="calendar-section">
      <el-card>
        <template #header>
          <div class="calendar-header">
            <span>考勤日历</span>
            <div class="calendar-actions">
              <el-button-group>
                <el-button @click="handlePrevMonth">
                  <el-icon><ArrowLeft /></el-icon>
                  上月
                </el-button>
                <el-button @click="handleCurrentMonth">
                  本月
                </el-button>
                <el-button @click="handleNextMonth">
                  下月
                  <el-icon><ArrowRight /></el-icon>
                </el-button>
              </el-button-group>
              <div class="calendar-legend">
                <div class="legend-item">
                  <span class="legend-color present"></span>
                  <span>出勤</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color absent"></span>
                  <span>缺勤</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color late"></span>
                  <span>迟到</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color leave"></span>
                  <span>请假</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color today"></span>
                  <span>今天</span>
                </div>
              </div>
            </div>
          </div>
        </template>
        
        <div class="calendar-container">
          <!-- 星期头部 -->
          <div class="calendar-weekdays">
            <div class="weekday" v-for="day in weekDays" :key="day">
              {{ day }}
            </div>
          </div>
          
          <!-- 日历主体 -->
          <div class="calendar-body">
            <div 
              v-for="day in calendarDays" 
              :key="day.date"
              class="calendar-day"
              :class="{
                'other-month': !day.isCurrentMonth,
                'today': day.isToday,
                'weekend': day.isWeekend,
                [day.attendanceType]: day.attendanceType
              }"
              @click="handleDayClick(day)"
            >
              <div class="day-header">
                <span class="day-number">{{ day.day }}</span>
                <span v-if="day.isToday" class="today-label">今天</span>
              </div>
              <div class="day-content">
                <div v-if="day.attendanceRecords && day.attendanceRecords.length > 0" class="attendance-records">
                  <div 
                    v-for="record in day.attendanceRecords" 
                    :key="record.id"
                    class="attendance-record"
                    :title="`${record.courseName} - ${record.attendanceTypeText}`"
                  >
                    <el-icon v-if="record.attendanceType === 'PRESENT'" size="12">
                      <Check />
                    </el-icon>
                    <el-icon v-else-if="record.attendanceType === 'ABSENT'" size="12">
                      <Close />
                    </el-icon>
                    <el-icon v-else-if="record.attendanceType === 'LATE'" size="12">
                      <Clock />
                    </el-icon>
                    <el-icon v-else-if="record.attendanceType === 'EARLY'" size="12">
                      <Timer />
                    </el-icon>
                    <el-icon v-else size="12">
                      <Document />
                    </el-icon>
                  </div>
                </div>
                <div v-else-if="day.isCurrentMonth && !day.isWeekend" class="no-records">
                  -
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 考勤记录表格 -->
    <div class="table-section">
      <el-card>
        <template #header>
          <div class="table-header">
            <span>考勤记录详情</span>
            <div class="table-summary">
              共 {{ filteredAttendance.length }} 条记录，
              <span class="summary-present">出勤 {{ overview.presentDays }} 次</span>，
              <span class="summary-absent">缺勤 {{ overview.absentDays }} 次</span>
            </div>
          </div>
        </template>
        
        <el-table 
          :data="paginatedAttendance"
          stripe
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column prop="date" label="日期" width="120" sortable>
            <template #default="scope">
              <div class="date-cell">
                <div class="date-weekday">{{ scope.row.weekday }}</div>
                <div class="date-value">{{ scope.row.date }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="courseName" label="课程" width="150">
            <template #default="scope">
              <div class="course-cell">
                <div class="course-name">{{ scope.row.courseName }}</div>
                <div class="course-time">{{ scope.row.startTime }}-{{ scope.row.endTime }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="teacher" label="教师" width="120" />
          <el-table-column prop="classroom" label="教室" width="100" />
          <el-table-column prop="attendanceType" label="考勤状态" width="100">
            <template #default="scope">
              <el-tag 
                :type="getAttendanceTagType(scope.row.attendanceType)"
                size="small"
              >
                {{ scope.row.attendanceTypeText }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="checkTime" label="考勤时间" width="120" />
          <el-table-column prop="remark" label="备注" min-width="200">
            <template #default="scope">
              <div class="remark-cell">
                {{ scope.row.remark || '无' }}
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
                v-if="scope.row.attendanceType === 'ABSENT' && !scope.row.leaveRecord"
                type="warning" 
                link 
                size="small"
                @click="handleApplyRetroactive(scope.row)"
              >
                补假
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

    <!-- 考勤趋势图表 -->
    <div class="chart-section">
      <el-card>
        <template #header>
          <div class="chart-header">
            <span>考勤趋势分析</span>
            <div class="chart-actions">
              <el-select 
                v-model="chartRange" 
                placeholder="选择统计周期"
                size="small"
                style="width: 150px"
              >
                <el-option label="最近一个月" value="1M" />
                <el-option label="最近三个月" value="3M" />
                <el-option label="本学期" value="term" />
                <el-option label="自定义" value="custom" />
              </el-select>
            </div>
          </div>
        </template>
        <div class="chart-container">
          <div class="attendance-chart" ref="attendanceChartRef"></div>
        </div>
      </el-card>
    </div>

    <!-- 考勤详情对话框 -->
    <el-dialog
      v-model="detailDialog.visible"
      :title="detailDialog.title"
      width="600px"
    >
      <div v-if="detailDialog.data" class="attendance-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="日期">
            {{ detailDialog.data.date }} ({{ detailDialog.data.weekday }})
          </el-descriptions-item>
          <el-descriptions-item label="考勤状态">
            <el-tag :type="getAttendanceTagType(detailDialog.data.attendanceType)">
              {{ detailDialog.data.attendanceTypeText }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="课程">
            {{ detailDialog.data.courseName }}
          </el-descriptions-item>
          <el-descriptions-item label="上课时间">
            {{ detailDialog.data.startTime }} - {{ detailDialog.data.endTime }}
          </el-descriptions-item>
          <el-descriptions-item label="任课教师">
            {{ detailDialog.data.teacher }}
          </el-descriptions-item>
          <el-descriptions-item label="教室">
            {{ detailDialog.data.classroom }}
          </el-descriptions-item>
          <el-descriptions-item label="考勤时间">
            {{ detailDialog.data.checkTime }}
          </el-descriptions-item>
          <el-descriptions-item label="记录教师">
            {{ detailDialog.data.recordTeacher || '系统自动记录' }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 备注信息 -->
        <div class="remark-section">
          <h4>备注信息</h4>
          <div class="remark-content">
            <p>{{ detailDialog.data.remark || '无备注信息' }}</p>
          </div>
        </div>

        <!-- 请假信息 -->
        <div v-if="detailDialog.data.leaveRecord" class="leave-section">
          <h4>请假信息</h4>
          <div class="leave-content">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="请假类型">
                {{ detailDialog.data.leaveRecord.type }}
              </el-descriptions-item>
              <el-descriptions-item label="请假时长">
                {{ detailDialog.data.leaveRecord.duration }}
              </el-descriptions-item>
              <el-descriptions-item label="请假原因">
                {{ detailDialog.data.leaveRecord.reason }}
              </el-descriptions-item>
              <el-descriptions-item label="审批状态">
                <el-tag :type="detailDialog.data.leaveRecord.status === 'APPROVED' ? 'success' : 
                              detailDialog.data.leaveRecord.status === 'REJECTED' ? 'danger' : 'warning'">
                  {{ detailDialog.data.leaveRecord.statusText }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="审批教师">
                {{ detailDialog.data.leaveRecord.approver }}
              </el-descriptions-item>
              <el-descriptions-item label="审批意见">
                {{ detailDialog.data.leaveRecord.approvalRemark || '无' }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialog.visible = false">关闭</el-button>
          <el-button 
            type="primary" 
            @click="handleApplyRetroactive(detailDialog.data)"
            v-if="detailDialog.data && detailDialog.data.attendanceType === 'ABSENT' && !detailDialog.data.leaveRecord"
          >
            申请补假
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 请假申请对话框 -->
    <el-dialog
      v-model="leaveDialog.visible"
      :title="leaveDialog.title"
      width="500px"
    >
      <el-form 
        ref="leaveFormRef" 
        :model="leaveForm" 
        :rules="leaveRules"
        label-width="100px"
      >
        <el-form-item label="请假类型" prop="type">
          <el-select 
            v-model="leaveForm.type" 
            placeholder="选择请假类型"
            style="width: 100%"
          >
            <el-option label="事假" value="PERSONAL" />
            <el-option label="病假" value="SICK" />
            <el-option label="其他" value="OTHER" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="请假时间" prop="dateRange">
          <el-date-picker
            v-model="leaveForm.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="请假课程" prop="courses">
          <el-select 
            v-model="leaveForm.courses" 
            multiple
            placeholder="选择请假课程（不选则所有课程）"
            style="width: 100%"
          >
            <el-option 
              v-for="course in courseOptions" 
              :key="course.value"
              :label="course.label"
              :value="course.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="请假原因" prop="reason">
          <el-input
            v-model="leaveForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请详细说明请假原因"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="证明材料" prop="attachments">
          <el-upload
            v-model:file-list="leaveForm.attachments"
            action="#"
            multiple
            :limit="3"
            :on-exceed="handleExceed"
            :before-upload="beforeUpload"
            list-type="text"
          >
            <el-button type="primary">点击上传</el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持图片、PDF文件，单个文件不超过5MB，最多上传3个
              </div>
            </template>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="紧急联系人" prop="emergencyContact">
          <el-input 
            v-model="leaveForm.emergencyContact"
            placeholder="请输入紧急联系人姓名"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="联系电话" prop="emergencyPhone">
          <el-input 
            v-model="leaveForm.emergencyPhone"
            placeholder="请输入紧急联系电话"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="leaveDialog.visible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitLeave">
            提交申请
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'
import {
  Search,
  Refresh,
  Download,
  Edit,
  Check,
  Close,
  Clock,
  Timer,
  Document,
  ArrowLeft,
  ArrowRight
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const currentMonth = ref('2024年10月')

// 学生信息
const studentInfo = reactive({
  name: '张三',
  studentId: '20240001',
  className: '高一(1)班'
})

// 考勤概览
const overview = reactive({
  presentDays: 18,
  presentRate: '90%',
  absentDays: 0,
  absentRate: '0%',
  lateTimes: 1,
  lateRate: '5%',
  leaveDays: 1,
  leaveRate: '5%',
  totalDays: 20
})

// 筛选表单
const filterForm = reactive({
  dateRange: ['2024-10-01', '2024-10-31'],
  attendanceType: '',
  course: ''
})

// 科目选项
const courseOptions = [
  { label: '语文', value: 'CHINESE' },
  { label: '数学', value: 'MATH' },
  { label: '英语', value: 'ENGLISH' },
  { label: '物理', value: 'PHYSICS' },
  { label: '化学', value: 'CHEMISTRY' },
  { label: '生物', value: 'BIOLOGY' }
]

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 星期数据
const weekDays = ['一', '二', '三', '四', '五', '六', '日']

// 日历数据
const calendarDays = ref([])
const currentCalendarDate = reactive({
  year: 2024,
  month: 10 // 10月
})

// 考勤数据
const attendanceData = ref([
  {
    id: 1,
    date: '2024-10-08',
    weekday: '周二',
    courseName: '数学',
    courseCode: 'MATH101',
    teacher: '张老师',
    classroom: '教学楼A-301',
    startTime: '08:00',
    endTime: '09:40',
    attendanceType: 'PRESENT',
    attendanceTypeText: '出勤',
    checkTime: '08:02',
    remark: '准时到课',
    recordTeacher: '张老师'
  },
  {
    id: 2,
    date: '2024-10-08',
    weekday: '周二',
    courseName: '语文',
    courseCode: 'CHINESE101',
    teacher: '李老师',
    classroom: '教学楼A-302',
    startTime: '10:10',
    endTime: '11:50',
    attendanceType: 'PRESENT',
    attendanceTypeText: '出勤',
    checkTime: '10:12',
    remark: '课堂表现积极',
    recordTeacher: '李老师'
  },
  {
    id: 3,
    date: '2024-10-09',
    weekday: '周三',
    courseName: '英语',
    courseCode: 'ENGLISH101',
    teacher: '王老师',
    classroom: '外语楼C-101',
    startTime: '08:00',
    endTime: '09:40',
    attendanceType: 'LATE',
    attendanceTypeText: '迟到',
    checkTime: '08:15',
    remark: '迟到15分钟',
    recordTeacher: '王老师'
  },
  {
    id: 4,
    date: '2024-10-09',
    weekday: '周三',
    courseName: '物理',
    courseCode: 'PHYSICS101',
    teacher: '赵老师',
    classroom: '实验楼B-201',
    startTime: '10:10',
    endTime: '11:50',
    attendanceType: 'PRESENT',
    attendanceTypeText: '出勤',
    checkTime: '10:10',
    remark: '',
    recordTeacher: '赵老师'
  },
  {
    id: 5,
    date: '2024-10-10',
    weekday: '周四',
    courseName: '化学',
    courseCode: 'CHEMISTRY101',
    teacher: '刘老师',
    classroom: '实验楼B-202',
    startTime: '14:00',
    endTime: '15:40',
    attendanceType: 'LEAVE',
    attendanceTypeText: '请假',
    checkTime: '-',
    remark: '病假',
    leaveRecord: {
      id: 1,
      type: '病假',
      reason: '感冒发烧',
      duration: '2课时',
      status: 'APPROVED',
      statusText: '已批准',
      approver: '班主任张老师',
      approvalRemark: '注意休息，早日康复'
    }
  },
  {
    id: 6,
    date: '2024-10-11',
    weekday: '周五',
    courseName: '生物',
    courseCode: 'BIOLOGY101',
    teacher: '孙老师',
    classroom: '实验楼B-203',
    startTime: '08:00',
    endTime: '09:40',
    attendanceType: 'PRESENT',
    attendanceTypeText: '出勤',
    checkTime: '07:58',
    remark: '',
    recordTeacher: '孙老师'
  },
  {
    id: 7,
    date: '2024-10-11',
    weekday: '周五',
    courseName: '体育',
    courseCode: 'PE101',
    teacher: '周老师',
    classroom: '体育馆',
    startTime: '10:10',
    endTime: '11:50',
    attendanceType: 'PRESENT',
    attendanceTypeText: '出勤',
    checkTime: '10:08',
    remark: '参加篮球活动',
    recordTeacher: '周老师'
  },
  {
    id: 8,
    date: '2024-10-14',
    weekday: '周一',
    courseName: '数学',
    courseCode: 'MATH101',
    teacher: '张老师',
    classroom: '教学楼A-301',
    startTime: '08:00',
    endTime: '09:40',
    attendanceType: 'EARLY',
    attendanceTypeText: '早退',
    checkTime: '09:20',
    remark: '提前离开',
    recordTeacher: '张老师'
  }
])

// 图表相关
const attendanceChartRef = ref(null)
const chartRange = ref('1M')

// 对话框
const detailDialog = reactive({
  visible: false,
  title: '',
  data: null
})

const leaveDialog = reactive({
  visible: false,
  title: '请假申请',
  isRetroactive: false
})

// 请假表单
const leaveForm = reactive({
  type: 'PERSONAL',
  dateRange: [],
  courses: [],
  reason: '',
  attachments: [],
  emergencyContact: '',
  emergencyPhone: ''
})

const leaveFormRef = ref(null)

// 表单验证规则
const leaveRules = {
  type: [
    { required: true, message: '请选择请假类型', trigger: 'change' }
  ],
  dateRange: [
    { required: true, message: '请选择请假时间', trigger: 'change' }
  ],
  reason: [
    { required: true, message: '请输入请假原因', trigger: 'blur' },
    { min: 10, message: '请假原因至少10个字符', trigger: 'blur' }
  ],
  emergencyContact: [
    { required: true, message: '请输入紧急联系人', trigger: 'blur' }
  ],
  emergencyPhone: [
    { required: true, message: '请输入紧急联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
}

// 计算属性：过滤后的考勤数据
const filteredAttendance = computed(() => {
  let filtered = [...attendanceData.value]
  
  // 按时间范围筛选
  if (filterForm.dateRange && filterForm.dateRange.length === 2) {
    const [startDate, endDate] = filterForm.dateRange
    filtered = filtered.filter(record => {
      const recordDate = record.date
      return recordDate >= startDate && recordDate <= endDate
    })
  }
  
  // 按考勤类型筛选
  if (filterForm.attendanceType) {
    filtered = filtered.filter(record => record.attendanceType === filterForm.attendanceType)
  }
  
  // 按课程筛选
  if (filterForm.course) {
    filtered = filtered.filter(record => record.courseCode.startsWith(filterForm.course))
  }
  
  return filtered
})

// 计算属性：分页后的数据
const paginatedAttendance = computed(() => {
  const startIndex = (pagination.currentPage - 1) * pagination.pageSize
  const endIndex = startIndex + pagination.pageSize
  return filteredAttendance.value.slice(startIndex, endIndex)
})

// 使用 watch 来更新分页总数
watch(filteredAttendance, (newFilteredAttendance) => {
  pagination.total = newFilteredAttendance.length
  const totalPages = Math.ceil(pagination.total / pagination.pageSize)
  if (pagination.currentPage > totalPages && totalPages > 0) {
    pagination.currentPage = 1
  }
}, { immediate: true })

// 方法：获取考勤标签类型
const getAttendanceTagType = (type) => {
  const typeMap = {
    'PRESENT': 'success',
    'ABSENT': 'danger',
    'LATE': 'warning',
    'EARLY': 'warning',
    'LEAVE': 'info'
  }
  return typeMap[type] || 'default'
}

// 方法：生成日历数据
const generateCalendar = () => {
  const { year, month } = currentCalendarDate
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const daysInMonth = lastDay.getDate()
  
  // 获取第一天是星期几（0=周日, 1=周一, ...）
  let firstDayOfWeek = firstDay.getDay()
  firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1 // 调整为周一为0
  
  const days = []
  const today = new Date()
  const currentYear = today.getFullYear()
  const currentMonth = today.getMonth() + 1
  const currentDay = today.getDate()
  
  // 添加上个月的最后几天
  const prevMonthLastDay = new Date(year, month - 1, 0).getDate()
  for (let i = 0; i < firstDayOfWeek; i++) {
    const day = prevMonthLastDay - firstDayOfWeek + i + 1
    const date = new Date(year, month - 2, day)
    days.push({
      date: formatDate(date),
      day: day,
      isCurrentMonth: false,
      isToday: false,
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
      attendanceRecords: []
    })
  }
  
  // 添加当前月的所有天
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month - 1, i)
    const dateStr = formatDate(date)
    const isToday = year === currentYear && month === currentMonth && i === currentDay
    const isWeekend = date.getDay() === 0 || date.getDay() === 6
    
    // 获取当天的考勤记录
    const dayRecords = attendanceData.value.filter(record => record.date === dateStr)
    
    // 确定当天的主要考勤状态
    let attendanceType = ''
    if (dayRecords.length > 0) {
      const record = dayRecords[0]
      attendanceType = record.attendanceType
    }
    
    days.push({
      date: dateStr,
      day: i,
      isCurrentMonth: true,
      isToday: isToday,
      isWeekend: isWeekend,
      attendanceType: attendanceType,
      attendanceRecords: dayRecords
    })
  }
  
  // 添加下个月的前几天
  const totalCells = 42 // 6行×7列
  const nextMonthDays = totalCells - days.length
  for (let i = 1; i <= nextMonthDays; i++) {
    const date = new Date(year, month, i)
    days.push({
      date: formatDate(date),
      day: i,
      isCurrentMonth: false,
      isToday: false,
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
      attendanceRecords: []
    })
  }
  
  calendarDays.value = days
}

// 方法：格式化日期
const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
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
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endDate = `${year}-${String(month).padStart(2, '0')}-${new Date(year, month, 0).getDate()}`
  
  filterForm.dateRange = [startDate, endDate]
  filterForm.attendanceType = ''
  filterForm.course = ''
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('开始导出考勤记录...')
}

const handleApplyLeave = () => {
  leaveDialog.title = '请假申请'
  leaveDialog.isRetroactive = false
  leaveDialog.visible = true
}

const handleApplyRetroactive = (record) => {
  leaveDialog.title = '补假申请'
  leaveDialog.isRetroactive = true
  
  // 预填表单
  Object.assign(leaveForm, {
    type: 'PERSONAL',
    dateRange: [record.date + ' 08:00', record.date + ' 17:00'],
    courses: [record.courseCode],
    reason: `补假：${record.date} ${record.courseName}`,
    attachments: [],
    emergencyContact: '',
    emergencyPhone: ''
  })
  
  leaveDialog.visible = true
}

const handleSubmitLeave = () => {
  if (!leaveFormRef.value) return
  
  leaveFormRef.value.validate((valid) => {
    if (valid) {
      ElMessageBox.confirm(
        '确认提交请假申请吗？',
        '提交确认',
        {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'info'
        }
      ).then(() => {
        // 模拟提交
        setTimeout(() => {
          ElMessage.success('请假申请提交成功，请等待审批')
          leaveDialog.visible = false
          
          // 重置表单
          Object.assign(leaveForm, {
            type: 'PERSONAL',
            dateRange: [],
            courses: [],
            reason: '',
            attachments: [],
            emergencyContact: '',
            emergencyPhone: ''
          })
        }, 1000)
      })
    } else {
      ElMessage.warning('请完善表单信息')
    }
  })
}

const handleExceed = (files, fileList) => {
  ElMessage.warning(`最多只能上传3个文件，当前选择了 ${files.length} 个文件，共 ${files.length + fileList.length} 个文件`)
}

const beforeUpload = (file) => {
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isLt5M) {
    ElMessage.error('文件大小不能超过5MB')
    return false
  }
  return true
}

const handlePrevMonth = () => {
  if (currentCalendarDate.month === 1) {
    currentCalendarDate.year -= 1
    currentCalendarDate.month = 12
  } else {
    currentCalendarDate.month -= 1
  }
  updateCurrentMonth()
  generateCalendar()
}

const handleCurrentMonth = () => {
  const now = new Date()
  currentCalendarDate.year = now.getFullYear()
  currentCalendarDate.month = now.getMonth() + 1
  updateCurrentMonth()
  generateCalendar()
}

const handleNextMonth = () => {
  if (currentCalendarDate.month === 12) {
    currentCalendarDate.year += 1
    currentCalendarDate.month = 1
  } else {
    currentCalendarDate.month += 1
  }
  updateCurrentMonth()
  generateCalendar()
}

const updateCurrentMonth = () => {
  currentMonth.value = `${currentCalendarDate.year}年${currentCalendarDate.month}月`
}

const handleDayClick = (day) => {
  if (!day.isCurrentMonth || day.attendanceRecords.length === 0) return
  
  detailDialog.title = `${day.date} 考勤详情`
  detailDialog.data = {
    date: day.date,
    weekday: getWeekdayText(new Date(day.date).getDay()),
    records: day.attendanceRecords
  }
  detailDialog.visible = true
}

const getWeekdayText = (dayIndex) => {
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  return `周${weekdays[dayIndex]}`
}

const handleViewDetail = (record) => {
  detailDialog.title = `${record.date} ${record.courseName} 考勤详情`
  detailDialog.data = { ...record }
  detailDialog.visible = true
}

const handlePageSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
}

const handlePageChange = (page) => {
  pagination.currentPage = page
}

// 初始化ECharts图表
const initChart = () => {
  nextTick(() => {
    if (attendanceChartRef.value) {
      const chart = echarts.init(attendanceChartRef.value)
      const option = {
        title: {
          text: '考勤趋势统计',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['出勤', '缺勤', '迟到', '请假'],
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
          data: ['第1周', '第2周', '第3周', '第4周', '第5周']
        },
        yAxis: {
          type: 'value',
          name: '次数'
        },
        series: [
          {
            name: '出勤',
            type: 'line',
            data: [8, 9, 8, 9, 8],
            smooth: true,
            lineStyle: {
              color: '#67C23A',
              width: 3
            },
            itemStyle: {
              color: '#67C23A'
            }
          },
          {
            name: '缺勤',
            type: 'line',
            data: [0, 1, 0, 0, 0],
            smooth: true,
            lineStyle: {
              color: '#F56C6C',
              width: 3
            },
            itemStyle: {
              color: '#F56C6C'
            }
          },
          {
            name: '迟到',
            type: 'line',
            data: [1, 0, 2, 0, 1],
            smooth: true,
            lineStyle: {
              color: '#E6A23C',
              width: 3
            },
            itemStyle: {
              color: '#E6A23C'
            }
          },
          {
            name: '请假',
            type: 'line',
            data: [0, 1, 0, 0, 0],
            smooth: true,
            lineStyle: {
              color: '#409EFF',
              width: 3
            },
            itemStyle: {
              color: '#409EFF'
            }
          }
        ]
      }
      chart.setOption(option)
      
      window.addEventListener('resize', () => {
        chart.resize()
      })
    }
  })
}

// 初始化
onMounted(() => {
  handleSearch()
  generateCalendar()
  initChart()
  
  // 计算概览数据
  const stats = {
    present: 0,
    absent: 0,
    late: 0,
    leave: 0,
    total: 0
  }
  
  attendanceData.value.forEach(record => {
    stats.total++
    switch (record.attendanceType) {
      case 'PRESENT': stats.present++; break
      case 'ABSENT': stats.absent++; break
      case 'LATE': stats.late++; break
      case 'LEAVE': stats.leave++; break
    }
  })
  
  overview.presentDays = stats.present
  overview.absentDays = stats.absent
  overview.lateTimes = stats.late
  overview.leaveDays = stats.leave
  overview.totalDays = stats.total
  
  overview.presentRate = `${Math.round((stats.present / stats.total) * 100)}%`
  overview.absentRate = `${Math.round((stats.absent / stats.total) * 100)}%`
  overview.lateRate = `${Math.round((stats.late / stats.total) * 100)}%`
  overview.leaveRate = `${Math.round((stats.leave / stats.total) * 100)}%`
})
</script>

<style scoped>
.my-attendance-page {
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
.attendance-term {
  font-size: 14px;
}

.attendance-term {
  color: #409EFF;
  font-weight: 500;
}

/* 考勤概览 */
.attendance-overview {
  margin-bottom: 20px;
}

.overview-card {
  border-radius: 8px;
}

.overview-item {
  display: flex;
  align-items: center;
}

.overview-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 28px;
}

.overview-icon.present {
  background-color: #f0f9eb;
  color: #67C23A;
}

.overview-icon.absent {
  background-color: #fef0f0;
  color: #F56C6C;
}

.overview-icon.late {
  background-color: #fdf6ec;
  color: #E6A23C;
}

.overview-icon.leave {
  background-color: #ecf5ff;
  color: #409EFF;
}

.overview-content {
  flex: 1;
}

.overview-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 4px;
}

.overview-label {
  color: #606266;
  font-size: 14px;
  margin-bottom: 4px;
}

.overview-rate {
  font-size: 12px;
  color: #909399;
}

/* 筛选区域 */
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

/* 日历区域 */
.calendar-section {
  margin-bottom: 20px;
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.calendar-actions {
  display: flex;
  gap: 20px;
  align-items: center;
}

.calendar-legend {
  display: flex;
  gap: 16px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #606266;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-color.present {
  background-color: #67C23A;
}

.legend-color.absent {
  background-color: #F56C6C;
}

.legend-color.late {
  background-color: #E6A23C;
}

.legend-color.leave {
  background-color: #409EFF;
}

.legend-color.today {
  background-color: #ff6b6b;
  border-radius: 50%;
}

.calendar-container {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.weekday {
  padding: 12px;
  text-align: center;
  font-weight: 500;
  color: #303133;
}

.calendar-body {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}

.calendar-day {
  min-height: 100px;
  border-right: 1px solid #f5f7fa;
  border-bottom: 1px solid #f5f7fa;
  padding: 8px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
}

.calendar-day:nth-child(7n) {
  border-right: none;
}

.calendar-day.other-month {
  background-color: #fafafa;
  color: #c0c4cc;
}

.calendar-day.today {
  background-color: #f0f9ff;
  border: 2px solid #409EFF;
}

.calendar-day.weekend {
  background-color: #f9f9f9;
}

.calendar-day.PRESENT {
  background-color: rgba(103, 194, 58, 0.1);
}

.calendar-day.ABSENT {
  background-color: rgba(245, 108, 108, 0.1);
}

.calendar-day.LATE,
.calendar-day.EARLY {
  background-color: rgba(230, 162, 60, 0.1);
}

.calendar-day.LEAVE {
  background-color: rgba(64, 158, 255, 0.1);
}

.calendar-day:hover {
  background-color: #ecf5ff;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.day-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.day-number {
  font-weight: 500;
  font-size: 16px;
}

.today-label {
  font-size: 10px;
  color: #409EFF;
  background-color: #ecf5ff;
  padding: 2px 6px;
  border-radius: 4px;
}

.day-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.attendance-records {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.attendance-record {
  padding: 4px;
  border-radius: 4px;
  background-color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.no-records {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
  font-size: 12px;
}

/* 表格区域 */
.table-section {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-summary {
  font-size: 14px;
  color: #606266;
}

.summary-present {
  color: #67C23A;
  font-weight: 500;
}

.summary-absent {
  color: #F56C6C;
  font-weight: 500;
}

.date-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.date-weekday {
  color: #409EFF;
  font-size: 12px;
}

.date-value {
  font-weight: 500;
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

.course-time {
  font-size: 12px;
  color: #909399;
}

.remark-cell {
  max-width: 200px;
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

/* 图表区域 */
.chart-section {
  margin-bottom: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 300px;
}

.attendance-chart {
  width: 100%;
  height: 100%;
}

/* 考勤详情对话框 */
.attendance-detail {
  padding: 10px 0;
}

.remark-section,
.leave-section {
  margin-top: 20px;
}

.remark-section h4,
.leave-section h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.remark-content {
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  color: #606266;
  line-height: 1.6;
}

.leave-content {
  padding: 12px 0;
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
  
  .calendar-actions {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}

@media (max-width: 768px) {
  .attendance-overview .el-col {
    margin-bottom: 16px;
  }
  
  .calendar-day {
    min-height: 80px;
    padding: 4px;
  }
  
  .day-number {
    font-size: 14px;
  }
  
  .attendance-record {
    padding: 2px;
  }
  
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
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
  
  .calendar-legend {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .legend-item {
    min-width: calc(50% - 8px);
  }
}
</style>