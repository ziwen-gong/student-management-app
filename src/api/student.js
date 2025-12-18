import request from '@/utils/request'

export const studentApi = {
  // 获取学生列表
  getStudentList: (params) => {
    return request({
      url: '/students',
      method: 'get',
      params
    })
  },
  
  // 获取学生详情
  getStudentDetail: (id) => {
    return request({
      url: `/students/${id}`,
      method: 'get'
    })
  },
  
  // 新增学生
  createStudent: (data) => {
    return request({
      url: '/students',
      method: 'post',
      data
    })
  },
  
  // 更新学生信息
  updateStudent: (id, data) => {
    return request({
      url: `/students/${id}`,
      method: 'put',
      data
    })
  },
  
  // 删除学生
  deleteStudent: (id) => {
    return request({
      url: `/students/${id}`,
      method: 'delete'
    })
  },
  
  // 批量删除学生
  batchDeleteStudents: (ids) => {
    return request({
      url: '/students/batch',
      method: 'delete',
      data: { ids }
    })
  },
  
  // 导入学生
  importStudents: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request({
      url: '/students/import',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // 导出学生
  exportStudents: (params) => {
    return request({
      url: '/students/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  }
}