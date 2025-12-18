<template>
  <div class="child-info-container">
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
        <h2>孩子信息详情</h2>
        <p>查看和管理孩子的详细信息</p>
      </div>
    </div>

    <el-card class="main-card">
      <!-- 基本信息卡片 -->
      <div class="info-section">
        <div class="section-header">
          <h3>基本信息</h3>
          <el-button 
            type="primary" 
            size="small" 
            @click="handleEditBasicInfo"
            :icon="Edit"
          >
            编辑信息
          </el-button>
        </div>
        
        <div class="basic-info-content">
          <!-- 左侧：头像和基本信息 -->
          <div class="left-info">
            <div class="avatar-section">
              <el-avatar :size="100" :src="childInfo.avatar">
                {{ childInfo.name.charAt(0) }}
              </el-avatar>
              <div class="avatar-actions">
                <el-button type="primary" link size="small" @click="handleChangeAvatar">
                  更换头像
                </el-button>
              </div>
            </div>
            
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">姓名：</span>
                <span class="info-value">{{ childInfo.name }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">学号：</span>
                <span class="info-value">{{ childInfo.studentId }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">性别：</span>
                <span class="info-value">
                  <el-tag :type="childInfo.gender === '男' ? 'primary' : 'danger'">
                    {{ childInfo.gender }}
                  </el-tag>
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">出生日期：</span>
                <span class="info-value">{{ childInfo.birthday }}</span>
              </div>
            </div>
          </div>
          
          <!-- 右侧：学校信息 -->
          <div class="right-info">
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">所在学校：</span>
                <span class="info-value">{{ childInfo.school }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">年级：</span>
                <span class="info-value">{{ childInfo.grade }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">班级：</span>
                <span class="info-value">{{ childInfo.className }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">班主任：</span>
                <span class="info-value">{{ childInfo.classTeacher }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">入学时间：</span>
                <span class="info-value">{{ childInfo.enrollmentDate }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">学生状态：</span>
                <span class="info-value">
                  <el-tag :type="getStatusType(childInfo.status)">
                    {{ childInfo.statusText }}
                  </el-tag>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 联系方式卡片 -->
      <div class="info-section">
        <div class="section-header">
          <h3>联系方式</h3>
        </div>
        
        <div class="contact-info">
          <div class="contact-grid">
            <div class="contact-item">
              <el-icon><Phone /></el-icon>
              <div class="contact-content">
                <div class="contact-label">联系电话</div>
                <div class="contact-value">{{ childInfo.phone }}</div>
              </div>
            </div>
            <div class="contact-item">
              <el-icon><HomeFilled /></el-icon>
              <div class="contact-content">
                <div class="contact-label">家庭住址</div>
                <div class="contact-value">{{ childInfo.address }}</div>
              </div>
            </div>
            <div class="contact-item">
              <el-icon><Message /></el-icon>
              <div class="contact-content">
                <div class="contact-label">电子邮箱</div>
                <div class="contact-value">{{ childInfo.email }}</div>
              </div>
            </div>
            <div class="contact-item">
              <el-icon><UserFilled /></el-icon>
              <div class="contact-content">
                <div class="contact-label">紧急联系人</div>
                <div class="contact-value">{{ childInfo.emergencyContact }} ({{ childInfo.emergencyPhone }})</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 学习档案卡片 -->
      <div class="info-section">
        <div class="section-header">
          <h3>学习档案</h3>
        </div>
        
        <div class="study-info">
          <div class="study-stats">
            <div class="stat-card">
              <div class="stat-value">{{ childInfo.studyStats.courseCount }}</div>
              <div class="stat-label">在学课程</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ childInfo.studyStats.averageScore }}</div>
              <div class="stat-label">平均成绩</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ childInfo.studyStats.attendanceRate }}</div>
              <div class="stat-label">出勤率</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ childInfo.studyStats.ranking }}</div>
              <div class="stat-label">班级排名</div>
            </div>
          </div>
          
          <div class="study-details">
            <div class="detail-item">
              <span class="detail-label">学习特长：</span>
              <div class="detail-value">
                <el-tag 
                  v-for="specialty in childInfo.studyStats.specialties" 
                  :key="specialty"
                  type="success" 
                  size="small"
                  style="margin-right: 8px; margin-bottom: 4px;"
                >
                  {{ specialty }}
                </el-tag>
              </div>
            </div>
            <div class="detail-item">
              <span class="detail-label">获奖情况：</span>
              <div class="detail-value">
                <el-tag 
                  v-for="award in childInfo.studyStats.awards" 
                  :key="award.id"
                  type="warning" 
                  size="small"
                  style="margin-right: 8px; margin-bottom: 4px;"
                >
                  {{ award.name }}
                </el-tag>
              </div>
            </div>
            <div class="detail-item">
              <span class="detail-label">学习评语：</span>
              <div class="detail-value">{{ childInfo.studyStats.comment }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 家庭成员卡片 -->
      <div class="info-section">
        <div class="section-header">
          <h3>家庭成员</h3>
          <el-button 
            type="primary" 
            size="small" 
            @click="handleAddFamilyMember"
            :icon="Plus"
          >
            添加成员
          </el-button>
        </div>
        
        <div class="family-members">
          <el-table 
            :data="familyMembers" 
            size="small"
            stripe
            style="width: 100%"
          >
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="relationship" label="关系" width="80">
              <template #default="scope">
                <el-tag size="small">{{ scope.row.relationship }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="phone" label="联系电话" width="120" />
            <el-table-column prop="job" label="职业" width="120" />
            <el-table-column prop="isGuardian" label="监护人" width="80">
              <template #default="scope">
                <el-tag 
                  :type="scope.row.isGuardian ? 'success' : 'info'" 
                  size="small"
                >
                  {{ scope.row.isGuardian ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="contactPriority" label="联系优先级" width="100">
              <template #default="scope">
                <el-rate 
                  v-model="scope.row.contactPriority" 
                  disabled
                  :max="3"
                  show-score
                  text-color="#ff9900"
                  score-template="{value} 级"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="scope">
                <el-button 
                  type="primary" 
                  link 
                  size="small"
                  @click="handleEditMember(scope.row)"
                >
                  编辑
                </el-button>
                <el-button 
                  type="danger" 
                  link 
                  size="small"
                  @click="handleDeleteMember(scope.row)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button 
          type="primary" 
          @click="handlePrintInfo"
          :icon="Printer"
        >
          打印信息
        </el-button>
        <el-button 
          type="success" 
          @click="handleExportInfo"
          :icon="Download"
        >
          导出信息
        </el-button>
        <el-button 
          type="info" 
          @click="handleRefresh"
          :icon="Refresh"
        >
          刷新数据
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ArrowLeft,
  Edit,
  Phone,
  HomeFilled,
  Message,
  UserFilled,
  Plus,
  Printer,
  Download,
  Refresh
} from '@element-plus/icons-vue'

// 路由
const router = useRouter()

// 孩子信息数据
const childInfo = ref({
  id: 1,
  name: '张三',
  studentId: '20240001',
  gender: '男',
  birthday: '2009-05-15',
  avatar: '',
  school: 'XX市第一中学',
  grade: '高一',
  className: '高一(1)班',
  classTeacher: '张老师',
  enrollmentDate: '2024-09-01',
  status: 'normal',
  statusText: '在读',
  
  // 联系方式
  phone: '13800138000',
  address: 'XX市XX区XX街道XX号',
  email: 'zhangsan@example.com',
  emergencyContact: '张三父亲',
  emergencyPhone: '13800138001',
  
  // 学习档案
  studyStats: {
    courseCount: 8,
    averageScore: '85.5',
    attendanceRate: '95%',
    ranking: '12/45',
    specialties: ['数学', '物理', '编程'],
    awards: [
      { id: 1, name: '数学竞赛一等奖' },
      { id: 2, name: '优秀学生干部' },
      { id: 3, name: '三好学生' }
    ],
    comment: '该生学习态度端正，思维活跃，成绩优异，尤其在数学和物理方面表现突出，具有较好的创新能力和团队协作精神。'
  }
})

// 家庭成员数据
const familyMembers = ref([
  {
    id: 1,
    name: '张父',
    relationship: '父亲',
    phone: '13800138001',
    job: '工程师',
    isGuardian: true,
    contactPriority: 3
  },
  {
    id: 2,
    name: '张母',
    relationship: '母亲',
    phone: '13800138002',
    job: '医生',
    isGuardian: true,
    contactPriority: 3
  },
  {
    id: 3,
    name: '张爷爷',
    relationship: '祖父',
    phone: '13800138003',
    job: '退休',
    isGuardian: false,
    contactPriority: 1
  },
  {
    id: 4,
    name: '张奶奶',
    relationship: '祖母',
    phone: '13800138004',
    job: '退休',
    isGuardian: false,
    contactPriority: 1
  }
])

// 获取状态标签类型
const getStatusType = (status) => {
  const statusMap = {
    'normal': 'success',      // 在读
    'graduated': 'info',      // 已毕业
    'transferred': 'warning', // 已转学
    'suspended': 'danger'     // 休学
  }
  return statusMap[status] || 'info'
}

// 返回工作台
const handleGoBack = () => {
  router.push('/parent/dashboard')
}

// 编辑基本信息
const handleEditBasicInfo = () => {
  ElMessage.info('编辑基本信息')
  // 这里可以打开编辑对话框
}

// 更换头像
const handleChangeAvatar = () => {
  ElMessage.info('更换头像')
  // 这里可以打开头像上传组件
}

// 添加家庭成员
const handleAddFamilyMember = () => {
  ElMessage.info('添加家庭成员')
  // 这里可以打开添加对话框
}

// 编辑家庭成员
const handleEditMember = (member) => {
  ElMessage.info(`编辑家庭成员：${member.name}`)
  // 这里可以打开编辑对话框
}

// 删除家庭成员
const handleDeleteMember = async (member) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除家庭成员 "${member.name}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 删除操作
    const index = familyMembers.value.findIndex(item => item.id === member.id)
    if (index > -1) {
      familyMembers.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  } catch (error) {
    // 用户取消删除
  }
}

// 打印信息
const handlePrintInfo = () => {
  ElMessage.info('打印孩子信息')
  // 这里可以调用浏览器的打印功能
  // window.print()
}

// 导出信息
const handleExportInfo = () => {
  ElMessage.success('导出成功，文件已下载')
  // 这里可以调用导出功能
}

// 刷新数据
const handleRefresh = () => {
  ElMessage.info('刷新数据中...')
  // 这里可以重新加载数据
  setTimeout(() => {
    ElMessage.success('数据刷新完成')
  }, 1000)
}

// 页面加载时获取数据
onMounted(() => {
  // 模拟从路由参数或store中获取孩子ID
  // const route = useRoute()
  // const childId = route.query.childId || 1
  // loadChildInfo(childId)
  
  console.log('ChildInfo页面已加载')
})
</script>

<style scoped>
.child-info-container {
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

.main-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.info-section {
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.info-section:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h3 {
  margin: 0;
  color: #303133;
  font-size: 18px;
  font-weight: 500;
}

/* 基本信息样式 */
.basic-info-content {
  display: flex;
  gap: 40px;
}

.left-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 200px;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}

.avatar-actions {
  margin-top: 12px;
}

.right-info {
  flex: 1;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px 24px;
}

.info-item {
  display: flex;
  align-items: center;
  min-height: 32px;
}

.info-label {
  min-width: 80px;
  color: #606266;
  font-size: 14px;
}

.info-value {
  flex: 1;
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

/* 联系方式样式 */
.contact-info {
  padding: 16px 0;
}

.contact-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.contact-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.contact-item .el-icon {
  margin-top: 4px;
  color: #409EFF;
  font-size: 20px;
}

.contact-content {
  flex: 1;
}

.contact-label {
  color: #606266;
  font-size: 13px;
  margin-bottom: 4px;
}

.contact-value {
  color: #303133;
  font-size: 16px;
  font-weight: 500;
}

/* 学习档案样式 */
.study-info {
  padding: 16px 0;
}

.study-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 24px;
  padding: 24px 0;
  border-bottom: 1px solid #f0f0f0;
}

.stat-card {
  text-align: center;
  min-width: 120px;
}

.stat-card .stat-value {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-card:nth-child(1) .stat-value { color: #409EFF; }
.stat-card:nth-child(2) .stat-value { color: #67C23A; }
.stat-card:nth-child(3) .stat-value { color: #E6A23C; }
.stat-card:nth-child(4) .stat-value { color: #F56C6C; }

.stat-card .stat-label {
  color: #606266;
  font-size: 14px;
}

.study-details {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-item {
  display: flex;
  gap: 16px;
}

.detail-label {
  min-width: 80px;
  color: #606266;
  font-size: 14px;
}

.detail-value {
  flex: 1;
  color: #303133;
  font-size: 14px;
  line-height: 1.6;
}

/* 家庭成员表格样式 */
.family-members {
  margin-top: 16px;
}

/* 操作按钮样式 */
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .basic-info-content {
    flex-direction: column;
    gap: 24px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .contact-grid {
    grid-template-columns: 1fr;
  }
  
  .study-stats {
    flex-wrap: wrap;
    gap: 20px;
  }
  
  .stat-card {
    min-width: calc(50% - 10px);
  }
}

@media (max-width: 768px) {
  .detail-item {
    flex-direction: column;
    gap: 8px;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 12px;
  }
  
  .action-buttons .el-button {
    width: 100%;
  }
}
</style>