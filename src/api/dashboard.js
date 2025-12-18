import request from '@/utils/request'

export const dashboardApi = {
  // 获取统计概览数据
  getStatistics: () => {
    return request({
      url: '/dashboard/statistics',
      method: 'get'
    })
  },
  
  // 获取最近活动记录
  getRecentActivities: (params = { limit: 10 }) => {
    return request({
      url: '/dashboard/activities',
      method: 'get',
      params
    })
  },
  
  // 获取学生人数趋势数据
  getStudentTrend: (params = { days: 30 }) => {
    return request({
      url: '/dashboard/student-trend',
      method: 'get',
      params
    })
  },
  
  // 获取课程分布数据
  getCourseDistribution: () => {
    return request({
      url: '/dashboard/course-distribution',
      method: 'get'
    })
  },
  
  // 获取教师科目分布
  getTeacherSubjectDistribution: () => {
    return request({
      url: '/dashboard/teacher-subject-distribution',
      method: 'get'
    })
  },
  
  // 获取班级人数统计
  getClassStatistics: () => {
    return request({
      url: '/dashboard/class-statistics',
      method: 'get'
    })
  }
}