<template>
  <div class="student-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>学生管理</span>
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
              新增学生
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
        <el-form-item label="班级">
          <el-select
            v-model="searchForm.classId"
            placeholder="请选择班级"
            clearable
            style="width: 200px"
          >
            <el-option label="高一(1)班" value="C001" />
            <el-option label="高一(2)班" value="C002" />
            <el-option label="高一(3)班" value="C003" />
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
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="studentId" label="学号" width="120" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="scope">
            {{ scope.row.gender === 'M' ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="className" label="班级" width="120" />
        <el-table-column prop="contactPhone" label="联系电话" width="130" />
        <el-table-column prop="homeAddress" label="家庭地址" width="200" show-overflow-tooltip />
        <el-table-column prop="enrollmentDate" label="入学日期" width="120" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'ACTIVE' ? 'success' : 'danger'">
              {{ scope.row.status === 'ACTIVE' ? '在读' : '离校' }}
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
        <div class="batch-actions" v-if="selectedStudents.length > 0">
          <span>已选择 {{ selectedStudents.length }} 项</span>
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

    <!-- 学生表单对话框 -->
    <StudentFormDialog
      v-model="formDialog.visible"
      :data="formDialog.data"
      :mode="formDialog.mode"
      @success="handleFormSuccess"
    />

    <!-- 导入对话框 -->
    <el-dialog
      v-model="importDialog.visible"
      title="导入学生数据"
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
import StudentFormDialog from './components/StudentFormDialog.vue'
import { exportToExcel } from '@/utils/excel'

// 导入图标组件
import { Search, Refresh, Plus, Upload, Download } from '@element-plus/icons-vue'

export default {
  name: 'StudentManagement',
  components: {
    StudentFormDialog,
    // 注册图标组件
    Search,
    Refresh,
    Plus,
    Upload,
    Download
  },
  setup() {
    // 模拟数据
    const mockStudentData = [
      {
        id: '1',
        studentId: '20240001',
        name: '张三',
        gender: 'M',
        classId: 'C001',
        className: '高一(1)班',
        enrollmentDate: '2024-09-01',
        contactPhone: '13800138001',
        homeAddress: '北京市海淀区',
        status: 'ACTIVE'
      },
      {
        id: '2',
        studentId: '20240002',
        name: '李四',
        gender: 'F',
        classId: 'C001',
        className: '高一(1)班',
        enrollmentDate: '2024-09-01',
        contactPhone: '13800138002',
        homeAddress: '北京市朝阳区',
        status: 'ACTIVE'
      },
      {
        id: '3',
        studentId: '20240003',
        name: '王五',
        gender: 'M',
        classId: 'C002',
        className: '高一(2)班',
        enrollmentDate: '2024-09-01',
        contactPhone: '13800138003',
        homeAddress: '北京市西城区',
        status: 'ACTIVE'
      }
    ]

    // 响应式数据
    const loading = ref(false)
    const studentList = ref([...mockStudentData])
    const filteredTotal = ref(mockStudentData.length)
    const uploadRef = ref()

    // 搜索表单
    const searchForm = reactive({
      name: '',
      studentId: '',
      classId: ''
    })

    // 分页
    const pagination = reactive({
      currentPage: 1,
      pageSize: 10
    })

    // 选中的学生
    const selectedStudents = ref([])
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
      let result = [...studentList.value]
      
      // 搜索过滤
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
      
      if (searchForm.classId) {
        result = result.filter(student => 
          student.classId === searchForm.classId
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

    // 搜索
    const handleSearch = () => {
      pagination.currentPage = 1
    }

    // 重置搜索
    const handleReset = () => {
      Object.assign(searchForm, {
        name: '',
        studentId: '',
        classId: ''
      })
      pagination.currentPage = 1
    }

    // 新增学生
    const handleCreate = () => {
      formDialog.visible = true
      formDialog.data = null
      formDialog.mode = 'create'
    }

    // 编辑学生
    const handleEdit = (student) => {
      formDialog.visible = true
      formDialog.data = { ...student }
      formDialog.mode = 'edit'
    }

    // 删除学生
    const handleDelete = async (id) => {
      try {
        await ElMessageBox.confirm('确定要删除该学生吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        studentList.value = studentList.value.filter(item => item.id !== id)
        ElMessage.success('删除学生成功')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('删除学生失败')
        }
      }
    }

    // 批量删除
    const handleBatchDelete = async () => {
      if (selectedStudents.value.length === 0) {
        ElMessage.warning('请先选择要删除的学生')
        return
      }
      
      try {
        await ElMessageBox.confirm(`确定要删除选中的 ${selectedStudents.value.length} 个学生吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const ids = selectedStudents.value.map(item => item.id)
        studentList.value = studentList.value.filter(item => !ids.includes(item.id))
        selectedStudents.value = []
        ElMessage.success(`成功删除 ${ids.length} 个学生`)
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('批量删除失败')
        }
      }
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

    // 表单提交成功
    const handleFormSuccess = (newStudent) => {
      if (formDialog.mode === 'create') {
        studentList.value.unshift(newStudent)
      } else {
        // 更新现有学生信息
        const index = studentList.value.findIndex(item => item.id === newStudent.id)
        if (index !== -1) {
          studentList.value[index] = { ...studentList.value[index], ...newStudent }
        }
      }
      formDialog.visible = false
      ElMessage.success(formDialog.mode === 'create' ? '新增成功' : '更新成功')
    }

    // 下载模板
    const handleDownloadTemplate = () => {
      // 创建学生模板数据
      const templateData = [
        ['学号', '姓名', '性别', '班级', '联系电话', '家庭地址', '入学日期'],
        ['20240001', '张三', '男', '高一(1)班', '13800138001', '北京市海淀区', '2024-09-01'],
        ['20240002', '李四', '女', '高一(1)班', '13800138002', '北京市朝阳区', '2024-09-01']
      ]
      
      const headers = [
        { key: '学号', title: '学号', width: 12 },
        { key: '姓名', title: '姓名', width: 10 },
        { key: '性别', title: '性别', width: 8 },
        { key: '班级', title: '班级', width: 12 },
        { key: '联系电话', title: '联系电话', width: 15 },
        { key: '家庭地址', title: '家庭地址', width: 20 },
        { key: '入学日期', title: '入学日期', width: 12 }
      ]

      exportToExcel(templateData, headers, '学生信息导入模板')
      ElMessage.success('学生模板下载成功')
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

    // 模拟学生导入函数
    const simulateStudentImport = () => {
      return new Promise((resolve) => {
        // 模拟文件读取和处理
        setTimeout(() => {
          const mockImportedData = [
            {
              id: `student_import_${Date.now()}_1`,
              studentId: '20240004',
              name: '赵六',
              gender: 'M',
              classId: 'C003',
              className: '高一(3)班',
              enrollmentDate: '2024-09-01',
              contactPhone: '13800138004',
              homeAddress: '北京市东城区',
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
        // 模拟导入学生数据
        const importedData = await simulateStudentImport()
        
        if (importedData && importedData.length > 0) {
          // 验证导入的数据
          const validData = importedData.filter(item => 
            item.studentId && item.name && item.classId
          )
          
          if (validData.length === 0) {
            ElMessage.warning('导入的数据格式不正确，请检查文件内容')
            return
          }

          // 添加到学生列表
          studentList.value.unshift(...validData)
          
          ElMessage.success(`成功导入 ${validData.length} 条学生数据`)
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
        { key: 'studentId', title: '学号', width: 12 },
        { key: 'name', title: '姓名', width: 10 },
        { key: 'gender', title: '性别', width: 8 },
        { key: 'className', title: '班级', width: 12 },
        { key: 'contactPhone', title: '联系电话', width: 15 },
        { key: 'homeAddress', title: '家庭地址', width: 20 },
        { key: 'enrollmentDate', title: '入学日期', width: 12 },
        { key: 'status', title: '状态', width: 10 }
      ]

      exportToExcel(exportData, headers, '学生信息')
    }

    // 初始化加载
    onMounted(() => {
      loading.value = false
    })

    return {
      loading,
      studentList,
      filteredTotal,
      uploadRef,
      searchForm,
      pagination,
      selectedStudents,
      importLoading,
      formDialog,
      importDialog,
      filteredData,
      tableData,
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
.student-management {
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