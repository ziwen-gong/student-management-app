import request from '@/utils/request'

export const scoreApi = {
  // ==================== 成绩管理 ====================
  
  // 获取成绩列表
  getScores: (params) => {
    return request({
      url: '/scores',
      method: 'get',
      params
    })
  },
  
  // 获取学生成绩详情
  getStudentScoreDetail: (studentId, params) => {
    return request({
      url: `/students/${studentId}/scores`,
      method: 'get',
      params
    })
  },
  
  // 获取班级成绩统计
  getClassScoreStats: (classId, params) => {
    return request({
      url: `/classes/${classId}/scores/stats`,
      method: 'get',
      params
    })
  },
  
  // 获取课程成绩统计
  getCourseScoreStats: (courseId, params) => {
    return request({
      url: `/courses/${courseId}/scores/stats`,
      method: 'get',
      params
    })
  },
  
  // 录入成绩
  recordScore: (data) => {
    return request({
      url: '/scores',
      method: 'post',
      data
    })
  },
  
  // 批量录入成绩
  batchRecordScores: (data) => {
    return request({
      url: '/scores/batch',
      method: 'post',
      data
    })
  },
  
  // 更新成绩
  updateScore: (id, data) => {
    return request({
      url: `/scores/${id}`,
      method: 'put',
      data
    })
  },
  
  // 删除成绩
  deleteScore: (id) => {
    return request({
      url: `/scores/${id}`,
      method: 'delete'
    })
  },
  
  // 获取成绩详情
  getScoreDetail: (id) => {
    return request({
      url: `/scores/${id}`,
      method: 'get'
    })
  },

  // ==================== 成绩分析 ====================
  
  // 获取成绩分布
  getScoreDistribution: (params) => {
    return request({
      url: '/scores/distribution',
      method: 'get',
      params
    })
  },
  
  // 获取成绩趋势
  getScoreTrend: (params) => {
    return request({
      url: '/scores/trend',
      method: 'get',
      params
    })
  },
  
  // 获取学生成绩对比
  getScoreComparison: (params) => {
    return request({
      url: '/scores/comparison',
      method: 'get',
      params
    })
  },
  
  // 获取成绩预警
  getScoreAlerts: (params) => {
    return request({
      url: '/scores/alerts',
      method: 'get',
      params
    })
  },

  // ==================== 成绩单 ====================
  
  // 生成学生成绩单
  generateStudentReport: (studentId, params) => {
    return request({
      url: `/students/${studentId}/report`,
      method: 'get',
      params,
      responseType: 'blob'
    })
  },
  
  // 生成班级成绩单
  generateClassReport: (classId, params) => {
    return request({
      url: `/classes/${classId}/report`,
      method: 'get',
      params,
      responseType: 'blob'
    })
  },
  
  // 获取成绩单模板
  getReportTemplate: () => {
    return request({
      url: '/reports/template',
      method: 'get'
    })
  },

  // ==================== 导入导出 ====================
  
  // 导出成绩数据
  exportScores: (params) => {
    return request({
      url: '/scores/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  },
  
  // 导入成绩数据
  importScores: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request({
      url: '/scores/import',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // 下载成绩导入模板
  downloadScoreTemplate: () => {
    return request({
      url: '/scores/template',
      method: 'get',
      responseType: 'blob'
    })
  }
}