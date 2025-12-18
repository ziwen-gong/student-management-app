<template>
  <div class="parent-communication">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="module-info">
            <span class="title">家校沟通</span>
            <div class="summary-info" v-if="classInfo.className">
              <el-tag type="primary">{{ classInfo.className }}</el-tag>
              <span class="student-count">学生数: {{ classInfo.studentCount || 0 }}人</span>
              <span class="parent-count">已登记家长: {{ summaryInfo.parentCount || 0 }}人</span>
            </div>
          </div>
          <div class="header-actions">
            <el-button @click="handleExport">
              <el-icon><Download /></el-icon>
              导出记录
            </el-button>
            <el-button type="primary" @click="handleSendMessage">
              <el-icon><Message /></el-icon>
              发送消息
            </el-button>
          </div>
        </div>
      </template>

      <!-- 选项卡 -->
      <el-tabs v-model="activeTab" class="communication-tabs">
        <el-tab-pane label="消息记录" name="messages">
          <div class="messages-section">
            <!-- 消息筛选 -->
            <div class="message-filter">
              <el-form :model="messageSearchForm" inline>
                <el-form-item label="接收方">
                  <el-select
                    v-model="messageSearchForm.receiverType"
                    placeholder="接收方类型"
                    clearable
                    style="width: 120px"
                  >
                    <el-option label="全部家长" value="all" />
                    <el-option label="指定学生" value="student" />
                    <el-option label="全部学生" value="class" />
                  </el-select>
                </el-form-item>
                <el-form-item label="消息类型">
                  <el-select
                    v-model="messageSearchForm.type"
                    placeholder="消息类型"
                    clearable
                    style="width: 120px"
                  >
                    <el-option label="通知" value="notice" />
                    <el-option label="提醒" value="reminder" />
                    <el-option label="作业" value="homework" />
                    <el-option label="活动" value="activity" />
                    <el-option label="其他" value="other" />
                  </el-select>
                </el-form-item>
                <el-form-item label="日期范围">
                  <el-date-picker
                    v-model="messageSearchForm.dateRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    style="width: 300px"
                  />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleMessageSearch">
                    <el-icon><Search /></el-icon>
                    搜索
                  </el-button>
                  <el-button @click="handleMessageReset">
                    <el-icon><Refresh /></el-icon>
                    重置
                  </el-button>
                </el-form-item>
              </el-form>
            </div>

            <!-- 消息列表 -->
            <el-table
              v-loading="messageLoading"
              :data="messageList"
              style="width: 100%"
              @row-click="handleViewMessageDetail"
            >
              <el-table-column prop="title" label="消息标题">
                <template #default="scope">
                  <div class="message-title">
                    <span :class="{ 'unread-title': scope.row.status === 'unread' }">
                      {{ scope.row.title }}
                    </span>
                    <el-tag
                      v-if="scope.row.type"
                      :type="getMessageTypeTag(scope.row.type)"
                      size="small"
                      style="margin-left: 8px"
                    >
                      {{ getMessageTypeText(scope.row.type) }}
                    </el-tag>
                  </div>
                </template>
              </el-table-column>
              
              <el-table-column prop="receiver" label="接收方" width="180">
                <template #default="scope">
                  <div v-if="scope.row.receiverType === 'class'">
                    全部家长 ({{ scope.row.studentCount }}人)
                  </div>
                  <div v-else-if="scope.row.receiverType === 'student'">
                    {{ scope.row.receiverNames?.join('、') || '' }}
                  </div>
                  <div v-else>
                    全部学生
                  </div>
                </template>
              </el-table-column>
              
              <el-table-column prop="sender" label="发送人" width="120">
                <template #default="scope">
                  <span class="sender-info">{{ scope.row.senderName }}</span>
                </template>
              </el-table-column>
              
              <el-table-column prop="sendTime" label="发送时间" width="180">
                <template #default="scope">
                  <div>{{ formatDateTime(scope.row.sendTime) }}</div>
                  <div style="color: #999; font-size: 12px">
                    已读: {{ scope.row.readCount || 0 }}/{{ scope.row.totalReceivers || 1 }}
                  </div>
                </template>
              </el-table-column>
              
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getMessageStatusTag(scope.row.status)" size="small">
                    {{ getMessageStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              
              <el-table-column label="操作" width="120" fixed="right">
                <template #default="scope">
                  <el-button
                    type="primary"
                    link
                    size="small"
                    @click.stop="handleViewMessageDetail(scope.row)"
                  >
                    查看
                  </el-button>
                  <el-button
                    v-if="scope.row.senderId === currentUser.id"
                    type="danger"
                    link
                    size="small"
                    @click.stop="handleDeleteMessage(scope.row)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination-container">
              <el-pagination
                v-model:current-page="messagePagination.currentPage"
                v-model:page-size="messagePagination.pageSize"
                :total="messagePagination.total"
                :page-sizes="[10, 20, 30, 50]"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handlePageSizeChange"
                @current-change="handlePageChange"
              />
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="家长联系" name="parents">
          <div class="parents-section">
            <!-- 家长搜索 -->
            <div class="parent-search">
              <el-form :model="parentSearchForm" inline>
                <el-form-item label="家长姓名">
                  <el-input
                    v-model="parentSearchForm.name"
                    placeholder="请输入家长姓名"
                    clearable
                    style="width: 150px"
                  />
                </el-form-item>
                <el-form-item label="学生姓名">
                  <el-input
                    v-model="parentSearchForm.studentName"
                    placeholder="请输入学生姓名"
                    clearable
                    style="width: 150px"
                  />
                </el-form-item>
                <el-form-item label="联系方式">
                  <el-input
                    v-model="parentSearchForm.phone"
                    placeholder="请输入联系电话"
                    clearable
                    style="width: 150px"
                  />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleParentSearch">
                    <el-icon><Search /></el-icon>
                    搜索
                  </el-button>
                  <el-button @click="handleParentReset">
                    <el-icon><Refresh /></el-icon>
                    重置
                  </el-button>
                </el-form-item>
              </el-form>
            </div>

            <!-- 家长列表 -->
            <el-table
              v-loading="parentLoading"
              :data="parentList"
              style="width: 100%"
            >
              <el-table-column prop="studentName" label="学生" width="100" />
              <el-table-column prop="studentId" label="学号" width="100" />
              <el-table-column prop="name" label="家长姓名" width="100" />
              <el-table-column prop="relationship" label="关系" width="80">
                <template #default="scope">
                  <span>{{ getRelationshipText(scope.row.relationship) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="phone" label="联系电话" width="130">
                <template #default="scope">
                  <div class="contact-info">
                    <div>{{ scope.row.phone }}</div>
                    <div v-if="scope.row.email" style="color: #666; font-size: 12px">
                      {{ scope.row.email }}
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="communicationCount" label="沟通次数" width="100" align="center">
                <template #default="scope">
                  <el-tag :type="getCountTag(scope.row.communicationCount)" size="small">
                    {{ scope.row.communicationCount || 0 }}次
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="lastCommunication" label="最后沟通" width="180">
                <template #default="scope">
                  <div v-if="scope.row.lastCommunication">
                    {{ formatDate(scope.row.lastCommunication) }}
                  </div>
                  <div v-else style="color: #999">
                    暂无记录
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180" fixed="right">
                <template #default="scope">
                  <el-button
                    type="primary"
                    size="small"
                    @click="handleContactParent(scope.row)"
                  >
                    联系家长
                  </el-button>
                  <el-button
                    type="info"
                    size="small"
                    @click="handleViewParentDetail(scope.row)"
                  >
                    详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="消息模板" name="templates">
          <div class="templates-section">
            <!-- 模板管理头部 -->
            <div class="template-header">
              <div class="template-info">
                <span>常用消息模板管理</span>
                <el-tag type="info" size="small">
                  共 {{ templateList.length }} 个模板
                </el-tag>
              </div>
              <el-button type="primary" @click="handleCreateTemplate">
                <el-icon><Plus /></el-icon>
                新建模板
              </el-button>
            </div>

            <!-- 模板列表 -->
            <div class="template-list">
              <el-row :gutter="16">
                <el-col
                  v-for="template in templateList"
                  :key="template.id"
                  :xs="24"
                  :sm="12"
                  :md="8"
                  :lg="6"
                  class="template-item"
                >
                  <el-card shadow="hover">
                    <template #header>
                      <div class="template-title">
                        <span>{{ template.title }}</span>
                        <el-tag
                          :type="getTemplateTypeTag(template.type)"
                          size="small"
                        >
                          {{ getTemplateTypeText(template.type) }}
                        </el-tag>
                      </div>
                    </template>
                    
                    <div class="template-content">
                      <p class="template-desc">{{ template.description }}</p>
                      <div class="template-preview">
                        {{ template.content.substring(0, 60) }}...
                      </div>
                    </div>
                    
                    <template #footer>
                      <div class="template-actions">
                        <el-button
                          type="primary"
                          text
                          size="small"
                          @click="handleUseTemplate(template)"
                        >
                          使用
                        </el-button>
                        <el-button
                          type="info"
                          text
                          size="small"
                          @click="handleEditTemplate(template)"
                        >
                          编辑
                        </el-button>
                        <el-button
                          type="danger"
                          text
                          size="small"
                          @click="handleDeleteTemplate(template)"
                        >
                          删除
                        </el-button>
                      </div>
                    </template>
                  </el-card>
                </el-col>
              </el-row>
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="沟通统计" name="stats">
          <div class="stats-section">
            <!-- 统计条件 -->
            <div class="stats-filter">
              <el-date-picker
                v-model="statsDateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始月份"
                end-placeholder="结束月份"
                value-format="YYYY-MM"
                style="width: 300px"
              />
              <el-button type="primary" @click="handleLoadStats">
                查询统计
              </el-button>
            </div>

            <!-- 统计卡片 -->
            <div class="stats-cards">
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">本月消息数</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ communicationStats.messageCount || 0 }}</div>
                  <div class="stats-trend">
                    <span :class="getTrendClass(communicationStats.messageTrend)">
                      <el-icon v-if="communicationStats.messageTrend > 0"><Top /></el-icon>
                      <el-icon v-if="communicationStats.messageTrend < 0"><Bottom /></el-icon>
                      {{ Math.abs(communicationStats.messageTrend) || 0 }}%
                    </span>
                    较上月
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">家长回复率</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ communicationStats.replyRate || '0%' }}</div>
                  <div class="stats-label">平均回复率</div>
                </div>
              </el-card>
              
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">活跃家长数</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ communicationStats.activeParents || 0 }}</div>
                  <div class="stats-label">本月有沟通的家长</div>
                </div>
              </el-card>
              
              <el-card shadow="hover">
                <template #header>
                  <span class="stats-title">沟通覆盖率</span>
                </template>
                <div class="stats-content">
                  <div class="stats-value">{{ communicationStats.coverageRate || '0%' }}</div>
                  <div class="stats-label">已沟通家长比例</div>
                </div>
              </el-card>
            </div>

            <!-- 沟通趋势图 -->
            <div class="chart-container">
              <el-card>
                <template #header>
                  <span>沟通趋势图</span>
                </template>
                <div class="chart-placeholder" v-if="!showChart">
                  <el-empty description="选择日期范围查看沟通趋势" />
                </div>
                <div class="chart-real" v-else>
                  <div style="height: 300px; display: flex; align-items: center; justify-content: center; color: #999;">
                    沟通趋势图表区域（可接入ECharts）
                  </div>
                </div>
              </el-card>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 发送消息对话框 -->
    <MessageDialog
      v-model="messageDialog.visible"
      :parent-list="parentList"
      @send="handleSendMessageConfirm"
    />
    
    <!-- 家长详情对话框 -->
    <ParentDetailDialog
      v-model="parentDialog.visible"
      :parent-data="parentDialog.data"
      @contact="handleDialogContact"
    />
    
    <!-- 消息模板对话框 -->
    <TemplateDialog
      v-model="templateDialog.visible"
      :template-data="templateDialog.data"
      @save="handleTemplateSave"
    />

    <!-- 在这里添加 MessageDetailDialog -->
    <MessageDetailDialog
      v-model="messageDetailDialog.visible"
      :message-data="messageDetailDialog.data"
    />
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
//import { parentCommunicationApi } from '@/api/parent-communication'
//import { teacherApi } from '@/api/teacher'
import MessageDialog from '@/views/teacher/components/MessageDialog.vue'
import ParentDetailDialog from '@/views/teacher/components/ParentDetailDialog.vue'
import TemplateDialog from '@/views/teacher/components/TemplateDialog.vue'
import MessageDetailDialog from '@/views/teacher/components/MessageDetailDialog.vue'

// 导入图标组件
import { Search, Refresh, Download, Message, Plus, Top, Bottom } from '@element-plus/icons-vue'

export default {
  name: 'ParentCommunication',
  components: {
    MessageDialog,
    MessageDetailDialog,
    ParentDetailDialog,
    TemplateDialog,
    Search,
    Refresh,
    Download,
    Message,
    Plus,
    Top,
    Bottom
  },
  setup() {
    // 模拟数据
    const mockClassInfo = {
      id: 'C001',
      className: '高一(1)班',
      studentCount: 45
    }

    const mockMessageList = [
      {
        id: 'M001',
        title: '关于期中考试的通知',
        content: '各位家长，期中考试将于下周三开始，请提醒学生做好准备...',
        type: 'notice',
        receiverType: 'class',
        receiverNames: [],
        studentCount: 45,
        senderId: 'T001',
        senderName: '张老师',
        sendTime: '2024-01-15 14:30:00',
        readCount: 38,
        totalReceivers: 45,
        status: 'sent'
      },
      {
        id: 'M002',
        title: '关于作业提醒',
        content: '请提醒学生完成数学作业第35页...',
        type: 'homework',
        receiverType: 'student',
        receiverNames: ['张三', '李四', '王五'],
        studentCount: 3,
        senderId: 'T001',
        senderName: '张老师',
        sendTime: '2024-01-14 20:15:00',
        readCount: 2,
        totalReceivers: 3,
        status: 'unread'
      }
    ]

    const mockParentList = [
      {
        id: 'P001',
        studentId: '20240001',
        studentName: '张三',
        name: '张先生',
        relationship: 'father',
        phone: '13800138001',
        email: 'zhang@example.com',
        isPrimary: true,
        communicationCount: 12,
        lastCommunication: '2024-01-14',
        notes: '关注孩子学习'
      },
      {
        id: 'P002',
        studentId: '20240002',
        studentName: '李四',
        name: '李女士',
        relationship: 'mother',
        phone: '13800138002',
        email: 'li@example.com',
        isPrimary: true,
        communicationCount: 8,
        lastCommunication: '2024-01-12',
        notes: '关注孩子健康'
      }
    ]

    const mockTemplateList = [
      {
        id: 'T001',
        title: '作业提醒',
        type: 'homework',
        description: '用于提醒学生完成作业',
        content: '家长您好，请提醒孩子完成今天布置的作业，谢谢！',
        useCount: 15
      },
      {
        id: 'T002',
        title: '活动通知',
        type: 'activity',
        description: '用于通知班级活动',
        content: '家长您好，本周五下午将举行班级家长会，请准时参加！',
        useCount: 8
      }
    ]

    // 响应式数据
    const loading = ref(false)
    const messageLoading = ref(false)
    const parentLoading = ref(false)
    const classInfo = ref({})
    const messageList = ref([])
    const parentList = ref([])
    const templateList = ref([])
    const communicationStats = ref({})
    const currentUser = ref({ id: 'T001', name: '张老师' })
    const showChart = ref(false)

    // 当前激活的选项卡
    const activeTab = ref('messages')

    // 汇总信息
    const summaryInfo = computed(() => {
      const parents = parentList.value
      const parentCount = parents.length
      const primaryCount = parents.filter(p => p.isPrimary).length
      
      return {
        parentCount,
        primaryCount
      }
    })

    // 消息搜索表单
    const messageSearchForm = reactive({
      receiverType: '',
      type: '',
      dateRange: []
    })

    // 消息分页
    const messagePagination = reactive({
      currentPage: 1,
      pageSize: 10,
      total: 0
    })

    // 家长搜索表单
    const parentSearchForm = reactive({
      name: '',
      studentName: '',
      phone: ''
    })

    // 统计日期范围
    const statsDateRange = ref([])

    // 对话框
    const messageDialog = reactive({
      visible: false
    })

    const parentDialog = reactive({
      visible: false,
      data: null
    })

    const templateDialog = reactive({
      visible: false,
      data: null
    })

    const messageDetailDialog = reactive({
      visible: false,
      data: null
    })

    // 方法：消息类型处理
    const getMessageTypeTag = (type) => {
      switch(type) {
        case 'notice': return 'success'
        case 'reminder': return 'warning'
        case 'homework': return 'primary'
        case 'activity': return 'info'
        case 'other': return 'default'
        default: return 'info'
      }
    }

    const getMessageTypeText = (type) => {
      switch(type) {
        case 'notice': return '通知'
        case 'reminder': return '提醒'
        case 'homework': return '作业'
        case 'activity': return '活动'
        case 'other': return '其他'
        default: return '未知'
      }
    }

    const getMessageStatusTag = (status) => {
      switch(status) {
        case 'sent': return 'success'
        case 'unread': return 'warning'
        case 'failed': return 'danger'
        default: return 'info'
      }
    }

    const getMessageStatusText = (status) => {
      switch(status) {
        case 'sent': return '已发送'
        case 'unread': return '未读'
        case 'failed': return '失败'
        default: return '未知'
      }
    }

    // 方法：家长关系处理
    const getRelationshipText = (relationship) => {
      switch(relationship) {
        case 'father': return '父亲'
        case 'mother': return '母亲'
        case 'grandparent': return '祖父母'
        case 'guardian': return '监护人'
        default: return '其他'
      }
    }

    const getCountTag = (count) => {
      if (count >= 10) return 'success'
      if (count >= 5) return 'warning'
      return 'info'
    }

    // 方法：模板类型处理
    const getTemplateTypeTag = (type) => {
      switch(type) {
        case 'notice': return 'success'
        case 'homework': return 'primary'
        case 'activity': return 'info'
        case 'exam': return 'warning'
        case 'other': return 'default'
        default: return 'info'
      }
    }

    const getTemplateTypeText = (type) => {
      switch(type) {
        case 'notice': return '通知'
        case 'homework': return '作业'
        case 'activity': return '活动'
        case 'exam': return '考试'
        case 'other': return '其他'
        default: return '未知'
      }
    }

    const getTrendClass = (trend) => {
      if (trend > 0) return 'trend-up'
      if (trend < 0) return 'trend-down'
      return 'trend-stable'
    }

    // 格式工具函数
    const formatDateTime = (dateTime) => {
      if (!dateTime) return ''
      return dateTime.replace('T', ' ').substring(0, 16)
    }

    const formatDate = (date) => {
      if (!date) return ''
      return date.substring(0, 10)
    }

    // 事件处理
    const handleSendMessage = () => {
      messageDialog.visible = true
    }

  // 修改 handleSendMessageConfirm 方法
  const handleSendMessageConfirm = (messageData) => {
    console.log('发送的消息数据:', messageData)
    
    // 将新消息添加到消息列表顶部
    const newMessage = {
      ...messageData,
      id: 'M' + Date.now(), // 确保有唯一ID
      readCount: 0,
      totalReceivers: messageData.receiverType === 'class' 
        ? classInfo.value.studentCount 
        : messageData.receiverNames.length,
      status: 'sent'
    }
    
    // 添加到列表
    messageList.value.unshift(newMessage)
    
    // 更新分页总数
    messagePagination.total += 1
    
    // 显示成功消息
    ElMessage.success('消息已添加到列表（演示功能）')
    
    // 可选：控制台输出数据，方便查看
    console.log('新增的消息:', newMessage)
    console.log('当前消息列表:', messageList.value)
  }

    const handleMessageSearch = () => {
      messageLoading.value = true
      setTimeout(() => {
        messageLoading.value = false
        ElMessage.info('消息搜索完成')
      }, 500)
    }

    const handleMessageReset = () => {
      Object.assign(messageSearchForm, {
        receiverType: '',
        type: '',
        dateRange: []
      })
    }

    const handleViewMessageDetail = (message) => {
      messageDetailDialog.data = message
      messageDetailDialog.visible = true
    }

    const handleDeleteMessage = async (message) => {
      try {
        await ElMessageBox.confirm(`确定删除消息"${message.title}"吗？`, '删除确认', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        ElMessage.success('消息已删除')
        loadMessages()
      } catch (error) {
        // 取消删除
      }
    }

    const handleParentSearch = () => {
      parentLoading.value = true
      setTimeout(() => {
        parentLoading.value = false
        ElMessage.info('家长搜索完成')
      }, 500)
    }

    const handleParentReset = () => {
      Object.assign(parentSearchForm, {
        name: '',
        studentName: '',
        phone: ''
      })
    }

    const handleContactParent = (parent) => {
      ElMessage.info(`联系家长: ${parent.name}`)
    }

    const handleViewParentDetail = (parent) => {
      parentDialog.data = parent
      parentDialog.visible = true
    }

    const handleDialogContact = (parentId) => {
      ElMessage.info(`联系家长 ID: ${parentId}`)
    }

    const handleCreateTemplate = () => {
      templateDialog.data = null
      templateDialog.visible = true
    }

    const handleEditTemplate = (template) => {
      templateDialog.data = template
      templateDialog.visible = true
    }

    const handleDeleteTemplate = async (template) => {
      try {
        await ElMessageBox.confirm(`确定删除模板"${template.title}"吗？`, '删除确认', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        ElMessage.success('模板已删除')
        loadTemplates()
      } catch (error) {
        // 取消删除
      }
    }

    const handleUseTemplate = (template) => {
      ElMessage.info(`使用模板: ${template.title}`)
      // 这里可以设置到发送消息对话框中
    }

    const handleTemplateSave = (templateData) => {
      console.log('保存模板:', templateData)
      ElMessage.success('模板保存成功')
      loadTemplates()
    }

    const handleExport = () => {
      ElMessage.info('导出功能开发中...')
    }

    const handleLoadStats = () => {
      if (!statsDateRange.value || statsDateRange.value.length !== 2) {
        ElMessage.warning('请选择日期范围')
        return
      }
      
      showChart.value = true
      ElMessage.info('加载统计数据')
    }

    const handlePageSizeChange = (size) => {
      messagePagination.pageSize = size
      loadMessages()
    }

    const handlePageChange = (page) => {
      messagePagination.currentPage = page
      loadMessages()
    }

    // 加载数据方法
    const loadMessages = async () => {
      messageLoading.value = true
      try {
        // eslint-disable-next-line no-unused-vars
        const params = {
          page: messagePagination.currentPage,
          size: messagePagination.pageSize,
          ...messageSearchForm
        }
        // 这里调用API
        // const response = await parentCommunicationApi.getMessages(params)
        // messageList.value = response.data
        // messagePagination.total = response.total
        
        // 模拟数据
        await new Promise(resolve => setTimeout(resolve, 800))
        messageList.value = mockMessageList
        messagePagination.total = 25
      } catch (error) {
        ElMessage.error('加载消息失败')
      } finally {
        messageLoading.value = false
      }
    }

    const loadParents = async () => {
      parentLoading.value = true
      try {
        // 这里调用API
        await new Promise(resolve => setTimeout(resolve, 600))
        parentList.value = mockParentList
      } catch (error) {
        ElMessage.error('加载家长信息失败')
      } finally {
        parentLoading.value = false
      }
    }

    const loadTemplates = async () => {
      try {
        // 这里调用API
        await new Promise(resolve => setTimeout(resolve, 400))
        templateList.value = mockTemplateList
      } catch (error) {
        ElMessage.error('加载模板失败')
      }
    }

    const loadStats = async () => {
      try {
        // 这里调用API
        communicationStats.value = {
          messageCount: 45,
          messageTrend: 12.5,
          replyRate: '78%',
          activeParents: 32,
          coverageRate: '85%'
        }
      } catch (error) {
        ElMessage.error('加载统计失败')
      }
    }

    // 初始化数据
    const initData = async () => {
      loading.value = true
      try {
        await Promise.all([
          loadMessages(),
          loadParents(),
          loadTemplates(),
          loadStats()
        ])
        
        classInfo.value = mockClassInfo
      } catch (error) {
        ElMessage.error('加载数据失败')
      } finally {
        loading.value = false
      }
    }

    onMounted(() => {
      initData()
    })

    return {
      loading,
      messageLoading,
      parentLoading,
      classInfo,
      messageList,
      parentList,
      templateList,
      communicationStats,
      currentUser,
      showChart,
      activeTab,
      summaryInfo,
      messageSearchForm,
      messagePagination,
      parentSearchForm,
      statsDateRange,
      messageDialog,
      parentDialog,
      templateDialog,
      messageDetailDialog,
      getMessageTypeTag,
      getMessageTypeText,
      getMessageStatusTag,
      getMessageStatusText,
      getRelationshipText,
      getCountTag,
      getTemplateTypeTag,
      getTemplateTypeText,
      getTrendClass,
      formatDateTime,
      formatDate,
      handleSendMessage,
      handleSendMessageConfirm,
      handleMessageSearch,
      handleMessageReset,
      handleViewMessageDetail,
      handleDeleteMessage,
      handleParentSearch,
      handleParentReset,
      handleContactParent,
      handleViewParentDetail,
      handleDialogContact,
      handleCreateTemplate,
      handleEditTemplate,
      handleDeleteTemplate,
      handleUseTemplate,
      handleTemplateSave,
      handleExport,
      handleLoadStats,
      handlePageSizeChange,
      handlePageChange
    }
  }
}
</script>

<style scoped>
.parent-communication {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.module-info .title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
  display: block;
}

.summary-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.student-count,
.parent-count {
  font-size: 14px;
  color: #666;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.communication-tabs {
  margin-top: 20px;
}

/* 消息列表样式 */
.messages-section .message-filter {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 4px;
}

.message-title {
  display: flex;
  align-items: center;
}

.unread-title {
  font-weight: bold;
}

.sender-info {
  color: #409EFF;
}

/* 家长列表样式 */
.parents-section .parent-search {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 4px;
}

.contact-info {
  line-height: 1.4;
}

/* 模板管理样式 */
.templates-section .template-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 4px;
}

.template-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.template-item {
  margin-bottom: 16px;
}

.template-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.template-content {
  min-height: 100px;
}

.template-desc {
  color: #666;
  font-size: 13px;
  margin-bottom: 8px;
}

.template-preview {
  color: #999;
  font-size: 12px;
  line-height: 1.5;
}

.template-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* 统计样式 */
.stats-section .stats-filter {
  margin-bottom: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stats-content {
  text-align: center;
  padding: 20px 0;
}

.stats-value {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #409EFF;
}

.stats-label {
  color: #666;
  font-size: 14px;
}

.stats-trend {
  color: #666;
  font-size: 12px;
}

.trend-up {
  color: #67C23A;
}

.trend-down {
  color: #F56C6C;
}

.trend-stable {
  color: #909399;
}

.chart-container {
  margin-top: 24px;
}

.chart-placeholder {
  padding: 40px 0;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .summary-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>