<template>
  <div class="attendance-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="attendance-info">
            <span class="title">考勤管理</span>
            <div class="date-info" v-if="classInfo.className">
              <el-tag type="primary">{{ todayDate }}</el-tag>
              <span class="class-name">{{ classInfo.className }}</span>
              <span class="attendance-summary">
                今日出勤: {{ todayStats.present || 0 }}人 / 请假: {{ todayStats.leave || 0 }}人
              </span>
              <span class="attendance-rate" :class="getRateClass(todayStats.rate)">
                出勤率: {{ todayStats.rate || '0%' }}
              </span>
            </div>
          </div>
          <div class="header-actions">
            <el-button @click="handleExport">
              <el-icon><Download /></el-icon>
              导出报表
            </el-button>
            <el-button type="primary" @click="handleQuickAttendance">
              <el-icon><Check /></el-icon>
              快速考勤
            </el-button>
          </div>
        </div>
      </template>

      <!-- 选项卡 -->
      <el-tabs v-model="activeTab" class="attendance-tabs">
        <el-tab-pane label="今日考勤" name="today">
          <div class="today-attendance-section">
            <!-- 快速操作 -->
            <div class="quick-actions">
              <el-button-group>
                <el-button 
                  v-for="action in quickActions" 
                  :key="action.type"
                  :type="action.type === 'all' ? 'primary' : 'default'"
                  @click="handleQuickAction(action)"
                >
                  {{ action.label }}
                </el-button>
              </el-button-group>
              <el-button type="success" plain @click="handleSaveAttendance">
                <el-icon><Finished /></el-icon>
                保存考勤
              </el-button>
            </div>

            <!-- 今日考勤表格 -->
            <el-table
              v-loading="loading"
              :data="todayAttendanceData"
              style="width: 100%"
              @selection-change="handleSelectionChange"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="studentId" label="学号" width="100" />
              <el-table-column prop="name" label="姓名" width="90" />
              <el-table-column prop="gender" label="性别" width="70">
                <template #default="scope">
                  {{ scope.row.gender === 'M' ? '男' : '女' }}
                </template>
              </el-table-column>
              
              <!-- 上午考勤 -->
              <el-table-column label="上午" width="150" align="center">
                <template #default="scope">
                  <el-select 
                    v-model="scope.row.morningStatus" 
                    size="small"
                    placeholder="状态"
                    style="width: 100px"
                    @change="handleStatusChange(scope.row, 'morning')"
                  >
                    <el-option label="正常" value="present" />
                    <el-option label="迟到" value="late" />
                    <el-option label="请假" value="leave" />
                    <el-option label="缺勤" value="absent" />
                  </el-select>
                  <div v-if="scope.row.morningStatus === 'late'" class="time-input">
                    <el-time-picker
                      v-model="scope.row.morningCheckIn"
                      placeholder="到校时间"
                      format="HH:mm"
                      size="small"
                      style="width: 100px; margin-top: 4px"
                    />
                  </div>
                </template>
              </el-table-column>
              
              <!-- 下午考勤 -->
              <el-table-column label="下午" width="150" align="center">
                <template #default="scope">
                  <el-select 
                    v-model="scope.row.afternoonStatus" 
                    size="small"
                    placeholder="状态"
                    style="width: 100px"
                    @change="handleStatusChange(scope.row, 'afternoon')"
                  >
                    <el-option label="正常" value="present" />
                    <el-option label="早退" value="early" />
                    <el-option label="请假" value="leave" />
                    <el-option label="缺勤" value="absent" />
                  </el-select>
                  <div v-if="scope.row.afternoonStatus === 'early'" class="time-input">
                    <el-time-picker
                      v-model="scope.row.afternoonCheckOut"
                      placeholder="离校时间"
                      format="HH:mm"
                      size="small"
                      style="width: 100px; margin-top: 4px"
                    />
                  </div>
                </template>
              </el-table-column>
              
              <!-- 全天状态 -->
              <el-table-column prop="status" label="全天状态" width="100" align="center">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.finalStatus)" size="small">
                    {{ getStatusText(scope.row.finalStatus) }}
                  </el-tag>
                </template>
              </el-table-column>
              
              <!-- 备注 -->
              <el-table-column label="备注" width="120">
                <template #default="scope">
                  <el-input
                    v-model="scope.row.remark"
                    size="small"
                    placeholder="备注"
                    @input="handleRemarkChange(scope.row)"
                  />
                </template>
              </el-table-column>
              
              <el-table-column label="操作" width="100" fixed="right">
                <template #default="scope">
                  <el-button
                    v-if="scope.row.morningStatus === 'leave' || scope.row.afternoonStatus === 'leave'"
                    type="primary"
                    link
                    size="small"
                    @click="handleViewLeave(scope.row)"
                  >
                    请假详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="请假审批" name="leave">
          <div class="leave-management-section">
            <!-- 请假审批搜索 -->
            <el-form :model="leaveSearchForm" inline>
              <el-form-item label="学生姓名">
                <el-input
                  v-model="leaveSearchForm.studentName"
                  placeholder="请输入学生姓名"
                  clearable
                  style="width: 150px"
                />
              </el-form-item>
              <el-form-item label="请假类型">
                <el-select
                  v-model="leaveSearchForm.type"
                  placeholder="请选择类型"
                  clearable
                  style="width: 120px"
                >
                  <el-option label="病假" value="sick" />
                  <el-option label="事假" value="personal" />
                  <el-option label="其他" value="other" />
                </el-select>
              </el-form-item>
              <el-form-item label="审批状态">
                <el-select
                  v-model="leaveSearchForm.status"
                  placeholder="请选择状态"
                  clearable
                  style="width: 120px"
                >
                  <el-option label="待审批" value="pending" />
                  <el-option label="已批准" value="approved" />
                  <el-option label="已拒绝" value="rejected" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleLeaveSearch">
                  <el-icon><Search /></el-icon>
                  搜索
                </el-button>
                <el-button @click="handleLeaveReset">
                  <el-icon><Refresh /></el-icon>
                  重置
                </el-button>
              </el-form-item>
            </el-form>

            <!-- 请假列表 -->
            <el-table
              v-loading="leaveLoading"
              :data="leaveList"
              style="width: 100%"
            >
              <el-table-column prop="studentName" label="学生" width="100" />
              <el-table-column prop="type" label="请假类型" width="90">
                <template #default="scope">
                  <el-tag :type="getLeaveTypeTag(scope.row.type)">
                    {{ getLeaveTypeText(scope.row.type) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="请假时间" width="180">
                <template #default="scope">
                  <div>{{ scope.row.startDate }}</div>
                  <div style="color: #999; font-size: 12px">{{ scope.row.days }}天</div>
                </template>
              </el-table-column>
              <el-table-column prop="reason" label="请假原因" />
              <el-table-column prop="status" label="状态" width="90">
                <template #default="scope">
                  <el-tag :type="getStatusTag(scope.row.status)">
                    {{ getStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180" fixed="right">
                <template #default="scope">
                  <el-button
                    v-if="scope.row.status === 'pending'"
                    type="success"
                    size="small"
                    @click="handleApproveLeave(scope.row)"
                  >
                    批准
                  </el-button>
                  <el-button
                    v-if="scope.row.status === 'pending'"
                    type="danger"
                    size="small"
                    @click="handleRejectLeave(scope.row)"
                  >
                    拒绝
                  </el-button>
                  <el-button
                    v-else
                    type="primary"
                    size="small"
                    @click="handleViewLeaveDetail(scope.row)"
                  >
                    查看
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="考勤统计" name="stats">
          <div class="stats-section">
            <!-- 统计条件 -->
            <div class="stats-filter">
              <el-date-picker
                v-model="statsDateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 300px"
              />
              <el-button type="primary" @click="handleLoadStats">
                查询统计
              </el-button>
            </div>

            <!-- 统计卡片 -->
            <div class="stats-cards">
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">出勤率</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ attendanceStats.rate || '0%' }}</div>
                  <div class="stats-trend">
                    <span :class="getTrendClass(attendanceStats.trend)">
                      <el-icon v-if="attendanceStats.trend > 0"><Top /></el-icon>
                      <el-icon v-if="attendanceStats.trend < 0"><Bottom /></el-icon>
                      {{ Math.abs(attendanceStats.trend) || 0 }}%
                    </span>
                    较上月
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">请假人次</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ attendanceStats.leaveCount || 0 }}</div>
                  <div class="stats-label">本月累计</div>
                </div>
              </el-card>
              
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">迟到次数</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ attendanceStats.lateCount || 0 }}</div>
                  <div class="stats-label">本月累计</div>
                </div>
              </el-card>
              
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">缺勤人数</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ attendanceStats.absentCount || 0 }}</div>
                  <div class="stats-label">当前未到</div>
                </div>
              </el-card>
            </div>

            <!-- 考勤趋势图 -->
            <div class="chart-container">
              <el-card>
                <template #header>
                  <span>考勤趋势图</span>
                </template>
                <div class="chart-placeholder" v-if="!showChart">
                  <el-empty description="选择日期范围查看考勤趋势" />
                </div>
                <div class="chart-real" v-else>
                  <!-- 这里可以接入ECharts图表 -->
                  <div style="height: 300px; display: flex; align-items: center; justify-content: center; color: #999;">
                    考勤趋势图表区域（可接入ECharts）
                  </div>
                </div>
              </el-card>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 快速考勤对话框 -->
    <QuickAttendanceDialog
      v-model="quickDialog.visible"
      :class-info="classInfo"
      @confirm="handleQuickAttendanceConfirm"
    />
    
    <!-- 请假详情对话框 -->
    <LeaveDetailDialog
      v-model="leaveDialog.visible"
      :leave-data="leaveDialog.data"
      @approve="handleDialogApprove"
      @reject="handleDialogReject"
    />
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { attendanceApi } from '@/api/attendance'
import { teacherApi } from '@/api/teacher'
import QuickAttendanceDialog from './components/QuickAttendanceDialog.vue'
import LeaveDetailDialog from './components/LeaveDetailDialog.vue'

// 导入图标组件
import { Search, Refresh, Download, Check, Finished, Top, Bottom } from '@element-plus/icons-vue'

export default {
  name: 'AttendanceManagement',
  components: {
    QuickAttendanceDialog,
    LeaveDetailDialog,
    Search,
    Refresh,
    Download,
    Check,
    Finished,
    Top,
    Bottom
  },
  setup() {
    // 模拟数据
    const mockClassInfo = {
      id: 'C001',
      className: '高一(1)班',
      studentCount: 45
    }

    const mockTodayAttendance = [
      {
        id: '1',
        studentId: '20240001',
        name: '张三',
        gender: 'M',
        morningStatus: 'present',
        afternoonStatus: 'present',
        morningCheckIn: null,
        afternoonCheckOut: null,
        remark: '',
        finalStatus: 'present'
      },
      {
        id: '2',
        studentId: '20240002',
        name: '李四',
        gender: 'F',
        morningStatus: 'late',
        afternoonStatus: 'present',
        morningCheckIn: '08:45',
        afternoonCheckOut: null,
        remark: '下雨堵车',
        finalStatus: 'late'
      },
      {
        id: '3',
        studentId: '20240003',
        name: '王五',
        gender: 'M',
        morningStatus: 'leave',
        afternoonStatus: 'leave',
        morningCheckIn: null,
        afternoonCheckOut: null,
        remark: '病假',
        finalStatus: 'leave'
      }
    ]

    const mockLeaveList = [
      {
        id: 'L001',
        studentId: '20240003',
        studentName: '王五',
        type: 'sick',
        startDate: '2024-01-20',
        endDate: '2024-01-22',
        days: 3,
        reason: '感冒发烧',
        status: 'approved',
        parentPhone: '13800138006',
        applyTime: '2024-01-19 20:30:00'
      },
      {
        id: 'L002',
        studentId: '20240004',
        studentName: '赵六',
        type: 'personal',
        startDate: '2024-01-21',
        endDate: '2024-01-21',
        days: 1,
        reason: '家庭事务',
        status: 'pending',
        parentPhone: '13800138008',
        applyTime: '2024-01-20 18:00:00'
      }
    ]

    // 响应式数据
    const loading = ref(false)
    const leaveLoading = ref(false)
    const classInfo = ref({})
    const todayAttendanceData = ref([])
    const leaveList = ref([])
    const attendanceStats = ref({})
    const selectedStudents = ref([])
    const showChart = ref(false)

    // 当前激活的选项卡
    const activeTab = ref('today')

    // 今日统计
    const todayStats = computed(() => {
      const data = todayAttendanceData.value
      const present = data.filter(item => item.finalStatus === 'present').length
      const leave = data.filter(item => item.finalStatus === 'leave').length
      const total = data.length
      const rate = total > 0 ? ((present / total) * 100).toFixed(1) + '%' : '0%'
      
      return {
        present,
        leave,
        rate
      }
    })

    // 今日日期
    const todayDate = computed(() => {
      const now = new Date()
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    })

    // 快速操作
    const quickActions = [
      { type: 'all', label: '全部正常' },
      { type: 'present', label: '标记正常' },
      { type: 'late', label: '标记迟到' },
      { type: 'leave', label: '标记请假' },
      { type: 'absent', label: '标记缺勤' }
    ]

    // 请假搜索表单
    const leaveSearchForm = reactive({
      studentName: '',
      type: '',
      status: ''
    })

    // 统计日期范围
    const statsDateRange = ref([])

    // 对话框
    const quickDialog = reactive({
      visible: false
    })

    const leaveDialog = reactive({
      visible: false,
      data: null
    })

    // 方法：获取状态标签类型
    const getStatusType = (status) => {
      switch(status) {
        case 'present': return 'success'
        case 'late': return 'warning'
        case 'early': return 'warning'
        case 'leave': return 'info'
        case 'absent': return 'danger'
        default: return 'info'
      }
    }

    const getStatusText = (status) => {
      switch(status) {
        case 'present': return '正常'
        case 'late': return '迟到'
        case 'early': return '早退'
        case 'leave': return '请假'
        case 'absent': return '缺勤'
        default: return '未知'
      }
    }

    const getLeaveTypeTag = (type) => {
      switch(type) {
        case 'sick': return 'danger'
        case 'personal': return 'warning'
        case 'other': return 'info'
        default: return 'default'
      }
    }

    const getLeaveTypeText = (type) => {
      switch(type) {
        case 'sick': return '病假'
        case 'personal': return '事假'
        case 'other': return '其他'
        default: return '未知'
      }
    }

    const getStatusTag = (status) => {
      switch(status) {
        case 'pending': return 'warning'
        case 'approved': return 'success'
        case 'rejected': return 'danger'
        default: return 'info'
      }
    }

    const getRateClass = (rate) => {
      const num = parseFloat(rate)
      if (num >= 95) return 'rate-excellent'
      if (num >= 90) return 'rate-good'
      if (num >= 80) return 'rate-normal'
      return 'rate-poor'
    }

    const getTrendClass = (trend) => {
      if (trend > 0) return 'trend-up'
      if (trend < 0) return 'trend-down'
      return 'trend-stable'
    }

    // 事件处理
    const handleQuickAction = (action) => {
      if (!selectedStudents.value.length && action.type !== 'all') {
        ElMessage.warning('请先选择学生')
        return
      }

      const targetRows = action.type === 'all' 
        ? todayAttendanceData.value 
        : selectedStudents.value

      targetRows.forEach(row => {
        if (action.type === 'all' || action.type === 'present') {
          row.morningStatus = 'present'
          row.afternoonStatus = 'present'
          row.finalStatus = 'present'
        } else if (action.type === 'late') {
          row.morningStatus = 'late'
          row.finalStatus = 'late'
        } else if (action.type === 'leave') {
          row.morningStatus = 'leave'
          row.afternoonStatus = 'leave'
          row.finalStatus = 'leave'
        } else if (action.type === 'absent') {
          row.morningStatus = 'absent'
          row.afternoonStatus = 'absent'
          row.finalStatus = 'absent'
        }
      })

      if (action.type !== 'all') {
        ElMessage.success(`已标记${selectedStudents.value.length}名学生`)
      }
    }

    const handleStatusChange = (row, period) => {
      // 更新最终状态
      if (row.morningStatus === 'present' && row.afternoonStatus === 'present') {
        row.finalStatus = 'present'
      } else if (row.morningStatus === 'late') {
        row.finalStatus = 'late'
      } else if (row.afternoonStatus === 'early') {
        row.finalStatus = 'early'
      } else if (row.morningStatus === 'leave' || row.afternoonStatus === 'leave') {
        row.finalStatus = 'leave'
      } else if (row.morningStatus === 'absent' || row.afternoonStatus === 'absent') {
        row.finalStatus = 'absent'
      }
    }

    const handleRemarkChange = (row) => {
      // 可以添加防抖处理
      console.log('备注更新:', row)
    }

    const handleSelectionChange = (selection) => {
      selectedStudents.value = selection
    }

    const handleSaveAttendance = async () => {
      try {
        loading.value = true
        // 这里调用API保存考勤数据
        await attendanceApi.batchRecordAttendance({
          records: todayAttendanceData.value,
          date: todayDate.value
        })
        ElMessage.success('考勤数据保存成功')
      } catch (error) {
        ElMessage.error('保存失败')
      } finally {
        loading.value = false
      }
    }

    const handleQuickAttendance = () => {
      quickDialog.visible = true
    }

    const handleQuickAttendanceConfirm = (data) => {
      console.log('快速考勤数据:', data)
      ElMessage.success('快速考勤完成')
    }

    const handleViewLeave = (student) => {
      // 查找该学生的请假记录
      const leaveRecord = leaveList.value.find(item => item.studentId === student.studentId)
      if (leaveRecord) {
        leaveDialog.data = leaveRecord
        leaveDialog.visible = true
      } else {
        ElMessage.warning('未找到请假记录')
      }
    }

    const handleLeaveSearch = () => {
      leaveLoading.value = true
      // 模拟搜索
      setTimeout(() => {
        leaveLoading.value = false
        ElMessage.info('请假记录搜索完成')
      }, 500)
    }

    const handleLeaveReset = () => {
      Object.assign(leaveSearchForm, {
        studentName: '',
        type: '',
        status: ''
      })
    }

    const handleApproveLeave = async (leave) => {
      try {
        await ElMessageBox.confirm(`确定批准 ${leave.studentName} 的请假申请吗？`, '批准请假', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'info'
        })
        
        // 调用API
        await attendanceApi.approveLeave(leave.id, {})
        leave.status = 'approved'
        ElMessage.success('请假申请已批准')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('操作失败')
        }
      }
    }

    const handleRejectLeave = async (leave) => {
      try {
        const { value: reason } = await ElMessageBox.prompt('请输入拒绝原因', '拒绝请假', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputPlaceholder: '拒绝原因',
          inputValidator: (value) => {
            if (!value || value.trim().length === 0) {
              return '拒绝原因不能为空'
            }
            return true
          }
        })
        
        // 调用API
        await attendanceApi.rejectLeave(leave.id, reason)
        leave.status = 'rejected'
        ElMessage.success('请假申请已拒绝')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('操作失败')
        }
      }
    }

    const handleViewLeaveDetail = (leave) => {
      leaveDialog.data = leave
      leaveDialog.visible = true
    }

    const handleDialogApprove = (leaveId) => {
      const leave = leaveList.value.find(item => item.id === leaveId)
      if (leave) {
        leave.status = 'approved'
        ElMessage.success('请假申请已批准')
      }
    }

    const handleDialogReject = (leaveId) => {
      const leave = leaveList.value.find(item => item.id === leaveId)
      if (leave) {
        leave.status = 'rejected'
        ElMessage.success('请假申请已拒绝')
      }
    }

    const handleExport = () => {
      ElMessage.info('导出功能开发中...')
    }

    const handleLoadStats = () => {
      if (!statsDateRange.value || statsDateRange.value.length !== 2) {
        ElMessage.warning('请选择日期范围')
        return
      }
      
      // 加载统计数据
      showChart.value = true
      ElMessage.info('加载统计数据')
    }

    // 初始化数据
    const initData = async () => {
      loading.value = true
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        classInfo.value = mockClassInfo
        todayAttendanceData.value = mockTodayAttendance
        leaveList.value = mockLeaveList
        
        // 初始化统计数据
        attendanceStats.value = {
          rate: '96.7%',
          trend: 1.2,
          leaveCount: 12,
          lateCount: 8,
          absentCount: 1
        }
      } catch (error) {
        ElMessage.error('加载数据失败')
      } finally {
        loading.value = false
      }
    }

    onMounted(() => {
      initData()
    })

    return {
      loading,
      leaveLoading,
      classInfo,
      todayAttendanceData,
      leaveList,
      attendanceStats,
      selectedStudents,
      showChart,
      activeTab,
      todayStats,
      todayDate,
      quickActions,
      leaveSearchForm,
      statsDateRange,
      quickDialog,
      leaveDialog,
      getStatusType,
      getStatusText,
      getLeaveTypeTag,
      getLeaveTypeText,
      getStatusTag,
      getRateClass,
      getTrendClass,
      handleQuickAction,
      handleStatusChange,
      handleRemarkChange,
      handleSelectionChange,
      handleSaveAttendance,
      handleQuickAttendance,
      handleQuickAttendanceConfirm,
      handleViewLeave,
      handleLeaveSearch,
      handleLeaveReset,
      handleApproveLeave,
      handleRejectLeave,
      handleViewLeaveDetail,
      handleDialogApprove,
      handleDialogReject,
      handleExport,
      handleLoadStats
    }
  }
}
</script>

<style scoped>
.attendance-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.attendance-info .title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
  display: block;
}

.date-info {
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

.attendance-summary,
.attendance-rate {
  font-size: 13px;
  color: #666;
}

.attendance-rate.rate-excellent {
  color: #67C23A;
  font-weight: bold;
}

.attendance-rate.rate-good {
  color: #409EFF;
  font-weight: bold;
}

.attendance-rate.rate-normal {
  color: #E6A23C;
}

.attendance-rate.rate-poor {
  color: #F56C6C;
  font-weight: bold;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.attendance-tabs {
  margin-top: 20px;
}

.today-attendance-section .quick-actions {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.time-input {
  margin-top: 4px;
}

.leave-management-section,
.stats-section {
  margin-top: 10px;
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

.chart-container {
  margin-top: 24px;
}

.chart-placeholder {
  padding: 40px 0;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .date-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>