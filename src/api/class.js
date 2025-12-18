import request from '@/utils/request'

export const classApi = {
  // 获取班级列表
  getClassList: (params) => {
    return request({
      url: '/classes',
      method: 'get',
      params
    })
  },
  
  // 获取班级详情
  getClassDetail: (id) => {
    return request({
      url: `/classes/${id}`,
      method: 'get'
    })
  },
  
  // 新增班级
  createClass: (data) => {
    return request({
      url: '/classes',
      method: 'post',
      data
    })
  },
  
  // 更新班级信息
  updateClass: (id, data) => {
    return request({
      url: `/classes/${id}`,
      method: 'put',
      data
    })
  },
  
  // 删除班级
  deleteClass: (id) => {
    return request({
      url: `/classes/${id}`,
      method: 'delete'
    })
  },
  
  // 批量删除班级
  batchDeleteClasses: (ids) => {
    return request({
      url: '/classes/batch',
      method: 'delete',
      data: { ids }
    })
  },
  
  // 导入班级
  importClasses: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request({
      url: '/classes/import',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // 导出班级
  exportClasses: (params) => {
    return request({
      url: '/classes/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  }
}

// 模拟数据
const mockClassData = [
  {
    id: '1',
    classCode: 'G1C001',
    className: '高一(1)班',
    grade: '高一',
    classTeacherId: '1',
    classTeacherName: '张老师',
    studentCount: 45,
    maxStudents: 50,
    classroom: '教学楼A-301',
    semester: '2024-2025-1',
    description: '重点班',
    status: 'ACTIVE',
    createTime: '2024-01-20 10:00:00',
    updateTime: '2024-01-20 10:00:00'
  },
  {
    id: '2',
    classCode: 'G1C002',
    className: '高一(2)班',
    grade: '高一',
    classTeacherId: '2',
    classTeacherName: '李老师',
    studentCount: 48,
    maxStudents: 50,
    classroom: '教学楼A-302',
    semester: '2024-2025-1',
    description: '普通班',
    status: 'ACTIVE',
    createTime: '2024-01-20 10:00:00',
    updateTime: '2024-01-20 10:00:00'
  },
  {
    id: '3',
    classCode: 'G1C003',
    className: '高一(3)班',
    grade: '高一',
    classTeacherId: '3',
    classTeacherName: '王老师',
    studentCount: 42,
    maxStudents: 50,
    classroom: '教学楼A-303',
    semester: '2024-2025-1',
    description: '实验班',
    status: 'ACTIVE',
    createTime: '2024-01-20 10:00:00',
    updateTime: '2024-01-20 10:00:00'
  }
]

// 模拟API调用
export const mockClassAPI = {
  getClassList(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const { page = 1, pageSize = 10, className, grade } = params
        let data = [...mockClassData]
        
        if (className) {
          data = data.filter(cls => cls.className.includes(className))
        }
        
        if (grade) {
          data = data.filter(cls => cls.grade === grade)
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

  createClass(data) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newClass = {
          ...data,
          id: Date.now().toString(),
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString(),
          status: 'ACTIVE'
        }
        mockClassData.unshift(newClass)
        resolve(newClass)
      }, 500)
    })
  },

  updateClass(classId, data) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = mockClassData.findIndex(cls => cls.id === classId)
        if (index !== -1) {
          mockClassData[index] = {
            ...mockClassData[index],
            ...data,
            updateTime: new Date().toISOString()
          }
          resolve(mockClassData[index])
        }
      }, 500)
    })
  },

  deleteClass(classId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = mockClassData.findIndex(cls => cls.id === classId)
        if (index !== -1) {
          mockClassData.splice(index, 1)
        }
        resolve({ success: true })
      }, 500)
    })
  }
}