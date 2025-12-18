<template>
  <div class="class-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>班级管理</span>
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
              新增班级
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <el-form :model="searchForm" inline>
        <el-form-item label="班级名称">
          <el-input
            v-model="searchForm.className"
            placeholder="请输入班级名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="年级">
          <el-select
            v-model="searchForm.grade"
            placeholder="请选择年级"
            clearable
            style="width: 120px"
          >
            <el-option label="高一" value="高一" />
            <el-option label="高二" value="高二" />
            <el-option label="高三" value="高三" />
          </el-select>
        </el-form-item>
        <el-form-item label="班主任">
          <el-select
            v-model="searchForm.classTeacherId"
            placeholder="请选择班主任"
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

      <!-- 班级列表 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="classCode" label="班级代码" width="120" />
        <el-table-column prop="className" label="班级名称" width="120" />
        <el-table-column prop="grade" label="年级" width="80" />
        <el-table-column prop="classTeacherName" label="班主任" width="120" />
        <el-table-column prop="studentCount" label="学生人数" width="100">
          <template #default="scope">
            <el-tag :type="getStudentCountType(scope.row.studentCount, scope.row.maxStudents)">
              {{ scope.row.studentCount }}/{{ scope.row.maxStudents }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="classroom" label="教室位置" width="150" />
        <el-table-column prop="semester" label="学期" width="120">
          <template #default="scope">
            <el-tag type="info">
              {{ scope.row.semester }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="班级描述" min-width="150" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'ACTIVE' ? 'success' : 'danger'">
              {{ scope.row.status === 'ACTIVE' ? '启用' : '停用' }}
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
            <el-button
              type="info"
              link
              size="small"
              @click="handleViewStudents(scope.row)"
            >
              学生名单
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <div class="batch-actions" v-if="selectedClasses.length > 0">
          <span>已选择 {{ selectedClasses.length }} 项</span>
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

    <!-- 班级表单对话框 -->
    <ClassFormDialog
      v-model="formDialog.visible"
      :data="formDialog.data"
      :mode="formDialog.mode"
      @success="handleFormSuccess"
    />

    <!-- 学生名单对话框 -->
    <el-dialog
      v-model="studentDialog.visible"
      :title="studentDialog.title"
      width="800px"
    >
      <el-table :data="studentDialog.students" style="width: 100%">
        <el-table-column prop="studentId" label="学号" width="120" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="scope">
            {{ scope.row.gender === 'M' ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="contactPhone" label="联系电话" width="130" />
        <el-table-column prop="enrollmentDate" label="入学日期" width="120" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'ACTIVE' ? 'success' : 'danger'">
              {{ scope.row.status === 'ACTIVE' ? '在读' : '离校' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      
      <template #footer>
        <el-button @click="studentDialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 导入对话框 -->
    <el-dialog
      v-model="importDialog.visible"
      title="导入班级数据"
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
import ClassFormDialog from './components/ClassFormDialog.vue'
import { exportToExcel } from '@/utils/excel'
import { mockClassAPI } from '@/api/class'

// 导入图标组件
import { Search, Refresh, Plus, Upload, Download } from '@element-plus/icons-vue'

export default {
  name: 'ClassManagement',
  components: {
    ClassFormDialog,
    Search,
    Refresh,
    Plus,
    Upload,
    Download
  },
  setup() {
    // 响应式数据
    const loading = ref(false)
    const classList = ref([])
    const filteredTotal = ref(0)
    const uploadRef = ref()

    // 搜索表单
    const searchForm = reactive({
      className: '',
      grade: '',
      classTeacherId: ''
    })

    // 分页
    const pagination = reactive({
      currentPage: 1,
      pageSize: 10
    })

    // 选中的班级
    const selectedClasses = ref([])
    const importLoading = ref(false)

    // 表单对话框
    const formDialog = reactive({
      visible: false,
      data: null,
      mode: 'create'
    })

    // 学生名单对话框
    const studentDialog = reactive({
      visible: false,
      title: '',
      students: []
    })

    // 导入对话框
    const importDialog = reactive({
      visible: false,
      fileList: [],
      importing: false
    })

    // 计算过滤后的数据
    const filteredData = computed(() => {
      let result = [...classList.value]
      
      // 搜索过滤
      if (searchForm.className) {
        result = result.filter(cls => 
          cls.className.includes(searchForm.className)
        )
      }
      
      if (searchForm.grade) {
        result = result.filter(cls => cls.grade === searchForm.grade)
      }
      
      if (searchForm.classTeacherId) {
        result = result.filter(cls => 
          cls.classTeacherId === searchForm.classTeacherId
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

    // 获取学生人数标签类型
    const getStudentCountType = (current, max) => {
      const ratio = current / max
      if (ratio >= 0.9) return 'danger'
      if (ratio >= 0.8) return 'warning'
      return 'success'
    }

    // 加载班级列表
    const loadClassList = async () => {
      loading.value = true
      try {
        const params = {
          page: pagination.currentPage,
          pageSize: pagination.pageSize,
          className: searchForm.className,
          grade: searchForm.grade
        }
        const response = await mockClassAPI.getClassList(params)
        classList.value = response.data
        filteredTotal.value = response.total
      } catch (error) {
        ElMessage.error('加载班级列表失败')
      } finally {
        loading.value = false
      }
    }

    // 搜索
    const handleSearch = () => {
      pagination.currentPage = 1
      loadClassList()
    }

    // 重置搜索
    const handleReset = () => {
      Object.assign(searchForm, {
        className: '',
        grade: '',
        classTeacherId: ''
      })
      pagination.currentPage = 1
      loadClassList()
    }

    // 新增班级
    const handleCreate = () => {
      formDialog.visible = true
      formDialog.data = null
      formDialog.mode = 'create'
    }

    // 编辑班级
    const handleEdit = (classData) => {
      formDialog.visible = true
      formDialog.data = { ...classData }
      formDialog.mode = 'edit'
    }

    // 删除班级
    const handleDelete = async (id) => {
      try {
        await ElMessageBox.confirm('确定要删除该班级吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await mockClassAPI.deleteClass(id)
        await loadClassList()
        ElMessage.success('删除班级成功')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('删除班级失败')
        }
      }
    }

    // 批量删除
    const handleBatchDelete = async () => {
      if (selectedClasses.value.length === 0) {
        ElMessage.warning('请先选择要删除的班级')
        return
      }
      
      try {
        await ElMessageBox.confirm(`确定要删除选中的 ${selectedClasses.value.length} 个班级吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const deletePromises = selectedClasses.value.map(cls => 
          mockClassAPI.deleteClass(cls.id)
        )
        await Promise.all(deletePromises)
        selectedClasses.value = []
        await loadClassList()
        ElMessage.success(`成功删除 ${deletePromises.length} 个班级`)
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('批量删除失败')
        }
      }
    }

    // 查看学生名单
    const handleViewStudents = (classData) => {
      // 模拟该班级的学生数据
      const mockStudents = [
        {
          id: '1',
          studentId: '20240001',
          name: '张三',
          gender: 'M',
          contactPhone: '13800138001',
          enrollmentDate: '2024-09-01',
          status: 'ACTIVE'
        },
        {
          id: '2',
          studentId: '20240002',
          name: '李四',
          gender: 'F',
          contactPhone: '13800138002',
          enrollmentDate: '2024-09-01',
          status: 'ACTIVE'
        },
        {
          id: '3',
          studentId: '20240003',
          name: '王五',
          gender: 'M',
          contactPhone: '13800138003',
          enrollmentDate: '2024-09-01',
          status: 'ACTIVE'
        }
      ]
      
      studentDialog.visible = true
      studentDialog.title = `${classData.className} - 学生名单`
      studentDialog.students = mockStudents
    }

    // 选择变化
    const handleSelectionChange = (selection) => {
      selectedClasses.value = selection
    }

    // 分页大小变化
    const handleSizeChange = (size) => {
      pagination.pageSize = size
      pagination.currentPage = 1
      loadClassList()
    }

    // 页码变化
    const handleCurrentChange = (page) => {
      pagination.currentPage = page
      loadClassList()
    }

    // 表单提交成功
    const handleFormSuccess = () => {
      loadClassList()
    }

    // 下载模板
    const handleDownloadTemplate = () => {
      const templateData = [
        ['班级代码', '班级名称', '年级', '班主任', '最大人数', '教室位置', '学期', '班级描述'],
        ['G1C001', '高一(1)班', '高一', '张老师', '50', '教学楼A-301', '2024-2025-1', '重点班'],
        ['G1C002', '高一(2)班', '高一', '李老师', '50', '教学楼A-302', '2024-2025-1', '普通班']
      ]
      
      const headers = [
        { key: '班级代码', title: '班级代码', width: 12 },
        { key: '班级名称', title: '班级名称', width: 12 },
        { key: '年级', title: '年级', width: 8 },
        { key: '班主任', title: '班主任', width: 10 },
        { key: '最大人数', title: '最大人数', width: 10 },
        { key: '教室位置', title: '教室位置', width: 15 },
        { key: '学期', title: '学期', width: 12 },
        { key: '班级描述', title: '班级描述', width: 20 }
      ]

      exportToExcel(templateData, headers, '班级信息导入模板')
      ElMessage.success('班级模板下载成功')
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

    // 模拟班级导入函数
    const simulateClassImport = (file) => {
      return new Promise((resolve) => {
        // 使用 file 参数避免ESLint警告
        console.log('Processing file:', file.name)
        // 模拟文件读取和处理
        setTimeout(() => {
          const mockImportedData = [
            {
              id: `class_import_${Date.now()}_1`,
              classCode: 'G1C004',
              className: '高一(4)班',
              grade: '高一',
              classTeacherId: '4',
              classTeacherName: '赵老师',
              studentCount: 0,
              maxStudents: 50,
              classroom: '教学楼A-304',
              semester: '2024-2025-1',
              description: '新开班',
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
        // 模拟导入班级数据
        const importedData = await simulateClassImport(file)
        
        if (importedData && importedData.length > 0) {
          // 验证导入的数据
          const validData = importedData.filter(item => 
            item.classCode && item.className && item.grade
          )
          
          if (validData.length === 0) {
            ElMessage.warning('导入的数据格式不正确，请检查文件内容')
            return
          }

          // 添加到班级列表
          classList.value.unshift(...validData)
          
          ElMessage.success(`成功导入 ${validData.length} 条班级数据`)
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
        { key: 'classCode', title: '班级代码', width: 12 },
        { key: 'className', title: '班级名称', width: 12 },
        { key: 'grade', title: '年级', width: 8 },
        { key: 'classTeacherName', title: '班主任', width: 10 },
        { key: 'studentCount', title: '学生人数', width: 10 },
        { key: 'maxStudents', title: '最大人数', width: 10 },
        { key: 'classroom', title: '教室位置', width: 15 },
        { key: 'semester', title: '学期', width: 12 },
        { key: 'description', title: '班级描述', width: 20 },
        { key: 'status', title: '状态', width: 10 }
      ]

      exportToExcel(exportData, headers, '班级信息')
    }

    // 初始化加载
    onMounted(() => {
      loadClassList()
    })

    return {
      loading,
      classList,
      filteredTotal,
      uploadRef,
      searchForm,
      pagination,
      selectedClasses,
      importLoading,
      formDialog,
      studentDialog,
      importDialog,
      tableData,
      getStudentCountType,
      handleSearch,
      handleReset,
      handleCreate,
      handleEdit,
      handleDelete,
      handleBatchDelete,
      handleViewStudents,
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
.class-management {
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