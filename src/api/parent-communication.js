import request from '@/utils/request'

export const parentCommunicationApi = {
  // ==================== 消息通知管理 ====================
  
  // 获取消息列表
  getMessages: (params) => {
    return request({
      url: '/messages',
      method: 'get',
      params
    })
  },
  
  // 发送消息
  sendMessage: (data) => {
    return request({
      url: '/messages',
      method: 'post',
      data
    })
  },
  
  // 批量发送消息
  batchSendMessage: (data) => {
    return request({
      url: '/messages/batch',
      method: 'post',
      data
    })
  },
  
  // 获取消息详情
  getMessageDetail: (id) => {
    return request({
      url: `/messages/${id}`,
      method: 'get'
    })
  },
  
  // 更新消息状态（已读/未读）
  updateMessageStatus: (id, data) => {
    return request({
      url: `/messages/${id}/status`,
      method: 'put',
      data
    })
  },
  
  // 删除消息
  deleteMessage: (id) => {
    return request({
      url: `/messages/${id}`,
      method: 'delete'
    })
  },
  
  // 获取消息统计
  getMessageStats: (params) => {
    return request({
      url: '/messages/stats',
      method: 'get',
      params
    })
  },

  // ==================== 家长联系方式管理 ====================
  
  // 获取家长联系列表
  getParentContacts: (params) => {
    return request({
      url: '/parents/contacts',
      method: 'get',
      params
    })
  },
  
  // 获取家长详情
  getParentDetail: (parentId) => {
    return request({
      url: `/parents/${parentId}`,
      method: 'get'
    })
  },
  
  // 更新家长联系方式
  updateParentContact: (parentId, data) => {
    return request({
      url: `/parents/${parentId}/contact`,
      method: 'put',
      data
    })
  },
  
  // 获取家长沟通记录
  getParentCommunicationRecords: (parentId, params) => {
    return request({
      url: `/parents/${parentId}/communications`,
      method: 'get',
      params
    })
  },
  
  // 添加沟通记录
  addCommunicationRecord: (parentId, data) => {
    return request({
      url: `/parents/${parentId}/communications`,
      method: 'post',
      data
    })
  },

  // ==================== 消息模板管理 ====================
  
  // 获取消息模板列表
  getMessageTemplates: (params) => {
    return request({
      url: '/message-templates',
      method: 'get',
      params
    })
  },
  
  // 创建消息模板
  createMessageTemplate: (data) => {
    return request({
      url: '/message-templates',
      method: 'post',
      data
    })
  },
  
  // 更新消息模板
  updateMessageTemplate: (id, data) => {
    return request({
      url: `/message-templates/${id}`,
      method: 'put',
      data
    })
  },
  
  // 删除消息模板
  deleteMessageTemplate: (id) => {
    return request({
      url: `/message-templates/${id}`,
      method: 'delete'
    })
  },

  // ==================== 导出功能 ====================
  
  // 导出沟通记录
  exportCommunicationRecords: (params) => {
    return request({
      url: '/communications/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  },
  
  // 导出家长联系列表
  exportParentContacts: (params) => {
    return request({
      url: '/parents/contacts/export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  }
}