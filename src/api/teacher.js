import request from '@/utils/request'

export const teacherApi = {
  // 获取教师列表
  getTeacherList: (params) => {
    return request({
      url: '/teachers',
      method: 'get',
      params
    })
  },
  
  // 获取教师详情
  getTeacherDetail: (id) => {
    return request({
      url: `/teachers/${id}`,
      method: 'get'
    })
  },
  
  // 新增教师
  createTeacher: (data) => {
    return request({
      url: '/teachers',
      method: 'post',
      data
    })
  },
  
  // 更新教师信息
  updateTeacher: (id, data) => {
    return request({
      url: `/teachers/${id}`,
      method: 'put',
      data
    })
  },
  
  // 删除教师
  deleteTeacher: (id) => {
    return request({
      url: `/teachers/${id}`,
      method: 'delete'
    })
  },
  
  // 批量删除教师
  batchDeleteTeachers: (ids) => {
    return request({
      url: '/teachers/batch',
      method: 'delete',
      data: { ids }
    })
  },
  
  // 导入教师
  importTeachers: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request({
      url: '/teachers/import',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // 导出教师
  exportTeachers: (params) => {
    return request({
      url: '/teachers/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  },

// ==================== 班主任特有API ====================
  
  // 获取班主任所管班级的学生列表
  getClassStudents: (params) => {
    return request({
      url: '/teacher/class-students',
      method: 'get',
      params
    })
  },
  
  // 获取班级基本信息
  getClassInfo: () => {
    return request({
      url: '/teacher/class-info',
      method: 'get'
    })
  },
  
  // 更新学生基本信息（班主任有限权限）
  updateStudentInfo: (id, data) => {
    return request({
      url: `/teacher/students/${id}`,
      method: 'put',
      data
    })
  },
  
  // 获取学生详情（包含班主任关注的信息）
  getStudentDetail: (id) => {
    return request({
      url: `/teacher/students/${id}`,
      method: 'get'
    })
  },
  
  // 导出班级学生数据
  exportClassStudents: (classId) => {
    return request({
      url: `/teacher/class-students/export/${classId}`,
      method: 'get',
      responseType: 'blob'
    })
  },
  
  // 联系家长（记录沟通记录）
  contactParent: (data) => {
    return request({
      url: '/teacher/contact-parent',
      method: 'post',
      data
    })
  },
  // ==================== 班主任考勤相关API ====================

  // 获取班主任班级的考勤统计
  getClassAttendanceStats: (classId, params) => {
    return request({
      url: `/teacher/classes/${classId}/attendance/stats`,
      method: 'get',
      params
    })
  },

  // 获取班主任班级的今日考勤情况
  getClassTodayAttendance: (classId) => {
    return request({
      url: `/teacher/classes/${classId}/attendance/today`,
      method: 'get'
    })
  },

  // 为班主任班级快速登记考勤
  recordClassAttendance: (classId, data) => {
    return request({
      url: `/teacher/classes/${classId}/attendance/quick-record`,
      method: 'post',
      data
    })
  },

  // 获取班主任班级的请假审批列表
  getClassLeaveApplications: (classId, params) => {
    return request({
      url: `/teacher/classes/${classId}/leave-applications`,
      method: 'get',
      params
    })
  },

  // 获取考勤异常学生列表
  getAttendanceAlerts: (classId) => {
    return request({
      url: `/teacher/classes/${classId}/attendance-alerts`,
      method: 'get'
    })
  },
  // ==================== 班主任成绩相关API ====================

  // 获取班主任班级的成绩列表
  getClassScores: (classId, params) => {
    return request({
      url: `/teacher/classes/${classId}/scores`,
      method: 'get',
      params
    })
  },

  // 获取班主任班级的成绩统计
  getClassScoreStatistics: (classId, params) => {
    return request({
      url: `/teacher/classes/${classId}/scores/statistics`,
      method: 'get',
      params
    })
  },

  // 为班主任班级录入成绩
  recordClassScore: (classId, data) => {
    return request({
      url: `/teacher/classes/${classId}/scores`,
      method: 'post',
      data
    })
  },

  // 批量录入班级成绩
  batchRecordClassScores: (classId, data) => {
    return request({
      url: `/teacher/classes/${classId}/scores/batch`,
      method: 'post',
      data
    })
  },

  // 获取成绩预警学生
  getScoreAlertStudents: (classId) => {
    return request({
      url: `/teacher/classes/${classId}/score-alerts`,
      method: 'get'
    })
  },

  // 获取学生成绩进步情况
  getStudentProgress: (studentId) => {
    return request({
      url: `/teacher/students/${studentId}/progress`,
      method: 'get'
    })
  },

  // 获取班级成绩对比
  getClassScoreComparison: (classId, params) => {
    return request({
      url: `/teacher/classes/${classId}/comparison`,
      method: 'get',
      params
    })
  }
}