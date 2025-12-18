import request from '@/utils/request'

export const courseApi = {
  // 获取课程列表
  getCourseList: (params) => {
    return request({
      url: '/courses',
      method: 'get',
      params
    })
  },
  
  // 获取课程详情
  getCourseDetail: (id) => {
    return request({
      url: `/courses/${id}`,
      method: 'get'
    })
  },
  
  // 新增课程
  createCourse: (data) => {
    return request({
      url: '/courses',
      method: 'post',
      data
    })
  },
  
  // 更新课程信息
  updateCourse: (id, data) => {
    return request({
      url: `/courses/${id}`,
      method: 'put',
      data
    })
  },
  
  // 删除课程
  deleteCourse: (id) => {
    return request({
      url: `/courses/${id}`,
      method: 'delete'
    })
  },
  
  // 批量删除课程
  batchDeleteCourses: (ids) => {
    return request({
      url: '/courses/batch',
      method: 'delete',
      data: { ids }
    })
  },
  
  // 导入课程
  importCourses: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request({
      url: '/courses/import',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // 导出课程
  exportCourses: (params) => {
    return request({
      url: '/courses/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  },
  
  // 获取教师列表（用于课程关联）
  getTeacherOptions: () => {
    return request({
      url: '/teachers/options',
      method: 'get'
    })
  },
  
  // 获取班级列表（用于课程关联）
  getClassOptions: () => {
    return request({
      url: '/classes/options',
      method: 'get'
    })
  }
}