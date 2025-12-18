import request from '@/utils/request'

export const attendanceApi = {
  // 获取今日考勤列表
  getTodayAttendance: (params) => {
    return request({
      url: '/attendance/today',
      method: 'get',
      params
    })
  },
  
  // 获取考勤统计（按日期范围）
  getAttendanceStats: (params) => {
    return request({
      url: '/attendance/stats',
      method: 'get',
      params
    })
  },
  
  // 登记考勤（单个）
  recordAttendance: (data) => {
    return request({
      url: '/attendance/record',
      method: 'post',
      data
    })
  },
  
  // 批量登记考勤
  batchRecordAttendance: (data) => {
    return request({
      url: '/attendance/batch-record',
      method: 'post',
      data
    })
  },
  
  // 获取考勤详情
  getAttendanceDetail: (id) => {
    return request({
      url: `/attendance/${id}`,
      method: 'get'
    })
  },
  
  // 更新考勤记录
  updateAttendance: (id, data) => {
    return request({
      url: `/attendance/${id}`,
      method: 'put',
      data
    })
  },
  
  // 删除考勤记录
  deleteAttendance: (id) => {
    return request({
      url: `/attendance/${id}`,
      method: 'delete'
    })
  },

  // ==================== 请假管理 ====================
  
  // 获取请假申请列表
  getLeaveApplications: (params) => {
    return request({
      url: '/leave/applications',
      method: 'get',
      params
    })
  },
  
  // 获取请假详情
  getLeaveDetail: (id) => {
    return request({
      url: `/leave/${id}`,
      method: 'get'
    })
  },
  
  // 审批请假申请
  approveLeave: (id, data) => {
    return request({
      url: `/leave/${id}/approve`,
      method: 'put',
      data
    })
  },
  
  // 拒绝请假申请
  rejectLeave: (id, reason) => {
    return request({
      url: `/leave/${id}/reject`,
      method: 'put',
      data: { reason }
    })
  },
  
  // 添加请假备注
  addLeaveRemark: (id, remark) => {
    return request({
      url: `/leave/${id}/remark`,
      method: 'post',
      data: { remark }
    })
  },

  // ==================== 导出功能 ====================
  
  // 导出考勤报表
  exportAttendanceReport: (params) => {
    return request({
      url: '/attendance/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  },
  
  // 导出请假记录
  exportLeaveRecords: (params) => {
    return request({
      url: '/leave/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  }
}