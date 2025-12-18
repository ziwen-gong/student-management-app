<template>
  <div class="teacher-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>教师管理</span>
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
              新增教师
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <el-form :model="searchForm" inline>
        <el-form-item label="教师姓名">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入教师姓名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="工号">
          <el-input
            v-model="searchForm.teacherId"
            placeholder="请输入工号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="角色">
          <el-select
            v-model="searchForm.role"
            placeholder="请选择角色"
            clearable
            style="width: 200px"
          >
            <el-option label="班主任" value="teacher" />
            <el-option label="科任老师" value="subject_teacher" />
            <el-option label="教务人员" value="admin" />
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

      <!-- 教师列表 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="teacherId" label="工号" width="120" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="scope">
            {{ scope.row.gender === 'M' ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="role" label="角色" width="120">
          <template #default="scope">
            <el-tag :type="getRoleType(scope.row.role)">
              {{ getRoleName(scope.row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="subject" label="任教科目" width="120" />
        <el-table-column prop="className" label="负责班级" width="150" />
        <el-table-column prop="contactPhone" label="联系电话" width="130" />
        <el-table-column prop="email" label="邮箱" width="180" />
        <el-table-column prop="hireDate" label="入职日期" width="120" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'ACTIVE' ? 'success' : 'danger'">
              {{ scope.row.status === 'ACTIVE' ? '在职' : '离职' }}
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
        <div class="batch-actions" v-if="selectedTeachers.length > 0">
          <span>已选择 {{ selectedTeachers.length }} 项</span>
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

    <!-- 教师表单对话框 -->
    <TeacherFormDialog
      v-model="formDialog.visible"
      :data="formDialog.data"
      :mode="formDialog.mode"
      @success="handleFormSuccess"
    />

    <!-- 导入对话框 -->
    <el-dialog
      v-model="importDialog.visible"
      title="导入教师数据"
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
import TeacherFormDialog from './components/TeacherFormDialog.vue'
import { exportToExcel } from '@/utils/excel'

export default {
  name: 'TeacherManagement',
  components: {
    TeacherFormDialog
  },
  setup() {
    // 模拟数据
    const mockTeacherData = [
      {
        id: '1',
        teacherId: 'T20240001',
        name: '张老师',
        gender: 'M',
        role: 'teacher',
        subject: '语文',
        className: '高一(1)班',
        contactPhone: '13800138001',
        email: 'zhang@school.com',
        hireDate: '2020-08-15',
        status: 'ACTIVE'
      },
      {
        id: '2',
        teacherId: 'T20240002',
        name: '李老师',
        gender: 'F',
        role: 'subject_teacher',
        subject: '数学',
        className: '高一(1)班,高一(2)班',
        contactPhone: '13800138002',
        email: 'li@school.com',
        hireDate: '2019-03-01',
        status: 'ACTIVE'
      },
      {
        id: '3',
        teacherId: 'T20240003',
        name: '王老师',
        gender: 'M',
        role: 'subject_teacher',
        subject: '英语',
        className: '高一(2)班,高一(3)班',
        contactPhone: '13800138003',
        email: 'wang@school.com',
        hireDate: '2021-09-01',
        status: 'ACTIVE'
      }
    ]

    // 响应式数据
    const loading = ref(false)
    const teacherList = ref([...mockTeacherData])
    const filteredTotal = ref(mockTeacherData.length)
    const uploadRef = ref()

    // 搜索表单
    const searchForm = reactive({
      name: '',
      teacherId: '',
      role: ''
    })

    // 分页
    const pagination = reactive({
      currentPage: 1,
      pageSize: 10
    })

    // 选中的教师
    const selectedTeachers = ref([])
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
      let result = [...teacherList.value]
      
      // 搜索过滤
      if (searchForm.name) {
        result = result.filter(teacher => 
          teacher.name.includes(searchForm.name)
        )
      }
      
      if (searchForm.teacherId) {
        result = result.filter(teacher => 
          teacher.teacherId.includes(searchForm.teacherId)
        )
      }
      
      if (searchForm.role) {
        result = result.filter(teacher => 
          teacher.role === searchForm.role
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

    // 获取角色名称
    const getRoleName = (role) => {
      const roleMap = {
        'teacher': '班主任',
        'subject_teacher': '科任老师',
        'admin': '教务人员'
      }
      return roleMap[role] || '未知'
    }

    // 获取角色标签类型
    const getRoleType = (role) => {
      const typeMap = {
        'teacher': 'primary',
        'subject_teacher': 'success',
        'admin': 'warning'
      }
      return typeMap[role] || 'info'
    }

    // 搜索
    const handleSearch = () => {
      pagination.currentPage = 1
    }

    // 重置搜索
    const handleReset = () => {
      Object.assign(searchForm, {
        name: '',
        teacherId: '',
        role: ''
      })
      pagination.currentPage = 1
    }

    // 新增教师
    const handleCreate = () => {
      formDialog.visible = true
      formDialog.data = null
      formDialog.mode = 'create'
    }

    // 编辑教师
    const handleEdit = (teacher) => {
      formDialog.visible = true
      formDialog.data = { ...teacher }
      formDialog.mode = 'edit'
    }

    // 删除教师
    const handleDelete = async (id) => {
      try {
        await ElMessageBox.confirm('确定要删除该教师吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        teacherList.value = teacherList.value.filter(item => item.id !== id)
        ElMessage.success('删除教师成功')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('删除教师失败')
        }
      }
    }

    // 批量删除
    const handleBatchDelete = async () => {
      if (selectedTeachers.value.length === 0) {
        ElMessage.warning('请先选择要删除的教师')
        return
      }
      
      try {
        await ElMessageBox.confirm(`确定要删除选中的 ${selectedTeachers.value.length} 个教师吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const ids = selectedTeachers.value.map(item => item.id)
        teacherList.value = teacherList.value.filter(item => !ids.includes(item.id))
        selectedTeachers.value = []
        ElMessage.success(`成功删除 ${ids.length} 个教师`)
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('批量删除失败')
        }
      }
    }

    // 选择变化
    const handleSelectionChange = (selection) => {
      selectedTeachers.value = selection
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
    const handleFormSuccess = (newTeacher) => {
      if (formDialog.mode === 'create') {
        teacherList.value.unshift(newTeacher)
      } else {
        // 更新现有教师信息
        const index = teacherList.value.findIndex(item => item.id === newTeacher.id)
        if (index !== -1) {
          teacherList.value[index] = { ...teacherList.value[index], ...newTeacher }
        }
      }
      formDialog.visible = false
      ElMessage.success(formDialog.mode === 'create' ? '新增成功' : '更新成功')
    }

    // 下载模板
    const handleDownloadTemplate = () => {
      // 创建教师模板数据
      const templateData = [
        ['工号', '姓名', '性别', '角色', '任教科目', '负责班级', '联系电话', '邮箱', '入职日期'],
        ['T20240001', '张老师', '男', '班主任', '语文', '高一(1)班', '13800138001', 'zhang@school.com', '2020-08-15'],
        ['T20240002', '李老师', '女', '科任老师', '数学', '高一(1)班,高一(2)班', '13800138002', 'li@school.com', '2019-03-01']
      ]
      
      const headers = [
        { key: '工号', title: '工号', width: 12 },
        { key: '姓名', title: '姓名', width: 10 },
        { key: '性别', title: '性别', width: 8 },
        { key: '角色', title: '角色', width: 12 },
        { key: '任教科目', title: '任教科目', width: 12 },
        { key: '负责班级', title: '负责班级', width: 20 },
        { key: '联系电话', title: '联系电话', width: 15 },
        { key: '邮箱', title: '邮箱', width: 20 },
        { key: '入职日期', title: '入职日期', width: 12 }
      ]

      exportToExcel(templateData, headers, '教师信息导入模板')
      ElMessage.success('教师模板下载成功')
    }

    // 导入
    const handleImport = () => {
      importDialog.visible = true
      importDialog.fileList = []
    }

    // 文件选择变化
    const handleFileChange = (file) => {
      // 使用 file 参数避免ESLint警告
      console.log('Selected file:', file.name)
      importDialog.fileList = [file]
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
        // 模拟导入教师数据
        const importedData = await simulateTeacherImport(file)
        
        if (importedData && importedData.length > 0) {
          // 验证导入的数据
          const validData = importedData.filter(item => 
            item.teacherId && item.name && item.role
          )
          
          if (validData.length === 0) {
            ElMessage.warning('导入的数据格式不正确，请检查文件内容')
            return
          }

          // 添加到教师列表
          teacherList.value.unshift(...validData)
          
          ElMessage.success(`成功导入 ${validData.length} 条教师数据`)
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

    // 模拟教师导入函数
    const simulateTeacherImport = (file) => {
      return new Promise((resolve) => {
        // 使用 file 参数避免ESLint警告
        console.log('Processing file:', file.name)
        // 模拟文件读取和处理
        setTimeout(() => {
          const mockImportedData = [
            {
              id: `teacher_import_${Date.now()}_1`,
              teacherId: 'T20240004',
              name: '赵老师',
              gender: 'F',
              role: 'subject_teacher',
              subject: '物理',
              className: '高一(3)班',
              contactPhone: '13800138004',
              email: 'zhao@school.com',
              hireDate: '2022-02-01',
              status: 'ACTIVE'
            }
          ]
          resolve(mockImportedData)
        }, 1000)
      })
    }

    // 导出
    const handleExport = () => {
      const exportData = tableData.value
      if (exportData.length === 0) {
        ElMessage.warning('没有数据可导出')
        return
      }

      const headers = [
        { key: 'teacherId', title: '工号', width: 12 },
        { key: 'name', title: '姓名', width: 10 },
        { key: 'gender', title: '性别', width: 8 },
        { key: 'role', title: '角色', width: 12 },
        { key: 'subject', title: '任教科目', width: 12 },
        { key: 'className', title: '负责班级', width: 15 },
        { key: 'contactPhone', title: '联系电话', width: 15 },
        { key: 'email', title: '邮箱', width: 20 },
        { key: 'hireDate', title: '入职日期', width: 12 },
        { key: 'status', title: '状态', width: 10 }
      ]

      exportToExcel(exportData, headers, '教师信息')
    }

    // 初始化加载
    onMounted(() => {
      loading.value = false
    })

    return {
      loading,
      teacherList,
      filteredTotal,
      uploadRef,
      searchForm,
      pagination,
      selectedTeachers,
      importLoading,
      formDialog,
      importDialog,
      filteredData,
      tableData,
      getRoleName,
      getRoleType,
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
.teacher-management {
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