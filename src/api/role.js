import request from '@/utils/request'

// 获取角色列表
export function getRoleList(params) {
  return request({
    url: '/api/roles',
    method: 'get',
    params
  })
}

// 获取角色详情
export function getRoleDetail(roleId) {
  return request({
    url: `/api/roles/${roleId}`,
    method: 'get'
  })
}

// 新增角色
export function createRole(data) {
  return request({
    url: '/api/roles',
    method: 'post',
    data
  })
}

// 更新角色
export function updateRole(roleId, data) {
  return request({
    url: `/api/roles/${roleId}`,
    method: 'put',
    data
  })
}

// 删除角色
export function deleteRole(roleId) {
  return request({
    url: `/api/roles/${roleId}`,
    method: 'delete'
  })
}

// 获取权限树
export function getPermissionTree() {
  return request({
    url: '/api/permissions/tree',
    method: 'get'
  })
}

// 模拟数据
const mockRoleData = [
  {
    id: '1',
    roleCode: 'admin',
    roleName: '系统管理员',
    description: '拥有系统所有权限',
    permissions: ['system:*', 'user:*', 'course:*', 'student:*', 'teacher:*'],
    status: 'ACTIVE',
    createTime: '2024-01-20 10:00:00',
    updateTime: '2024-01-20 10:00:00'
  },
  {
    id: '2',
    roleCode: 'teacher',
    roleName: '班主任',
    description: '班级管理和学生管理权限',
    permissions: ['student:read', 'student:update', 'course:read', 'class:*'],
    status: 'ACTIVE',
    createTime: '2024-01-20 10:00:00',
    updateTime: '2024-01-20 10:00:00'
  },
  {
    id: '3',
    roleCode: 'subject_teacher',
    roleName: '科任老师',
    description: '课程教学和成绩管理权限',
    permissions: ['course:read', 'course:update', 'score:*'],
    status: 'ACTIVE',
    createTime: '2024-01-20 10:00:00',
    updateTime: '2024-01-20 10:00:00'
  }
]

// 模拟权限树数据
const mockPermissionTree = [
  {
    id: 'system',
    name: '系统管理',
    children: [
      {
        id: 'system:user',
        name: '用户管理',
        children: [
          { id: 'user:create', name: '新增用户' },
          { id: 'user:read', name: '查看用户' },
          { id: 'user:update', name: '编辑用户' },
          { id: 'user:delete', name: '删除用户' }
        ]
      },
      {
        id: 'system:role',
        name: '角色管理',
        children: [
          { id: 'role:create', name: '新增角色' },
          { id: 'role:read', name: '查看角色' },
          { id: 'role:update', name: '编辑角色' },
          { id: 'role:delete', name: '删除角色' }
        ]
      }
    ]
  },
  {
    id: 'education',
    name: '教务管理',
    children: [
      {
        id: 'education:student',
        name: '学生管理',
        children: [
          { id: 'student:create', name: '新增学生' },
          { id: 'student:read', name: '查看学生' },
          { id: 'student:update', name: '编辑学生' },
          { id: 'student:delete', name: '删除学生' }
        ]
      },
      {
        id: 'education:teacher',
        name: '教师管理',
        children: [
          { id: 'teacher:create', name: '新增教师' },
          { id: 'teacher:read', name: '查看教师' },
          { id: 'teacher:update', name: '编辑教师' },
          { id: 'teacher:delete', name: '删除教师' }
        ]
      },
      {
        id: 'education:course',
        name: '课程管理',
        children: [
          { id: 'course:create', name: '新增课程' },
          { id: 'course:read', name: '查看课程' },
          { id: 'course:update', name: '编辑课程' },
          { id: 'course:delete', name: '删除课程' }
        ]
      }
    ]
  }
]


// 模拟API调用
export const mockRoleAPI = {
  // 日期格式化函数
  _formatDateTime(date = new Date()) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  },
  getRoleList(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const { page = 1, pageSize = 10, roleName } = params
        let data = [...mockRoleData]
        
        if (roleName) {
          data = data.filter(role => 
            role.roleName.includes(roleName) || role.roleCode.includes(roleName)
          )
        }
        
        const startIndex = (page - 1) * pageSize
        const endIndex = startIndex + pageSize
        const pageData = data.slice(startIndex, endIndex)
        
        resolve({
          data: pageData,
          total: data.length,
          page,
          pageSize
        })
      }, 500)
    })
  },

  createRole(data) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const now = this._formatDateTime() // 使用内部格式化函数
        const newRole = {
          ...data,
          id: Date.now().toString(),
          createTime: now,
          updateTime: now,
          status: 'ACTIVE'
        }
        mockRoleData.unshift(newRole)
        resolve(newRole)
      }, 500)
    })
  },

  updateRole(roleId, data) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = mockRoleData.findIndex(role => role.id === roleId)
        if (index !== -1) {
          mockRoleData[index] = {
            ...mockRoleData[index],
            ...data,
            updateTime: this._formatDateTime() // 使用内部格式化函数
          }
          resolve(mockRoleData[index])
        }
      }, 500)
    })
  },

  deleteRole(roleId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = mockRoleData.findIndex(role => role.id === roleId)
        if (index !== -1) {
          mockRoleData.splice(index, 1)
        }
        resolve({ success: true })
      }, 500)
    })
  },

  getPermissionTree() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockPermissionTree)
      }, 300)
    })
  }
}