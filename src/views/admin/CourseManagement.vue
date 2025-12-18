<template>
  <div class="course-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>课程管理</span>
          <div>
            <el-button @click="handleDownloadTemplate">
              <el-icon><Download /></el-icon>
              下载模板
            </el-button>
            <el-button @click="handleImport" :loading="importLoading">
              <el-icon><Upload /></el-icon>
              导入
            </el-button>
            <el-button @click="handleExport">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
            <el-button type="primary" @click="handleCreate">
              <el-icon><Plus /></el-icon>
              新增课程
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <el-form :model="searchForm" inline>
        <el-form-item label="课程名称">
          <el-input
            v-model="searchForm.courseName"
            placeholder="请输入课程名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="课程代码">
          <el-input
            v-model="searchForm.courseCode"
            placeholder="请输入课程代码"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="任课教师">
          <el-select
            v-model="searchForm.teacherId"
            placeholder="请选择任课教师"
            clearable
            style="width: 200px"
          >
            <el-option label="张老师" value="1" />
            <el-option label="李老师" value="2" />
            <el-option label="王老师" value="3" />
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
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="courseCode" label="课程代码" width="120" />
        <el-table-column prop="courseName" label="课程名称" width="150" />
        <el-table-column prop="credits" label="学分" width="80" />
        <el-table-column prop="totalHours" label="总课时" width="90" />
        <el-table-column prop="weeklyHours" label="周课时" width="90" />
        <el-table-column prop="teacherName" label="任课教师" width="120" />
        <el-table-column prop="className" label="开课班级" width="150" />
        <el-table-column prop="semester" label="学期" width="100">
          <template #default="scope">
            <el-tag :type="getSemesterType(scope.row.semester)">
              {{ scope.row.semester }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'ACTIVE' ? 'success' : 'danger'">
              {{ scope.row.status === 'ACTIVE' ? '开课' : '停课' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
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
              @click="handleDelete(scope.row.id)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <div class="batch-actions" v-if="selectedCourses.length > 0">
          <span>已选择 {{ selectedCourses.length }} 项</span>
          <el-button type="danger" link @click="handleBatchDelete">
            批量删除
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

    <!-- 课程表单对话框 -->
    <CourseFormDialog
      v-model="formDialog.visible"
      :data="formDialog.data"
      :mode="formDialog.mode"
      @success="handleFormSuccess"
    />

    <!-- 导入对话框 -->
    <el-dialog
      v-model="importDialog.visible"
      title="导入课程数据"
      width="500px"
    >
      <div class="import-container">
        <el-upload
          ref="uploadRef"
          class="upload-demo"
          action=""
          :auto-upload="false"
          :show-file-list="true"
          :on-change="handleFileChange"
          :file-list="importDialog.fileList"
          accept=".xlsx,.xls"
        >
          <template #trigger>
            <el-button type="primary">选择Excel文件</el-button>
          </template>
          <template #tip>
            <div class="el-upload__tip">
              请上传 .xlsx 或 .xls 格式的Excel文件
            </div>
          </template>
        </el-upload>
        
        <div class="import-actions" v-if="importDialog.fileList.length > 0">
          <el-button @click="handleDownloadTemplate" link>
            下载导入模板
          </el-button>
          <el-button 
            type="primary" 
            :loading="importDialog.importing"
            @click="handleConfirmImport"
          >
            确认导入
          </el-button>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="importDialog.visible = false">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import CourseFormDialog from './components/CourseFormDialog.vue'
import { exportToExcel } from '@/utils/excel'

// 导入图标组件
//import { Search, Refresh, Plus, Upload, Download } from '@element-plus/icons-vue'

export default {
  name: 'CourseManagement',
  components: {
    CourseFormDialog,
    // 注册图标组件
    //Search,
    //Refresh,
    //Plus,
    //Upload,
    //Download
  },
  setup() {
    // 模拟数据
    const mockCourseData = [
      {
        id: '1',
        courseCode: 'CHN001',
        courseName: '语文',
        credits: 4,
        totalHours: 144,
        weeklyHours: 4,
        teacherId: '1',
        teacherName: '张老师',
        classId: 'C001',
        className: '高一(1)班',
        semester: '2024-2025-1',
        description: '基础语文课程',
        status: 'ACTIVE'
      },
      {
        id: '2',
        courseCode: 'MATH001',
        courseName: '数学',
        credits: 4,
        totalHours: 144,
        weeklyHours: 4,
        teacherId: '2',
        teacherName: '李老师',
        classId: 'C001',
        className: '高一(1)班',
        semester: '2024-2025-1',
        description: '基础数学课程',
        status: 'ACTIVE'
      },
      {
        id: '3',
        courseCode: 'ENG001',
        courseName: '英语',
        credits: 4,
        totalHours: 144,
        weeklyHours: 4,
        teacherId: '3',
        teacherName: '王老师',
        classId: 'C002',
        className: '高一(2)班',
        semester: '2024-2025-1',
        description: '基础英语课程',
        status: 'ACTIVE'
      }
    ]

    // 响应式数据
    const loading = ref(false)
    const courseList = ref([...mockCourseData])
    const filteredTotal = ref(mockCourseData.length)
    const uploadRef = ref()

    // 搜索表单
    const searchForm = reactive({
      courseName: '',
      courseCode: '',
      teacherId: ''
    })

    // 分页
    const pagination = reactive({
      currentPage: 1,
      pageSize: 10
    })

    // 选中的课程
    const selectedCourses = ref([])
    const importLoading = ref(false)

    // 表单对话框
    const formDialog = reactive({
      visible: false,
      data: null,
      mode: 'create'
    })

    // 导入对话框
    const importDialog = reactive({
      visible: false,
      fileList: [],
      importing: false
    })

    // 计算过滤后的数据
    const filteredData = computed(() => {
      let result = [...courseList.value]
      
      // 搜索过滤
      if (searchForm.courseName) {
        result = result.filter(course => 
          course.courseName.includes(searchForm.courseName)
        )
      }
      
      if (searchForm.courseCode) {
        result = result.filter(course => 
          course.courseCode.includes(searchForm.courseCode)
        )
      }
      
      if (searchForm.teacherId) {
        result = result.filter(course => 
          course.teacherId === searchForm.teacherId
        )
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

    // 获取学期标签类型
    const getSemesterType = (semester) => {
      const currentSemester = '2024-2025-1'
      return semester === currentSemester ? 'success' : 'info'
    }

    // 搜索
    const handleSearch = () => {
      pagination.currentPage = 1
    }

    // 重置搜索
    const handleReset = () => {
      Object.assign(searchForm, {
        courseName: '',
        courseCode: '',
        teacherId: ''
      })
      pagination.currentPage = 1
    }

    // 新增课程
    const handleCreate = () => {
      formDialog.visible = true
      formDialog.data = null
      formDialog.mode = 'create'
    }

    // 编辑课程
    const handleEdit = (course) => {
      formDialog.visible = true
      formDialog.data = { ...course }
      formDialog.mode = 'edit'
    }

    // 删除课程
    const handleDelete = async (id) => {
      try {
        await ElMessageBox.confirm('确定要删除该课程吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        courseList.value = courseList.value.filter(item => item.id !== id)
        ElMessage.success('删除课程成功')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('删除课程失败')
        }
      }
    }

    // 批量删除
    const handleBatchDelete = async () => {
      if (selectedCourses.value.length === 0) {
        ElMessage.warning('请先选择要删除的课程')
        return
      }
      
      try {
        await ElMessageBox.confirm(`确定要删除选中的 ${selectedCourses.value.length} 个课程吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const ids = selectedCourses.value.map(item => item.id)
        courseList.value = courseList.value.filter(item => !ids.includes(item.id))
        selectedCourses.value = []
        ElMessage.success(`成功删除 ${ids.length} 个课程`)
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('批量删除失败')
        }
      }
    }

    // 选择变化
    const handleSelectionChange = (selection) => {
      selectedCourses.value = selection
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

    // 表单提交成功
    const handleFormSuccess = (newCourse) => {
      if (formDialog.mode === 'create') {
        courseList.value.unshift(newCourse)
      } else {
        // 更新现有课程信息
        const index = courseList.value.findIndex(item => item.id === newCourse.id)
        if (index !== -1) {
          courseList.value[index] = { ...courseList.value[index], ...newCourse }
        }
      }
      formDialog.visible = false
      ElMessage.success(formDialog.mode === 'create' ? '新增成功' : '更新成功')
    }

    // 下载模板
    const handleDownloadTemplate = () => {
      // 创建课程模板数据
      const templateData = [
        ['课程代码', '课程名称', '学分', '总课时', '周课时', '任课教师', '开课班级', '学期', '课程描述'],
        ['CHN001', '语文', '4', '144', '4', '张老师', '高一(1)班', '2024-2025-1', '基础语文课程'],
        ['MATH001', '数学', '4', '144', '4', '李老师', '高一(1)班', '2024-2025-1', '基础数学课程']
      ]
      
      const headers = [
        { key: '课程代码', title: '课程代码', width: 12 },
        { key: '课程名称', title: '课程名称', width: 15 },
        { key: '学分', title: '学分', width: 8 },
        { key: '总课时', title: '总课时', width: 10 },
        { key: '周课时', title: '周课时', width: 10 },
        { key: '任课教师', title: '任课教师', width: 12 },
        { key: '开课班级', title: '开课班级', width: 15 },
        { key: '学期', title: '学期', width: 12 },
        { key: '课程描述', title: '课程描述', width: 20 }
      ]

      exportToExcel(templateData, headers, '课程信息导入模板')
      ElMessage.success('课程模板下载成功')
    }

    // 导入
    const handleImport = () => {
      importDialog.visible = true
      importDialog.fileList = []
    }

    // 文件选择变化
    const handleFileChange = (file) => {
      importDialog.fileList = [file]
    }

    // 模拟课程导入函数
    const simulateCourseImport = () => {
      return new Promise((resolve) => {
        // 模拟文件读取和处理
        setTimeout(() => {
          const mockImportedData = [
            {
              id: `course_import_${Date.now()}_1`,
              courseCode: 'PHY001',
              courseName: '物理',
              credits: 3,
              totalHours: 108,
              weeklyHours: 3,
              teacherId: '4',
              teacherName: '赵老师',
              classId: 'C003',
              className: '高一(3)班',
              semester: '2024-2025-1',
              description: '基础物理课程',
              status: 'ACTIVE'
            }
          ]
          resolve(mockImportedData)
        }, 1000)
      })
    }

    // 确认导入
    const handleConfirmImport = async () => {
      if (importDialog.fileList.length === 0) {
        ElMessage.warning('请先选择要导入的文件')
        return
      }

      const file = importDialog.fileList[0].raw
      if (!file) {
        ElMessage.warning('文件无效')
        return
      }

      importDialog.importing = true

      try {
        // 模拟导入课程数据
        const importedData = await simulateCourseImport()
        
        if (importedData && importedData.length > 0) {
          // 验证导入的数据
          const validData = importedData.filter(item => 
            item.courseCode && item.courseName && item.teacherName
          )
          
          if (validData.length === 0) {
            ElMessage.warning('导入的数据格式不正确，请检查文件内容')
            return
          }

          // 添加到课程列表
          courseList.value.unshift(...validData)
          
          ElMessage.success(`成功导入 ${validData.length} 条课程数据`)
          importDialog.visible = false
          importDialog.fileList = []
        } else {
          ElMessage.warning('未找到可导入的数据')
        }
      } catch (error) {
        ElMessage.error(error.message || '导入失败')
      } finally {
        importDialog.importing = false
      }
    }

    // 导出
    const handleExport = () => {
      const exportData = tableData.value
      if (exportData.length === 0) {
        ElMessage.warning('没有数据可导出')
        return
      }

      const headers = [
        { key: 'courseCode', title: '课程代码', width: 12 },
        { key: 'courseName', title: '课程名称', width: 15 },
        { key: 'credits', title: '学分', width: 8 },
        { key: 'totalHours', title: '总课时', width: 10 },
        { key: 'weeklyHours', title: '周课时', width: 10 },
        { key: 'teacherName', title: '任课教师', width: 12 },
        { key: 'className', title: '开课班级', width: 15 },
        { key: 'semester', title: '学期', width: 12 },
        { key: 'description', title: '课程描述', width: 20 },
        { key: 'status', title: '状态', width: 10 }
      ]

      exportToExcel(exportData, headers, '课程信息')
    }

    // 初始化加载
    onMounted(() => {
      loading.value = false
    })

    return {
      loading,
      courseList,
      filteredTotal,
      uploadRef,
      searchForm,
      pagination,
      selectedCourses,
      importLoading,
      formDialog,
      importDialog,
      filteredData,
      tableData,
      getSemesterType,
      handleSearch,
      handleReset,
      handleCreate,
      handleEdit,
      handleDelete,
      handleBatchDelete,
      handleSelectionChange,
      handleSizeChange,
      handleCurrentChange,
      handleFormSuccess,
      handleDownloadTemplate,
      handleImport,
      handleFileChange,
      handleConfirmImport,
      handleExport
    }
  }
}
</script>

<style scoped>
.course-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.import-container {
  padding: 20px 0;
}

.upload-demo {
  margin-bottom: 20px;
}

.import-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
}
</style>