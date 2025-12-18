<template>
  <div class="class-students-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="class-info">
            <span class="title">班级学生管理</span>
            <div class="class-details" v-if="classInfo.className">
              <el-tag type="primary">{{ classInfo.grade }}</el-tag>
              <span class="class-name">{{ classInfo.className }}</span>
              <span class="student-count">学生总数: {{ classInfo.studentCount }}人</span>
              <span class="class-teacher">班主任: {{ classInfo.classTeacher }}</span>
            </div>
          </div>
          <div class="header-actions">
            <el-button @click="handleExport">
              <el-icon><Download /></el-icon>
              导出学生名单
            </el-button>
            <el-button type="primary" @click="handleViewStudentDetail">
              <el-icon><View /></el-icon>
              学生详情
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <el-form :model="searchForm" inline>
        <el-form-item label="学生姓名">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入学生姓名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="学号">
          <el-input
            v-model="searchForm.studentId"
            placeholder="请输入学号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="在读" value="ACTIVE" />
            <el-option label="离校" value="INACTIVE" />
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

      <!-- 学生列表 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="studentId" label="学号" width="120" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="scope">
            {{ scope.row.gender === 'M' ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="contactPhone" label="联系电话" width="130" />
        <el-table-column prop="parentName" label="家长姓名" width="100" />
        <el-table-column prop="parentPhone" label="家长电话" width="130" />
        <!-- 班主任特有字段 -->
        <el-table-column prop="attendanceRate" label="出勤率" width="90" align="center">
          <template #default="scope">
            <el-tag 
              :type="getAttendanceType(scope.row.attendanceRate)"
              size="small"
            >
              {{ scope.row.attendanceRate }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="recentScore" label="最近成绩" width="90" align="center">
          <template #default="scope">
            <span :class="getScoreClass(scope.row.recentScore)">
              {{ scope.row.recentScore || '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'ACTIVE' ? 'success' : 'danger'">
              {{ scope.row.status === 'ACTIVE' ? '在读' : '离校' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              link
              size="small"
              @click.stop="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="warning"
              link
              size="small"
              @click.stop="handleContact(scope.row)"
            >
              联系家长
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <div class="batch-actions" v-if="selectedStudents.length > 0">
          <span>已选择 {{ selectedStudents.length }} 项</span>
          <el-button type="primary" link @click="handleBatchContact">
            批量联系
          </el-button>
        </div>
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredTotal"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 学生详情对话框 -->
    <StudentDetailDialog
      v-model="detailDialog.visible"
      :student="detailDialog.data"
    />

    <!-- 学生编辑对话框 -->
    <StudentEditDialog
      v-model="editDialog.visible"
      :data="editDialog.data"
      @success="handleEditSuccess"
    />
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
// eslint-disable-next-line no-unused-vars
import { teacherApi } from '@/api/teacher'
import { exportToExcel } from '@/utils/excel'
import StudentDetailDialog from './components/StudentDetailDialog.vue'
import StudentEditDialog from './components/StudentEditDialog.vue'

// 导入图标组件
import { Search, Refresh, Download, View } from '@element-plus/icons-vue'

export default {
  name: 'ClassStudents',
  components: {
    StudentDetailDialog,
    StudentEditDialog,
    Search,
    Refresh,
    Download,
    View
  },
  setup() {
    // 模拟班主任班级数据
    const mockClassData = {
      classInfo: {
        id: 'C001',
        className: '高一(1)班',
        grade: '高一',
        classTeacher: '张老师',
        studentCount: 45
      },
      students: [
        {
          id: '1',
          studentId: '20240001',
          name: '张三',
          gender: 'M',
          contactPhone: '13800138001',
          parentName: '张父',
          parentPhone: '13800138002',
          homeAddress: '北京市海淀区',
          enrollmentDate: '2024-09-01',
          status: 'ACTIVE',
          // 班主任特有字段
          attendanceRate: '98%',
          recentScore: '85',
          rewardCount: 2,
          punishmentCount: 0,
          className: '高一(1)班'
        },
        {
          id: '2',
          studentId: '20240002',
          name: '李四',
          gender: 'F',
          contactPhone: '13800138003',
          parentName: '李母',
          parentPhone: '13800138004',
          homeAddress: '北京市朝阳区',
          enrollmentDate: '2024-09-01',
          status: 'ACTIVE',
          attendanceRate: '95%',
          recentScore: '92',
          rewardCount: 1,
          punishmentCount: 0,
          className: '高一(1)班'
        },
        {
          id: '3',
          studentId: '20240003',
          name: '王五',
          gender: 'M',
          contactPhone: '13800138005',
          parentName: '王父',
          parentPhone: '13800138006',
          homeAddress: '北京市西城区',
          enrollmentDate: '2024-09-01',
          status: 'ACTIVE',
          attendanceRate: '88%',
          recentScore: '76',
          rewardCount: 0,
          punishmentCount: 1,
          className: '高一(1)班'
        }
      ]
    }

    // 响应式数据
    const loading = ref(false)
    const classInfo = ref({})
    const studentList = ref([])
    const filteredTotal = ref(0)

    // 搜索表单
    const searchForm = reactive({
      name: '',
      studentId: '',
      status: ''
    })

    // 分页
    const pagination = reactive({
      currentPage: 1,
      pageSize: 10
    })

    // 选中的学生
    const selectedStudents = ref([])

    // 对话框
    const detailDialog = reactive({
      visible: false,
      data: null
    })

    const editDialog = reactive({
      visible: false,
      data: null
    })

    // 计算过滤后的数据
    const filteredData = computed(() => {
      let result = [...studentList.value]
      
      if (searchForm.name) {
        result = result.filter(student => 
          student.name.includes(searchForm.name)
        )
      }
      
      if (searchForm.studentId) {
        result = result.filter(student => 
          student.studentId.includes(searchForm.studentId)
        )
      }
      
      if (searchForm.status) {
        result = result.filter(student => student.status === searchForm.status)
      }
      
      return result
    })

    // 计算表格数据
    const tableData = computed(() => {
      const startIndex = (pagination.currentPage - 1) * pagination.pageSize
      const endIndex = startIndex + pagination.pageSize
      return filteredData.value.slice(startIndex, endIndex)
    })

    // 监听过滤数据变化，更新总数
    watch(filteredData, (newFilteredData) => {
      filteredTotal.value = newFilteredData.length
    }, { immediate: true })

    // 获取出勤率标签类型
    const getAttendanceType = (rate) => {
      const num = parseInt(rate)
      if (num >= 95) return 'success'
      if (num >= 90) return 'warning'
      return 'danger'
    }

    // 获取成绩样式
    const getScoreClass = (score) => {
      if (!score) return ''
      const num = parseInt(score)
      if (num >= 90) return 'score-excellent'
      if (num >= 80) return 'score-good'
      if (num >= 60) return 'score-pass'
      return 'score-fail'
    }

    // 搜索
    const handleSearch = () => {
      pagination.currentPage = 1
    }

    // 重置搜索
    const handleReset = () => {
      Object.assign(searchForm, {
        name: '',
        studentId: '',
        status: ''
      })
      pagination.currentPage = 1
    }

    // 查看学生详情
    const handleViewStudentDetail = () => {
      if (selectedStudents.value.length !== 1) {
        ElMessage.warning('请选择一个学生查看详情')
        return
      }
      detailDialog.data = selectedStudents.value[0]
      detailDialog.visible = true
    }

    // 行点击事件
    const handleRowClick = (student) => {
      detailDialog.data = student
      detailDialog.visible = true
    }

    // 编辑学生信息
    const handleEdit = (student) => {
      editDialog.data = { ...student }
      editDialog.visible = true
    }

    // 联系家长
    const handleContact = (student) => {
      ElMessageBox.confirm(
        `确定要联系 ${student.name} 的家长 ${student.parentName} 吗？\n联系电话: ${student.parentPhone}`,
        '联系家长',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'info'
        }
      ).then(() => {
        ElMessage.success(`已发起与 ${student.parentName} 的联系`)
      })
    }

    // 批量联系
    const handleBatchContact = () => {
      if (selectedStudents.value.length === 0) {
        ElMessage.warning('请先选择要联系的学生')
        return
      }
      
      const studentNames = selectedStudents.value.map(s => s.name).join('、')
      ElMessage.info(`准备批量联系 ${studentNames} 的家长`)
    }

    // 选择变化
    const handleSelectionChange = (selection) => {
      selectedStudents.value = selection
    }

    // 分页大小变化
    const handleSizeChange = (size) => {
      pagination.pageSize = size
      pagination.currentPage = 1
    }

    // 页码变化
    const handleCurrentChange = (page) => {
      pagination.currentPage = page
    }

    // 编辑成功
    const handleEditSuccess = (updatedStudent) => {
      const index = studentList.value.findIndex(item => item.id === updatedStudent.id)
      if (index !== -1) {
        studentList.value[index] = { ...studentList.value[index], ...updatedStudent }
      }
      ElMessage.success('更新学生信息成功')
    }

    // 导出学生名单
    const handleExport = () => {
      const exportData = tableData.value
      if (exportData.length === 0) {
        ElMessage.warning('没有数据可导出')
        return
      }

      const headers = [
        { key: 'studentId', title: '学号', width: 12 },
        { key: 'name', title: '姓名', width: 10 },
        { key: 'gender', title: '性别', width: 8 },
        { key: 'contactPhone', title: '学生电话', width: 15 },
        { key: 'parentName', title: '家长姓名', width: 12 },
        { key: 'parentPhone', title: '家长电话', width: 15 },
        { key: 'attendanceRate', title: '出勤率', width: 10 },
        { key: 'recentScore', title: '最近成绩', width: 10 },
        { key: 'homeAddress', title: '家庭地址', width: 20 }
      ]

      exportToExcel(exportData, headers, '班级学生名单')
      ElMessage.success('导出成功')
    }

    // 初始化数据
    const initData = async () => {
      loading.value = true
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 800))
        
        classInfo.value = mockClassData.classInfo
        studentList.value = mockClassData.students
        filteredTotal.value = mockClassData.students.length
      } catch (error) {
        ElMessage.error('加载数据失败')
      } finally {
        loading.value = false
      }
    }

    // 初始化加载
    onMounted(() => {
      initData()
    })

    return {
      loading,
      classInfo,
      studentList,
      filteredTotal,
      searchForm,
      pagination,
      selectedStudents,
      detailDialog,
      editDialog,
      tableData,
      getAttendanceType,
      getScoreClass,
      handleSearch,
      handleReset,
      handleViewStudentDetail,
      handleRowClick,
      handleEdit,
      handleContact,
      handleBatchContact,
      handleSelectionChange,
      handleSizeChange,
      handleCurrentChange,
      handleEditSuccess,
      handleExport
    }
  }
}
</script>

<style scoped>
.class-students-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.class-info .title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
  display: block;
}

.class-details {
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

.student-count,
.class-teacher {
  font-size: 13px;
  color: #666;
}

.header-actions {
  display: flex;
  gap: 10px;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .class-details {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>