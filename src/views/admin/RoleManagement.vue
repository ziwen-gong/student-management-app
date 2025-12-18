<template>
  <div class="role-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>角色管理</span>
          <div>
            <el-button type="primary" @click="handleCreate">
              <el-icon><Plus /></el-icon>
              新增角色
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <el-form :model="searchForm" inline>
        <el-form-item label="角色名称">
          <el-input
            v-model="searchForm.roleName"
            placeholder="请输入角色名称或代码"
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
            <el-option label="启用" value="ACTIVE" />
            <el-option label="禁用" value="INACTIVE" />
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

      <!-- 角色列表 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="roleCode" label="角色代码" width="120" />
        <el-table-column prop="roleName" label="角色名称" width="150" />
        <el-table-column prop="description" label="角色描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="permissionsCount" label="权限数量" width="100">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.permissions.length }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'ACTIVE' ? 'success' : 'danger'">
              {{ scope.row.status === 'ACTIVE' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column prop="updateTime" label="更新时间" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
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
              @click="handleViewPermissions(scope.row)"
            >
              权限详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <div class="batch-actions" v-if="selectedRoles.length > 0">
          <span>已选择 {{ selectedRoles.length }} 项</span>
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

    <!-- 角色表单对话框 -->
    <RoleFormDialog
      v-model="formDialog.visible"
      :data="formDialog.data"
      :mode="formDialog.mode"
      @success="handleFormSuccess"
    />

    <!-- 权限详情对话框 -->
    <el-dialog
      v-model="permissionDialog.visible"
      :title="permissionDialog.title"
      width="600px"
    >
      <div class="permission-detail">
        <el-tag
          v-for="permission in permissionDialog.permissions"
          :key="permission"
          type="info"
          style="margin: 4px"
        >
          {{ getPermissionName(permission) }}
        </el-tag>
      </div>
      <template #footer>
        <el-button @click="permissionDialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import RoleFormDialog from './components/RoleFormDialog.vue'
import { mockRoleAPI } from '@/api/role'

// 导入图标组件
import { Search, Refresh, Plus } from '@element-plus/icons-vue'

export default {
  name: 'RoleManagement',
  components: {
    RoleFormDialog,
    Search,
    Refresh,
    Plus
  },
  setup() {
    // 响应式数据
    const loading = ref(false)
    const roleList = ref([])
    const filteredTotal = ref(0)

    // 搜索表单
    const searchForm = reactive({
      roleName: '',
      status: ''
    })

    // 分页
    const pagination = reactive({
      currentPage: 1,
      pageSize: 10
    })

    // 选中的角色
    const selectedRoles = ref([])

    // 表单对话框
    const formDialog = reactive({
      visible: false,
      data: null,
      mode: 'create'
    })

    // 权限详情对话框
    const permissionDialog = reactive({
      visible: false,
      title: '',
      permissions: []
    })

    // 权限名称映射
    const permissionNameMap = {
      'system:*': '系统管理-所有权限',
      'user:*': '用户管理-所有权限',
      'course:*': '课程管理-所有权限',
      'student:*': '学生管理-所有权限',
      'teacher:*': '教师管理-所有权限',
      'class:*': '班级管理-所有权限',
      'score:*': '成绩管理-所有权限',
      'user:create': '用户管理-新增',
      'user:read': '用户管理-查看',
      'user:update': '用户管理-编辑',
      'user:delete': '用户管理-删除',
      'role:create': '角色管理-新增',
      'role:read': '角色管理-查看',
      'role:update': '角色管理-编辑',
      'role:delete': '角色管理-删除',
      'student:create': '学生管理-新增',
      'student:read': '学生管理-查看',
      'student:update': '学生管理-编辑',
      'student:delete': '学生管理-删除',
      'teacher:create': '教师管理-新增',
      'teacher:read': '教师管理-查看',
      'teacher:update': '教师管理-编辑',
      'teacher:delete': '教师管理-删除',
      'course:create': '课程管理-新增',
      'course:read': '课程管理-查看',
      'course:update': '课程管理-编辑',
      'course:delete': '课程管理-删除'
    }

    // 计算过滤后的数据
    const filteredData = computed(() => {
      let result = [...roleList.value]
      
      // 搜索过滤
      if (searchForm.roleName) {
        result = result.filter(role => 
          role.roleName.includes(searchForm.roleName) || 
          role.roleCode.includes(searchForm.roleName)
        )
      }
      
      if (searchForm.status) {
        result = result.filter(role => role.status === searchForm.status)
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

    // 获取权限名称
    const getPermissionName = (permissionCode) => {
      return permissionNameMap[permissionCode] || permissionCode
    }

    // 加载角色列表
    const loadRoleList = async () => {
      loading.value = true
      try {
        const params = {
          page: pagination.currentPage,
          pageSize: pagination.pageSize,
          roleName: searchForm.roleName
        }
        const response = await mockRoleAPI.getRoleList(params)
        roleList.value = response.data
        filteredTotal.value = response.total
      } catch (error) {
        ElMessage.error('加载角色列表失败')
      } finally {
        loading.value = false
      }
    }

    // 搜索
    const handleSearch = () => {
      pagination.currentPage = 1
      loadRoleList()
    }

    // 重置搜索
    const handleReset = () => {
      Object.assign(searchForm, {
        roleName: '',
        status: ''
      })
      pagination.currentPage = 1
      loadRoleList()
    }

    // 新增角色
    const handleCreate = () => {
      formDialog.visible = true
      formDialog.data = null
      formDialog.mode = 'create'
    }

    // 编辑角色
    const handleEdit = (role) => {
      formDialog.visible = true
      formDialog.data = { ...role }
      formDialog.mode = 'edit'
    }

    // 删除角色
    const handleDelete = async (id) => {
      try {
        await ElMessageBox.confirm('确定要删除该角色吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await mockRoleAPI.deleteRole(id)
        await loadRoleList()
        ElMessage.success('删除角色成功')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('删除角色失败')
        }
      }
    }

    // 批量删除
    const handleBatchDelete = async () => {
      if (selectedRoles.value.length === 0) {
        ElMessage.warning('请先选择要删除的角色')
        return
      }
      
      try {
        await ElMessageBox.confirm(`确定要删除选中的 ${selectedRoles.value.length} 个角色吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const deletePromises = selectedRoles.value.map(role => 
          mockRoleAPI.deleteRole(role.id)
        )
        await Promise.all(deletePromises)
        selectedRoles.value = []
        await loadRoleList()
        ElMessage.success(`成功删除 ${deletePromises.length} 个角色`)
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('批量删除失败')
        }
      }
    }

    // 查看权限详情
    const handleViewPermissions = (role) => {
      permissionDialog.visible = true
      permissionDialog.title = `${role.roleName} - 权限详情`
      permissionDialog.permissions = role.permissions
    }

    // 选择变化
    const handleSelectionChange = (selection) => {
      selectedRoles.value = selection
    }

    // 分页大小变化
    const handleSizeChange = (size) => {
      pagination.pageSize = size
      pagination.currentPage = 1
      loadRoleList()
    }

    // 页码变化
    const handleCurrentChange = (page) => {
      pagination.currentPage = page
      loadRoleList()
    }

    // 表单提交成功
    const handleFormSuccess = () => {
      loadRoleList()
    }

    // 初始化加载
    onMounted(() => {
      loadRoleList()
    })

    return {
      loading,
      roleList,
      filteredTotal,
      searchForm,
      pagination,
      selectedRoles,
      formDialog,
      permissionDialog,
      tableData,
      getPermissionName,
      handleSearch,
      handleReset,
      handleCreate,
      handleEdit,
      handleDelete,
      handleBatchDelete,
      handleViewPermissions,
      handleSelectionChange,
      handleSizeChange,
      handleCurrentChange,
      handleFormSuccess
    }
  }
}
</script>

<style scoped>
.role-management {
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

.permission-detail {
  max-height: 300px;
  overflow-y: auto;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}
</style>