import request from '@/utils/request'

export const rewardsPunishmentsApi = {
  // ==================== 奖励管理 ====================
  
  // 获取奖励列表
  getRewards: (params) => {
    return request({
      url: '/rewards',
      method: 'get',
      params
    })
  },
  
  // 创建奖励记录
  createReward: (data) => {
    return request({
      url: '/rewards',
      method: 'post',
      data
    })
  },
  
  // 更新奖励记录
  updateReward: (id, data) => {
    return request({
      url: `/rewards/${id}`,
      method: 'put',
      data
    })
  },
  
  // 删除奖励记录
  deleteReward: (id) => {
    return request({
      url: `/rewards/${id}`,
      method: 'delete'
    })
  },
  
  // 获取奖励详情
  getRewardDetail: (id) => {
    return request({
      url: `/rewards/${id}`,
      method: 'get'
    })
  },
  
  // 批量审批奖励
  batchApproveRewards: (data) => {
    return request({
      url: '/rewards/batch-approve',
      method: 'post',
      data
    })
  },

  // ==================== 处分管理 ====================
  
  // 获取处分列表
  getPunishments: (params) => {
    return request({
      url: '/punishments',
      method: 'get',
      params
    })
  },
  
  // 创建处分记录
  createPunishment: (data) => {
    return request({
      url: '/punishments',
      method: 'post',
      data
    })
  },
  
  // 更新处分记录
  updatePunishment: (id, data) => {
    return request({
      url: `/punishments/${id}`,
      method: 'put',
      data
    })
  },
  
  // 删除处分记录
  deletePunishment: (id) => {
    return request({
      url: `/punishments/${id}`,
      method: 'delete'
    })
  },
  
  // 获取处分详情
  getPunishmentDetail: (id) => {
    return request({
      url: `/punishments/${id}`,
      method: 'get'
    })
  },
  
  // 处分撤销申请
  revokePunishment: (id, data) => {
    return request({
      url: `/punishments/${id}/revoke`,
      method: 'post',
      data
    })
  },
  
  // 批量审批处分
  batchApprovePunishments: (data) => {
    return request({
      url: '/punishments/batch-approve',
      method: 'post',
      data
    })
  },

  // ==================== 德育分管理 ====================
  
  // 获取德育分记录
  getMoralPoints: (params) => {
    return request({
      url: '/moral-points',
      method: 'get',
      params
    })
  },
  
  // 添加德育分记录
  addMoralPoints: (data) => {
    return request({
      url: '/moral-points',
      method: 'post',
      data
    })
  },
  
  // 调整德育分
  adjustMoralPoints: (id, data) => {
    return request({
      url: `/moral-points/${id}`,
      method: 'put',
      data
    })
  },
  
  // 获取德育分统计
  getMoralPointsStats: (params) => {
    return request({
      url: '/moral-points/stats',
      method: 'get',
      params
    })
  },
  
  // 获取学生德育分排名
  getMoralPointsRanking: (params) => {
    return request({
      url: '/moral-points/ranking',
      method: 'get',
      params
    })
  },

  // ==================== 类型配置 ====================
  
  // 获取奖励类型配置
  getRewardTypes: () => {
    return request({
      url: '/reward-types',
      method: 'get'
    })
  },
  
  // 获取处分类型配置
  getPunishmentTypes: () => {
    return request({
      url: '/punishment-types',
      method: 'get'
    })
  },
  
  // 获取德育分规则配置
  getMoralPointRules: () => {
    return request({
      url: '/moral-point-rules',
      method: 'get'
    })
  },

  // ==================== 导出功能 ====================
  
  // 导出奖励记录
  exportRewards: (params) => {
    return request({
      url: '/rewards/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  },
  
  // 导出处分记录
  exportPunishments: (params) => {
    return request({
      url: '/punishments/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  },
  
  // 导出德育分记录
  exportMoralPoints: (params) => {
    return request({
      url: '/moral-points/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  },
  
  // 导出德育分报表
  exportMoralPointsReport: (params) => {
    return request({
      url: '/moral-points/report/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  }
}