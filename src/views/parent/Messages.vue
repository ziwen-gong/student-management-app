<template>
  <div class="messages-container">
    <!-- 页面标题和返回按钮 -->
    <div class="page-header">
      <el-button 
        type="primary" 
        link 
        :icon="ArrowLeft" 
        @click="handleGoBack"
        style="margin-bottom: 16px;"
      >
        返回工作台
      </el-button>
      <div class="header-title">
        <h2>家校消息</h2>
        <p>与老师沟通，查看学校通知</p>
      </div>
    </div>

    <!-- 消息概览卡片 -->
    <el-card class="overview-card">
      <div class="overview-content">
        <div class="overview-stats">
          <div class="stat-item">
            <div class="stat-value">{{ unreadCount }}</div>
            <div class="stat-label">未读消息</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ totalMessages }}</div>
            <div class="stat-label">消息总数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ teacherCount }}</div>
            <div class="stat-label">联系老师</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ schoolNotifications }}</div>
            <div class="stat-label">学校通知</div>
          </div>
        </div>
        
        <div class="overview-actions">
          <el-button 
            type="primary" 
            :icon="Edit" 
            @click="handleNewMessage"
            size="medium"
          >
            写新消息
          </el-button>
          <el-button 
            :icon="Bell" 
            @click="handleViewNotifications"
            size="medium"
          >
            查看通知
          </el-button>
          <el-button 
            type="success" 
            :icon="Download" 
            @click="handleExportMessages"
            size="medium"
          >
            导出消息
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 消息主体区域 -->
    <div class="messages-main">
      <!-- 左侧：消息列表 -->
      <div class="messages-sidebar">
        <el-card class="conversations-card">
          <template #header>
            <div class="card-header">
              <span>消息列表</span>
              <el-input
                v-model="searchKeyword"
                placeholder="搜索消息..."
                size="small"
                style="width: 200px;"
                :prefix-icon="Search"
                clearable
                @input="handleSearch"
              />
            </div>
          </template>
          
          <div class="conversations-list">
            <div 
              v-for="conversation in filteredConversations" 
              :key="conversation.id"
              class="conversation-item"
              :class="{ 
                'active': activeConversationId === conversation.id,
                'unread': conversation.unreadCount > 0
              }"
              @click="handleSelectConversation(conversation)"
            >
              <div class="conversation-avatar">
                <el-avatar :size="40" :src="conversation.avatar">
                  {{ conversation.name.charAt(0) }}
                </el-avatar>
                <div class="avatar-badge" v-if="conversation.unreadCount > 0">
                  {{ conversation.unreadCount }}
                </div>
              </div>
              
              <div class="conversation-info">
                <div class="conversation-header">
                  <span class="conversation-name">{{ conversation.name }}</span>
                  <span class="conversation-time">{{ conversation.lastTime }}</span>
                </div>
                
                <div class="conversation-preview">
                  <span class="preview-text">{{ conversation.lastMessage }}</span>
                  <el-tag 
                    v-if="conversation.type === 'teacher'"
                    type="primary" 
                    size="small"
                  >
                    老师
                  </el-tag>
                  <el-tag 
                    v-else-if="conversation.type === 'school'"
                    type="warning" 
                    size="small"
                  >
                    学校
                  </el-tag>
                </div>
                
                <div class="conversation-meta">
                  <span class="conversation-role">{{ conversation.role }}</span>
                  <span class="conversation-child" v-if="conversation.childName">
                    孩子：{{ conversation.childName }}
                  </span>
                </div>
              </div>
            </div>
            
            <div v-if="filteredConversations.length === 0" class="empty-conversations">
              <el-empty description="暂无消息" />
            </div>
          </div>
        </el-card>
      </div>

      <!-- 右侧：消息详情 -->
      <div class="messages-content">
        <el-card class="chat-card" v-if="activeConversation">
          <template #header>
            <div class="chat-header">
              <div class="chat-partner">
                <el-avatar :size="40" :src="activeConversation.avatar">
                  {{ activeConversation.name.charAt(0) }}
                </el-avatar>
                <div class="partner-info">
                  <h3>{{ activeConversation.name }}</h3>
                  <div class="partner-meta">
                    <span class="partner-role">{{ activeConversation.role }}</span>
                    <span class="partner-child" v-if="activeConversation.childName">
                      孩子：{{ activeConversation.childName }}
                    </span>
                  </div>
                </div>
              </div>
              
              <div class="chat-actions">
                <el-button 
                  type="info" 
                  :icon="Phone" 
                  size="small"
                  @click="handleMakeCall"
                  v-if="activeConversation.phone"
                >
                  拨打电话
                </el-button>
                <el-button 
                  type="warning" 
                  :icon="Delete" 
                  size="small"
                  @click="handleDeleteConversation"
                >
                  删除对话
                </el-button>
              </div>
            </div>
          </template>
          
          <!-- 消息内容区域 -->
          <div class="chat-content" ref="chatContentRef">
            <div class="chat-date">今天</div>
            
            <div 
              v-for="message in activeConversation.messages" 
              :key="message.id"
              class="message-item"
              :class="{ 'self': message.isSelf, 'system': message.type === 'system' }"
            >
              <!-- 系统消息 -->
              <div v-if="message.type === 'system'" class="system-message">
                <div class="system-content">
                  {{ message.content }}
                  <span class="system-time">{{ message.time }}</span>
                </div>
              </div>
              
              <!-- 普通消息 -->
              <div v-else class="message-bubble">
                <!-- 对方消息 -->
                <div v-if="!message.isSelf" class="message-other">
                  <div class="message-avatar">
                    <el-avatar :size="32" :src="activeConversation.avatar">
                      {{ activeConversation.name.charAt(0) }}
                    </el-avatar>
                  </div>
                  <div class="message-content">
                    <div class="message-text">{{ message.content }}</div>
                    <div class="message-meta">
                      <span class="message-time">{{ message.time }}</span>
                      <span class="message-status" v-if="message.isRead">
                        <el-icon><CircleCheck /></el-icon>
                      </span>
                    </div>
                  </div>
                </div>
                
                <!-- 自己发的消息 -->
                <div v-else class="message-self">
                  <div class="message-content">
                    <div class="message-text">{{ message.content }}</div>
                    <div class="message-meta">
                      <span class="message-time">{{ message.time }}</span>
                      <span class="message-status">
                        <el-icon v-if="message.isRead"><CircleCheckFilled /></el-icon>
                        <el-icon v-else><Clock /></el-icon>
                      </span>
                    </div>
                  </div>
                  <div class="message-avatar">
                    <el-avatar :size="32" :src="userAvatar">
                      {{ userInfo.name.charAt(0) }}
                    </el-avatar>
                  </div>
                </div>
              </div>
            </div>
            
            <div v-if="activeConversation.messages.length === 0" class="empty-chat">
              <el-empty description="暂无消息记录" />
            </div>
          </div>
          
          <!-- 消息输入区域 -->
          <div class="chat-input-area">
            <div class="input-tools">
              <el-button type="text" :icon="Picture" @click="handleAddImage" />
              <el-button type="text" :icon="Paperclip" @click="handleAddAttachment" />
              <el-button type="text" :icon="Smiley" @click="handleAddEmoji" />
            </div>
            
            <div class="input-main">
              <el-input
                v-model="newMessage"
                type="textarea"
                :rows="3"
                placeholder="输入消息内容..."
                resize="none"
                @keydown.enter.exact.prevent="handleSendMessage"
              />
            </div>
            
            <div class="input-actions">
              <div class="input-hint" v-if="newMessage.length > 0">
                已输入 {{ newMessage.length }} 个字符
              </div>
              <el-button 
                type="primary" 
                :icon="Promotion" 
                @click="handleSendMessage"
                :disabled="!newMessage.trim()"
                size="medium"
              >
                发送
              </el-button>
            </div>
          </div>
        </el-card>
        
        <!-- 无选中对话时显示 -->
        <el-card class="no-conversation-card" v-else>
          <div class="no-conversation-content">
            <el-icon :size="60" color="#C0C4CC"><ChatDotRound /></el-icon>
            <h3>选择对话</h3>
            <p>请在左侧选择一位老师或学校工作人员开始对话</p>
            <el-button 
              type="primary" 
              :icon="Edit" 
              @click="handleNewMessage"
              size="medium"
              style="margin-top: 20px;"
            >
              发起新对话
            </el-button>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 新消息对话框 -->
    <el-dialog
      v-model="newMessageDialogVisible"
      title="发送新消息"
      width="600px"
    >
      <div class="new-message-dialog">
        <el-form :model="newMessageForm" label-width="80px">
          <el-form-item label="收件人" required>
            <el-select 
              v-model="newMessageForm.receiverId" 
              placeholder="选择收件人"
              style="width: 100%;"
            >
              <el-option-group
                v-for="group in receiverOptions"
                :key="group.label"
                :label="group.label"
              >
                <el-option
                  v-for="receiver in group.options"
                  :key="receiver.id"
                  :label="`${receiver.name} (${receiver.role})`"
                  :value="receiver.id"
                >
                  <div class="receiver-option">
                    <el-avatar :size="24" :src="receiver.avatar">
                      {{ receiver.name.charAt(0) }}
                    </el-avatar>
                    <div class="receiver-info">
                      <span class="receiver-name">{{ receiver.name }}</span>
                      <span class="receiver-role">{{ receiver.role }}</span>
                      <span class="receiver-child" v-if="receiver.childName">
                        - {{ receiver.childName }}
                      </span>
                    </div>
                  </div>
                </el-option>
              </el-option-group>
            </el-select>
          </el-form-item>
          
          <el-form-item label="孩子" v-if="selectedReceiver && selectedReceiver.role === '班主任'">
            <el-select 
              v-model="newMessageForm.childId" 
              placeholder="选择相关孩子"
              style="width: 100%;"
            >
              <el-option
                v-for="child in children"
                :key="child.id"
                :label="`${child.name} - ${child.className}`"
                :value="child.id"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item label="主题">
            <el-input 
              v-model="newMessageForm.subject" 
              placeholder="消息主题（选填）"
            />
          </el-form-item>
          
          <el-form-item label="内容" required>
            <el-input
              v-model="newMessageForm.content"
              type="textarea"
              :rows="4"
              placeholder="请输入消息内容..."
              resize="none"
            />
          </el-form-item>
          
          <el-form-item label="附件">
            <el-upload
              class="upload-demo"
              action="#"
              :on-change="handleFileChange"
              :auto-upload="false"
              :show-file-list="true"
              :file-list="fileList"
              multiple
              :limit="3"
            >
              <el-button type="primary" :icon="Upload">选择文件</el-button>
              <template #tip>
                <div class="el-upload__tip">
                  支持上传图片、文档等文件，单个文件不超过10MB
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="newMessageDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="handleSendNewMessage"
            :disabled="!newMessageForm.receiverId || !newMessageForm.content"
          >
            发送消息
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ArrowLeft,
  Edit,
  Bell,
  Download,
  Search,
  Phone,
  Delete,
  Picture,
  Paperclip,
  Smiley,
  Promotion,
  ChatDotRound,
  CircleCheck,
  CircleCheckFilled,
  Clock,
  Upload
} from '@element-plus/icons-vue'

// 路由
const router = useRouter()

// 用户信息
const userInfo = ref({
  name: '张三家长',
  avatar: ''
})

// 孩子列表
const children = ref([
  {
    id: 1,
    name: '张三',
    className: '高一(1)班'
  },
  {
    id: 2,
    name: '李四',
    className: '高一(2)班'
  }
])

// 统计信息
const unreadCount = ref(5)
const totalMessages = ref(23)
const teacherCount = ref(3)
const schoolNotifications = ref(8)

// 搜索关键词
const searchKeyword = ref('')

// 当前选中的对话ID
const activeConversationId = ref(1)
const activeConversation = computed(() => {
  return conversations.value.find(conv => conv.id === activeConversationId.value)
})

// 新消息内容
const newMessage = ref('')

// 对话框控制
const newMessageDialogVisible = ref(false)

// 新消息表单
const newMessageForm = ref({
  receiverId: '',
  childId: '',
  subject: '',
  content: ''
})

// 文件列表
const fileList = ref([])

// 聊天内容区域引用
const chatContentRef = ref(null)

// 收件人选项
const receiverOptions = ref([
  {
    label: '班主任',
    options: [
      {
        id: 1,
        name: '张老师',
        role: '班主任',
        childName: '张三',
        avatar: ''
      },
      {
        id: 2,
        name: '李老师',
        role: '班主任',
        childName: '李四',
        avatar: ''
      }
    ]
  },
  {
    label: '科任老师',
    options: [
      {
        id: 3,
        name: '王老师',
        role: '数学老师',
        avatar: ''
      },
      {
        id: 4,
        name: '刘老师',
        role: '英语老师',
        avatar: ''
      }
    ]
  },
  {
    label: '学校',
    options: [
      {
        id: 5,
        name: '教务处',
        role: '学校部门',
        avatar: ''
      },
      {
        id: 6,
        name: '校长办公室',
        role: '学校部门',
        avatar: ''
      }
    ]
  }
])

// 选中的收件人
const selectedReceiver = computed(() => {
  if (!newMessageForm.value.receiverId) return null
  for (const group of receiverOptions.value) {
    const receiver = group.options.find(r => r.id === newMessageForm.value.receiverId)
    if (receiver) return receiver
  }
  return null
})

// 对话列表数据
const conversations = ref([
  {
    id: 1,
    name: '张老师',
    role: '班主任 - 高一(1)班',
    type: 'teacher',
    childName: '张三',
    avatar: '',
    lastTime: '今天 10:30',
    lastMessage: '关于张三同学近期的学习情况，需要与您沟通一下...',
    unreadCount: 2,
    messages: [
      {
        id: 1,
        type: 'system',
        content: '您已添加张老师为联系人，现在可以开始聊天了',
        time: '10:00'
      },
      {
        id: 2,
        content: '张三家长您好，我是张三的班主任张老师。',
        time: '10:05',
        isSelf: false,
        isRead: true
      },
      {
        id: 3,
        content: '张老师您好，请问张三最近在学校表现如何？',
        time: '10:10',
        isSelf: true,
        isRead: true
      },
      {
        id: 4,
        content: '张三同学最近学习很认真，上课积极回答问题。',
        time: '10:15',
        isSelf: false,
        isRead: true
      },
      {
        id: 5,
        content: '但是最近几次作业完成得不够仔细，需要提醒他检查。',
        time: '10:20',
        isSelf: false,
        isRead: true
      },
      {
        id: 6,
        content: '好的，谢谢张老师提醒，我会在家督促他的。',
        time: '10:25',
        isSelf: true,
        isRead: true
      },
      {
        id: 7,
        content: '关于期中考试的安排，我会在家长会上详细说明。',
        time: '10:30',
        isSelf: false,
        isRead: false
      }
    ]
  },
  {
    id: 2,
    name: '王老师',
    role: '数学老师',
    type: 'teacher',
    childName: '张三',
    avatar: '',
    lastTime: '昨天 15:20',
    lastMessage: '张三同学的数学作业已经批改，有几个地方需要注意...',
    unreadCount: 0,
    messages: [
      {
        id: 1,
        type: 'system',
        content: '您已添加王老师为联系人',
        time: '昨天 14:00'
      },
      {
        id: 2,
        content: '家长您好，张三同学的数学作业已经批改完成。',
        time: '昨天 14:30',
        isSelf: false,
        isRead: true
      }
    ]
  },
  {
    id: 3,
    name: '教务处',
    role: '学校部门',
    type: 'school',
    childName: '',
    avatar: '',
    lastTime: '前天 09:15',
    lastMessage: '关于期中考试时间调整的通知...',
    unreadCount: 1,
    messages: [
      {
        id: 1,
        type: 'system',
        content: '系统通知',
        time: '前天 09:00'
      },
      {
        id: 2,
        content: '各位家长，期中考试时间有所调整，请查看最新通知。',
        time: '前天 09:15',
        isSelf: false,
        isRead: false
      }
    ]
  },
  {
    id: 4,
    name: '李老师',
    role: '班主任 - 高一(2)班',
    type: 'teacher',
    childName: '李四',
    avatar: '',
    lastTime: '3天前',
    lastMessage: '家长您好，李四同学最近进步很大...',
    unreadCount: 0,
    messages: []
  }
])

// 计算属性：过滤后的对话列表
const filteredConversations = computed(() => {
  if (!searchKeyword.value) return conversations.value
  
  return conversations.value.filter(conversation => {
    return conversation.name.includes(searchKeyword.value) ||
           conversation.role.includes(searchKeyword.value) ||
           conversation.lastMessage.includes(searchKeyword.value)
  })
})

// 滚动到聊天底部
const scrollToBottom = () => {
  nextTick(() => {
    if (chatContentRef.value) {
      chatContentRef.value.scrollTop = chatContentRef.value.scrollHeight
    }
  })
}

// 返回工作台
const handleGoBack = () => {
  router.push('/parent/dashboard')
}

// 发起新消息
const handleNewMessage = () => {
  newMessageDialogVisible.value = true
  // 重置表单
  newMessageForm.value = {
    receiverId: '',
    childId: '',
    subject: '',
    content: ''
  }
  fileList.value = []
}

// 查看通知
const handleViewNotifications = () => {
  ElMessage.info('查看通知列表')
  // 这里可以跳转到通知页面
}

// 导出消息
const handleExportMessages = () => {
  ElMessage.success('消息导出成功，文件已下载')
}

// 搜索消息
const handleSearch = () => {
  // 搜索逻辑已经在 computed 中实现
}

// 选择对话
const handleSelectConversation = (conversation) => {
  activeConversationId.value = conversation.id
  // 标记为已读
  conversation.unreadCount = 0
  conversation.messages.forEach(msg => {
    if (!msg.isSelf) msg.isRead = true
  })
  // 滚动到底部
  scrollToBottom()
}

// 拨打电话
const handleMakeCall = () => {
  if (activeConversation.value) {
    ElMessage.info(`拨打 ${activeConversation.value.name} 的电话`)
    // 这里可以调用电话功能
  }
}

// 删除对话
const handleDeleteConversation = async () => {
  if (!activeConversation.value) return
  
  try {
    await ElMessageBox.confirm(
      `确定要删除与 ${activeConversation.value.name} 的对话吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 删除对话
    const index = conversations.value.findIndex(c => c.id === activeConversationId.value)
    if (index > -1) {
      conversations.value.splice(index, 1)
      activeConversationId.value = conversations.value[0]?.id || null
      ElMessage.success('对话已删除')
    }
  } catch (error) {
    // 用户取消删除
  }
}

// 添加图片
const handleAddImage = () => {
  ElMessage.info('添加图片')
  // 这里可以打开图片选择器
}

// 添加附件
const handleAddAttachment = () => {
  ElMessage.info('添加附件')
  // 这里可以打开文件选择器
}

// 添加表情
const handleAddEmoji = () => {
  ElMessage.info('添加表情')
  // 这里可以打开表情选择器
}

// 发送消息
const handleSendMessage = () => {
  if (!newMessage.value.trim() || !activeConversation.value) return
  
  const message = {
    id: Date.now(),
    content: newMessage.value.trim(),
    time: new Date().toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }),
    isSelf: true,
    isRead: false
  }
  
  // 添加到当前对话
  activeConversation.value.messages.push(message)
  activeConversation.value.lastMessage = newMessage.value.trim()
  activeConversation.value.lastTime = '刚刚'
  
  // 清空输入框
  newMessage.value = ''
  
  // 滚动到底部
  scrollToBottom()
  
  // 模拟对方回复（演示用）
  setTimeout(() => {
    const replyMessage = {
      id: Date.now() + 1,
      content: '收到您的消息，我会尽快回复。',
      time: new Date().toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      isSelf: false,
      isRead: true
    }
    
    activeConversation.value.messages.push(replyMessage)
    activeConversation.value.lastMessage = '收到您的消息，我会尽快回复。'
    activeConversation.value.lastTime = '刚刚'
    
    scrollToBottom()
  }, 1000)
}

// 文件变化处理
const handleFileChange = (file, fileList) => {
  console.log('文件变化:', file, fileList)
}

// 发送新消息
const handleSendNewMessage = () => {
  if (!newMessageForm.value.receiverId || !newMessageForm.value.content) {
    ElMessage.warning('请填写收件人和消息内容')
    return
  }
  
  // 创建新对话
  const receiver = selectedReceiver.value
  const newConversation = {
    id: Date.now(),
    name: receiver.name,
    role: receiver.role,
    type: receiver.role.includes('老师') ? 'teacher' : 'school',
    childName: newMessageForm.value.childId ? 
      children.value.find(c => c.id === newMessageForm.value.childId)?.name : 
      receiver.childName,
    avatar: receiver.avatar,
    lastTime: '刚刚',
    lastMessage: newMessageForm.value.content.substring(0, 30) + '...',
    unreadCount: 0,
    messages: [
      {
        id: 1,
        type: 'system',
        content: `您已开始与${receiver.name}的对话`,
        time: '刚刚'
      },
      {
        id: 2,
        content: newMessageForm.value.content,
        time: new Date().toLocaleTimeString('zh-CN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        isSelf: true,
        isRead: false
      }
    ]
  }
  
  // 添加到对话列表
  conversations.value.unshift(newConversation)
  activeConversationId.value = newConversation.id
  
  // 关闭对话框
  newMessageDialogVisible.value = false
  
  // 清空表单
  newMessageForm.value = {
    receiverId: '',
    childId: '',
    subject: '',
    content: ''
  }
  fileList.value = []
  
  ElMessage.success('消息发送成功')
  
  // 滚动到底部
  scrollToBottom()
}

// 页面加载
onMounted(() => {
  console.log('Messages页面已加载')
  // 默认选中第一个对话
  if (conversations.value.length > 0) {
    activeConversationId.value = conversations.value[0].id
    scrollToBottom()
  }
})
</script>

<style scoped>
.messages-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.header-title h2 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 24px;
}

.header-title p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

/* 概览卡片 */
.overview-card {
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.overview-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.overview-stats {
  display: flex;
  gap: 32px;
}

.stat-item {
  text-align: center;
  min-width: 80px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-item:nth-child(1) .stat-value { color: #F56C6C; }
.stat-item:nth-child(2) .stat-value { color: #409EFF; }
.stat-item:nth-child(3) .stat-value { color: #67C23A; }
.stat-item:nth-child(4) .stat-value { color: #E6A23C; }

.stat-label {
  color: #606266;
  font-size: 14px;
}

.overview-actions {
  display: flex;
  gap: 12px;
}

/* 消息主体区域 */
.messages-main {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 20px;
  min-height: 600px;
}

@media (max-width: 992px) {
  .messages-main {
    grid-template-columns: 1fr;
  }
}

/* 左侧边栏 */
.conversations-card {
  height: 100%;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.conversations-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 500px;
  overflow-y: auto;
}

.conversation-item {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.conversation-item:hover {
  background-color: #f5f7fa;
  border-color: #409EFF;
}

.conversation-item.active {
  border-color: #409EFF;
  background-color: #ecf5ff;
}

.conversation-item.unread {
  border-left: 3px solid #409EFF;
}

.conversation-avatar {
  position: relative;
  margin-right: 12px;
  flex-shrink: 0;
}

.avatar-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background-color: #F56C6C;
  color: white;
  font-size: 12px;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

.conversation-info {
  flex: 1;
  min-width: 0;
}

.conversation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.conversation-name {
  font-weight: 500;
  color: #303133;
  font-size: 14px;
}

.conversation-time {
  font-size: 12px;
  color: #909399;
}

.conversation-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  min-height: 20px;
}

.preview-text {
  flex: 1;
  font-size: 13px;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conversation-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #909399;
}

.conversation-child {
  color: #E6A23C;
}

.empty-conversations {
  padding: 40px 0;
  text-align: center;
}

/* 右侧聊天区域 */
.chat-card {
  height: 100%;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.chat-partner {
  display: flex;
  align-items: center;
  gap: 12px;
}

.partner-info h3 {
  margin: 0 0 4px 0;
  font-size: 16px;
  color: #303133;
}

.partner-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #909399;
}

.partner-child {
  color: #E6A23C;
}

.chat-actions {
  display: flex;
  gap: 8px;
}

.chat-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  max-height: 400px;
}

.chat-date {
  text-align: center;
  color: #909399;
  font-size: 12px;
  margin: 20px 0;
  position: relative;
}

.chat-date::before,
.chat-date::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 40%;
  height: 1px;
  background-color: #e4e7ed;
}

.chat-date::before {
  left: 0;
}

.chat-date::after {
  right: 0;
}

/* 消息样式 */
.message-item {
  margin-bottom: 20px;
}

.system-message {
  text-align: center;
  margin: 20px 0;
}

.system-content {
  display: inline-block;
  padding: 4px 16px;
  background-color: #f5f7fa;
  border-radius: 16px;
  color: #909399;
  font-size: 12px;
}

.system-time {
  margin-left: 8px;
  color: #c0c4cc;
}

.message-bubble {
  max-width: 80%;
}

.message-other {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.message-self {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;
}

.message-avatar {
  flex-shrink: 0;
}

.message-content {
  max-width: calc(100% - 40px);
}

.message-text {
  padding: 12px 16px;
  border-radius: 8px;
  line-height: 1.4;
  word-wrap: break-word;
}

.message-other .message-text {
  background-color: #f5f7fa;
  border: 1px solid #e4e7ed;
  color: #303133;
}

.message-self .message-text {
  background-color: #ecf5ff;
  border: 1px solid #409EFF;
  color: #303133;
}

.message-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}

.message-status .el-icon {
  font-size: 12px;
  color: #67C23A;
}

.empty-chat {
  padding: 60px 0;
  text-align: center;
}

/* 输入区域 */
.chat-input-area {
  border-top: 1px solid #e4e7ed;
  padding-top: 12px;
}

.input-tools {
  display: flex;
  gap: 4px;
  padding: 0 8px 8px;
  border-bottom: 1px solid #f5f7fa;
}

.input-main {
  padding: 12px 0;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid #f5f7fa;
}

.input-hint {
  font-size: 12px;
  color: #909399;
}

/* 无对话时的显示 */
.no-conversation-card {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.no-conversation-content {
  text-align: center;
  padding: 40px 20px;
}

.no-conversation-content h3 {
  margin: 16px 0 8px 0;
  color: #303133;
}

.no-conversation-content p {
  color: #606266;
  font-size: 14px;
}

/* 新消息对话框样式 */
.new-message-dialog {
  padding: 10px 0;
}

.receiver-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}

.receiver-info {
  display: flex;
  flex-direction: column;
}

.receiver-name {
  font-weight: 500;
  color: #303133;
  font-size: 14px;
}

.receiver-role {
  font-size: 12px;
  color: #909399;
}

.receiver-child {
  font-size: 12px;
  color: #E6A23C;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .overview-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .overview-stats {
    width: 100%;
    justify-content: space-between;
  }
  
  .stat-item {
    min-width: calc(25% - 24px);
  }
  
  .chat-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .chat-actions {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>