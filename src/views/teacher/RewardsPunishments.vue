<template>
  <div class="rewards-punishments">
    <el-card v-if="isMounted">
      <!-- 头部 -->
      <template #header>
        <div class="card-header">
          <div class="module-info">
            <span class="title">奖惩管理</span>
            <div class="summary-info">
              <el-tag type="primary">高一(1)班</el-tag>
              <span class="student-count">学生数: 45人</span>
            </div>
          </div>
          <div class="header-actions">
            <el-button @click="handleExport">导出记录</el-button>
            <!-- 根据当前选项卡显示不同按钮 -->
            <el-button 
              v-if="activeTab === 'rewards'" 
              type="primary" 
              @click="handleAddReward"
            >
              登记奖励
            </el-button>
            <el-button 
              v-if="activeTab === 'punishments'" 
              type="warning" 
              @click="handleAddPunishment"
            >
              登记处分
            </el-button>
            <el-button 
              v-if="activeTab === 'moralPoints'" 
              type="success" 
              @click="handleAddPointsQuick"
            >
              快速加分
            </el-button>
          </div>
        </div>
      </template>

      <!-- 简化版选项卡 -->
      <el-tabs v-model="activeTab" v-if="isMounted">
        <!-- 奖励记录 -->
        <el-tab-pane label="奖励记录" name="rewards">
          <div class="rewards-section">
            <!-- 简单搜索 -->
            <div class="rewards-filter">
              <el-input
                v-model="searchText"
                placeholder="搜索学生姓名"
                style="width: 200px; margin-right: 10px"
                clearable
              />
              <el-button type="primary" @click="searchRewards">搜索</el-button>
            </div>

            <!-- 简单表格 -->
            <el-table
              :data="filteredRewards"
              style="width: 100%"
              v-loading="rewardsLoading"
            >
              <el-table-column prop="studentName" label="学生" width="100" />
              <el-table-column prop="title" label="奖励事项" />
              <el-table-column prop="points" label="加分" width="80">
                <template #default="scope">
                  <span style="color: #67C23A">+{{ scope.row.points }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag 
                    :type="scope.row.status === '已通过' ? 'success' : 'warning'" 
                    size="small"
                  >
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination-container" style="margin-top: 20px">
              <el-pagination
                v-model:current-page="rewardPage"
                v-model:page-size="rewardPageSize"
                :total="rewardTotal"
                :page-sizes="[10, 20, 30, 50]"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleRewardPageSizeChange"
                @current-change="handleRewardPageChange"
              />
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 其他选项卡暂时简化 -->
        <el-tab-pane label="处分记录" name="punishments">
          <div class="punishments-section">
            <!-- 处分搜索 -->
            <div class="punishments-filter">
              <el-input
                v-model="punishmentSearchText"
                placeholder="搜索学生姓名"
                style="width: 200px; margin-right: 10px"
                clearable
              />
              <el-select
                v-model="punishmentStatus"
                placeholder="处分状态"
                style="width: 120px; margin-right: 10px"
                clearable
              >
                <el-option label="全部" value="" />
                <el-option label="待审批" value="pending" />
                <el-option label="已通过" value="approved" />
                <el-option label="已撤销" value="revoked" />
              </el-select>
              <el-button type="primary" @click="searchPunishments">搜索</el-button>
            </div>

            <!-- 处分表格 -->
            <el-table
              :data="filteredPunishments"
              style="width: 100%"
              v-loading="punishmentsLoading"
            >
              <el-table-column prop="studentName" label="学生" width="100" />
              <el-table-column prop="type" label="处分类型" width="120">
                <template #default="scope">
                  <el-tag 
                    :type="getPunishmentTypeTag(scope.row.type)" 
                    size="small"
                  >
                    {{ getPunishmentTypeText(scope.row.type) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="title" label="处分事项" />
              <el-table-column prop="points" label="扣分" width="80">
                <template #default="scope">
                  <span style="color: #F56C6C">-{{ scope.row.points }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag 
                    :type="getPunishmentStatusTag(scope.row.status)" 
                    size="small"
                  >
                    {{ getPunishmentStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="登记时间" width="180" />
              <el-table-column label="操作" width="150" fixed="right">
                <template #default="scope">
                  <el-button type="primary" link size="small" @click="viewPunishment(scope.row)">
                    查看
                  </el-button>
                  <el-button 
                    v-if="scope.row.status === 'pending'" 
                    type="warning" link size="small"
                    @click="editPunishment(scope.row)"
                  >
                    编辑
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination-container" style="margin-top: 20px">
              <el-pagination
                v-model:current-page="punishmentPage"
                v-model:page-size="punishmentPageSize"
                :total="punishmentTotal"
                :page-sizes="[10, 20, 30, 50]"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handlePunishmentPageSizeChange"
                @current-change="handlePunishmentPageChange"
              />
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="德育分管理" name="moralPoints">
          <div class="moral-points-section">
            <!-- 搜索和统计 -->
            <div class="moral-points-header">
              <div class="search-container">
                <el-input
                  v-model="pointsSearchText"
                  placeholder="搜索学生姓名"
                  style="width: 200px; margin-right: 10px"
                  clearable
                />
                <el-button type="primary" @click="searchPoints">搜索</el-button>
              </div>
              
              <!-- 统计卡片 -->
              <div class="stats-cards">
                <el-card shadow="hover" style="margin-bottom: 16px">
                  <div class="stats-content">
                    <div class="stats-label">班级平均分</div>
                    <div class="stats-value">82.5</div>
                  </div>
                </el-card>
              </div>
            </div>

            <!-- 德育分表格 -->
            <el-table
              :data="filteredPoints"
              style="width: 100%"
              v-loading="pointsLoading"
            >
              <el-table-column prop="studentName" label="学生" width="100" />
              <el-table-column prop="currentPoints" label="当前分数" width="120" align="center">
                <template #default="scope">
                  <div :class="['points-total', getPointsLevelClass(scope.row.currentPoints)]">
                    {{ scope.row.currentPoints }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="rank" label="排名" width="80" align="center">
                <template #default="scope">
                  <div class="points-rank">
                    <el-tag v-if="scope.row.rank <= 3" type="success" size="small">
                      第{{ scope.row.rank }}名
                    </el-tag>
                    <span v-else>第{{ scope.row.rank }}名</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="addCount" label="加分次数" width="100" align="center">
                <template #default="scope">
                  <span style="color: #67C23A">{{ scope.row.addCount || 0 }}次</span>
                </template>
              </el-table-column>
              <el-table-column prop="deductCount" label="扣分次数" width="100" align="center">
                <template #default="scope">
                  <span style="color: #F56C6C">{{ scope.row.deductCount || 0 }}次</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180" fixed="right">
                <template #default="scope">
                  <el-button
                    type="primary"
                    link
                    size="small"
                    @click="viewPointsDetail(scope.row)"
                  >
                    详情
                  </el-button>
                  <el-button
                    type="success"
                    link
                    size="small"
                    @click="handleAddPoints(scope.row)"
                  >
                    加分
                  </el-button>
                  <el-button
                    type="warning"
                    link
                    size="small"
                    @click="handleDeductPoints(scope.row)"
                  >
                    扣分
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <!-- 在德育分表格后添加分页 -->
            <div class="pagination-container" style="margin-top: 20px">
              <el-pagination
                v-model:current-page="pointsPage"
                v-model:page-size="pointsPageSize"
                :total="pointsTotal"
                :page-sizes="[10, 20, 30, 50]"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handlePointsPageSizeChange"
                @current-change="handlePointsPageChange"
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    <!-- 添加奖励对话框 -->
    <RewardDialog
      v-model="showRewardDialog"
      :student-list="studentList"
      :reward-data="currentReward"
      @save="handleSaveReward"
    />
    <!-- 添加处分对话框 -->
    <PunishmentDialog
      v-model="showPunishmentDialog"
      :student-list="studentList"
      :punishment-data="currentPunishment"
      @save="handleSavePunishment"
    />
  </div>
</template>

<script>
import RewardDialog from '@/views/teacher/components/RewardDialog.vue'
import PunishmentDialog from '@/views/teacher/components/PunishmentDialog.vue' // 导入处分对话框
import { ref, computed, onMounted, onUnmounted, watchEffect } from 'vue'
import { ElMessage } from 'element-plus'
import { exportToExcel } from '@/utils/excel.js'

export default {
  name: 'RewardsPunishments',
  components: {
    RewardDialog,
    PunishmentDialog
  },
  setup() {
    const isMounted = ref(false)
    const activeTab = ref('rewards')
    const rewardsLoading = ref(false)
    const searchText = ref('')
    const punishmentSearchText = ref('')
    const punishmentStatus = ref('')
    const punishmentPage = ref(1)
    const rewardPage = ref(1)
    const rewardPageSize = ref(10)
    const rewardTotal = ref(0)
    const pointsPage = ref(1)
    const pointsPageSize = ref(10)
    const pointsTotal = ref(0)
    const punishmentPageSize = ref(10)
    const punishmentTotal = ref(0)
    const punishmentsLoading = ref(false)
    const pointsSearchText = ref('')
    const pointsLoading = ref(false)

    // 新增响应式变量
    const showRewardDialog = ref(false)
    const currentReward = ref(null)
    // 新增处分相关响应式变量
    const showPunishmentDialog = ref(false)
    const currentPunishment = ref(null)
    
    const handleAddPointsQuick = () => {
      ElMessage.info('快速加分功能开发中')
    }

    // 模拟学生列表数据（实际应该从API获取）
    const studentList = ref([
      { id: '1', name: '张三', studentId: '2023001' },
      { id: '2', name: '李四', studentId: '2023002' },
      { id: '3', name: '王五', studentId: '2023003' },
      { id: '4', name: '赵六', studentId: '2023004' },
      { id: '5', name: '孙七', studentId: '2023005' }
    ])

    // 导出奖励记录
    const exportRewards = () => {
      const headers = [
        { key: 'studentName', title: '学生姓名', width: 12 },
        { key: 'title', title: '奖励事项', width: 20 },
        { key: 'points', title: '加分', width: 10 },
        { key: 'status', title: '状态', width: 10 }
      ]
      
      // 导出全部数据（不限于当前页）
      const allRewards = rewardsList.value.filter(item => {
        if (searchText.value) {
          return item.studentName.includes(searchText.value)
        }
        return true
      })
      
      exportToExcel(allRewards, headers, '奖励记录')
    }

    // 导出处分记录
    const exportPunishments = () => {
      const headers = [
        { key: 'studentName', title: '学生姓名', width: 12 },
        { key: 'type', title: '处分类型', width: 12 },
        { key: 'title', title: '处分事项', width: 25 },
        { key: 'points', title: '扣分', width: 10 },
        { key: 'status', title: '状态', width: 10 },
        { key: 'createTime', title: '登记时间', width: 18 }
      ]
      
      // 数据转换
      const exportData = punishmentsList.value.filter(item => {
        let match = true
        if (punishmentSearchText.value) {
          match = match && item.studentName.includes(punishmentSearchText.value)
        }
        if (punishmentStatus.value) {
          match = match && item.status === punishmentStatus.value
        }
        return match
      }).map(item => ({
        ...item,
        type: getPunishmentTypeText(item.type),
        status: getPunishmentStatusText(item.status)
      }))
      
      exportToExcel(exportData, headers, '处分记录')
    }

    // 导出德育分
    const exportPoints = () => {
      const headers = [
        { key: 'studentName', title: '学生姓名', width: 12 },
        { key: 'currentPoints', title: '当前分数', width: 12 },
        { key: 'rank', title: '排名', width: 8 },
        { key: 'addCount', title: '加分次数', width: 12 },
        { key: 'deductCount', title: '扣分次数', width: 12 },
        { key: 'lastUpdate', title: '最后更新', width: 15 }
      ]
      
      const allPoints = pointsList.value.filter(item => {
        if (pointsSearchText.value) {
          return item.studentName.includes(pointsSearchText.value)
        }
        return true
      })
      
      exportToExcel(allPoints, headers, '德育分记录')
    }

    // 统一导出函数（根据当前选项卡）
    const handleExport = () => {
      switch (activeTab.value) {
        case 'rewards':
          exportRewards()
          break
        case 'punishments':
          exportPunishments()
          break
        case 'moralPoints':
          exportPoints()
          break
        default:
          ElMessage.warning('请选择要导出的模块')
      }
    }
    
    // 模拟数据
    const rewardsList = ref([
      {
        id: 'R001',
        studentName: '张三',
        title: '期中考试进步奖',
        points: 5,
        status: '已通过'
      },
      {
        id: 'R002',
        studentName: '李四',
        title: '数学竞赛一等奖',
        points: 10,
        status: '待审批'
      },
      {
        id: 'R003',
        studentName: '王五',
        title: '优秀班干部',
        points: 3,
        status: '已通过'
      }
    ])
    
    const punishmentsList = ref([
      {
        id: 'P001',
        studentName: '王五',
        type: 'warning',
        title: '上课玩手机',
        points: 3,
        status: 'approved',
        createTime: '2024-01-15 14:30:00',
        canRevoke: true
      },
      {
        id: 'P002',
        studentName: '赵六',
        type: 'demerit',
        title: '考试作弊',
        points: 8,
        status: 'approved',
        createTime: '2024-01-10 09:20:00',
        canRevoke: false
      },
      {
        id: 'P003',
        studentName: '孙七',
        type: 'serious_warning',
        title: '打架斗殴',
        points: 5,
        status: 'pending',
        createTime: '2024-01-18 16:45:00',
        canRevoke: false
      }
    ])

    // 模拟德育分数据
    const pointsList = ref([
      {
        id: 'MP001',
        studentName: '张三',
        currentPoints: 95,
        rank: 1,
        addCount: 8,
        deductCount: 1,
        lastUpdate: '2024-01-15'
      },
      {
        id: 'MP002',
        studentName: '李四',
        currentPoints: 88,
        rank: 2,
        addCount: 6,
        deductCount: 2,
        lastUpdate: '2024-01-14'
      },
      {
        id: 'MP003',
        studentName: '王五',
        currentPoints: 78,
        rank: 3,
        addCount: 5,
        deductCount: 3,
        lastUpdate: '2024-01-13'
      },
      {
        id: 'MP004',
        studentName: '赵六',
        currentPoints: 65,
        rank: 4,
        addCount: 4,
        deductCount: 5,
        lastUpdate: '2024-01-12'
      },
      {
        id: 'MP005',
        studentName: '孙七',
        currentPoints: 92,
        rank: 5,
        addCount: 7,
        deductCount: 1,
        lastUpdate: '2024-01-11'
      }
    ])
    
    // 计算属性 - 使用简单逻辑
    const filteredRewards = computed(() => {
      let list = rewardsList.value
      
      // 按学生姓名筛选
      if (searchText.value) {
        list = list.filter(item => 
          item.studentName.includes(searchText.value)
        )
      }
      
      //rewardTotal.value = list.length

      // 分页
      const start = (rewardPage.value - 1) * rewardPageSize.value
      const end = start + rewardPageSize.value
      return list.slice(start, end)
    })
    // 新增：单独计算奖励总数
    const filteredRewardsCount = computed(() => {
      let list = rewardsList.value
      
      if (searchText.value) {
        list = list.filter(item => 
          item.studentName.includes(searchText.value)
        )
      }
      
      return list.length
    })

    // 更新分页总数
    watchEffect(() => {
      rewardTotal.value = filteredRewardsCount.value
    })

    
    // 计算过滤后的处分列表
    const filteredPunishments = computed(() => {
      let list = punishmentsList.value
      
      // 按学生姓名筛选
      if (punishmentSearchText.value) {
        list = list.filter(item => 
          item.studentName.includes(punishmentSearchText.value)
        )
      }
      
      // 按状态筛选
      if (punishmentStatus.value) {
        list = list.filter(item => item.status === punishmentStatus.value)
      }

      //punishmentTotal.value = list.length
      
      // 分页
      const start = (punishmentPage.value - 1) * punishmentPageSize.value
      const end = start + punishmentPageSize.value
      return list.slice(start, end)
    })
    // 新增：单独计算处分总数
    const filteredPunishmentsCount = computed(() => {
      let list = punishmentsList.value
      
      if (punishmentSearchText.value) {
        list = list.filter(item => 
          item.studentName.includes(punishmentSearchText.value)
        )
      }
      
      if (punishmentStatus.value) {
        list = list.filter(item => item.status === punishmentStatus.value)
      }
      
      return list.length
    })

    // 更新分页总数
    watchEffect(() => {
      punishmentTotal.value = filteredPunishmentsCount.value
    })

    // 处分类型处理函数
    const getPunishmentTypeTag = (type) => {
      switch(type) {
        case 'warning': return 'warning'
        case 'serious_warning': return 'warning'
        case 'demerit': return 'danger'
        case 'major_demerit': return 'danger'
        case 'probation': return 'info'
        default: return 'info'
      }
    }

    const getPunishmentTypeText = (type) => {
      switch(type) {
        case 'warning': return '警告'
        case 'serious_warning': return '严重警告'
        case 'demerit': return '记过'
        case 'major_demerit': return '记大过'
        case 'probation': return '留校察看'
        default: return '未知'
      }
    }

    // 处分状态处理函数
    const getPunishmentStatusTag = (status) => {
      switch(status) {
        case 'approved': return 'success'
        case 'pending': return 'warning'
        case 'revoked': return 'info'
        default: return 'info'
      }
    }

    const getPunishmentStatusText = (status) => {
      switch(status) {
        case 'approved': return '已通过'
        case 'pending': return '待审批'
        case 'revoked': return '已撤销'
        default: return '未知'
      }
    }

    // 奖励操作方法
    const searchRewards = () => {
      rewardPage.value = 1
      ElMessage.info(`搜索: ${searchText.value}`)
    }
    
    const handleAddReward = () => {
      //ElMessage.info('添加奖励功能开发中')
      currentReward.value = null // 设置为null表示添加新奖励
      showRewardDialog.value = true
    }
    
     // 添加查看奖励详情的方法（如果需要）
    const viewReward = (reward) => {
      currentReward.value = reward
      showRewardDialog.value = true
    }

    const handleRewardPageSizeChange = (size) => {
      rewardPageSize.value = size
      rewardPage.value = 1
    }
    
    const handleRewardPageChange = (page) => {
      rewardPage.value = page
    }
    
    // 处理保存奖励
    const handleSaveReward = (rewardData) => {
      if (currentReward.value) {
        // 编辑现有奖励
        const index = rewardsList.value.findIndex(r => r.id === currentReward.value.id)
        if (index !== -1) {
          rewardsList.value[index] = {
            ...rewardsList.value[index],
            ...rewardData,
            studentName: studentList.value.find(s => s.id === rewardData.studentId)?.name || '未知'
          }
          ElMessage.success('奖励更新成功')
        }
      } else {
        // 添加新奖励
        const newReward = {
          id: 'R' + (rewardsList.value.length + 1).toString().padStart(3, '0'),
          studentName: studentList.value.find(s => s.id === rewardData.studentId)?.name || '未知',
          title: rewardData.title,
          points: rewardData.points,
          status: '待审批' // 默认状态
        }
        rewardsList.value.unshift(newReward)
        ElMessage.success('奖励登记成功')
      }
      
      // 重置
      currentReward.value = null
      showRewardDialog.value = false
    }
    // 处分操作方法
    const searchPunishments = () => {
      punishmentPage.value = 1
      ElMessage.info(`搜索处分: ${punishmentSearchText.value}`)
    }

    const handleAddPunishment = () => {
      //ElMessage.info('打开处分登记对话框')
      currentPunishment.value = null // 设置为null表示添加新处分
      showPunishmentDialog.value = true
    }

    // 修改处分查看方法
    const viewPunishment = (punishment) => {
      currentPunishment.value = punishment
      // 可以弹出详情对话框或编辑对话框
      // 这里先简单处理，显示信息
      ElMessage.info(`查看处分: ${punishment.title}`)
      // 如果要做成可编辑的，可以这样：
      // showPunishmentDialog.value = true
    }

    // 修改处分编辑方法
    const editPunishment = (punishment) => {
      currentPunishment.value = punishment
      showPunishmentDialog.value = true
    }
    
    // 处理保存处分
    const handleSavePunishment = (punishmentData) => {
      if (currentPunishment.value) {
        // 编辑现有处分
        const index = punishmentsList.value.findIndex(p => p.id === currentPunishment.value.id)
        if (index !== -1) {
          punishmentsList.value[index] = {
            ...punishmentsList.value[index],
            ...punishmentData,
            studentName: studentList.value.find(s => s.id === punishmentData.studentId)?.name || '未知',
            createTime: currentPunishment.value.createTime || new Date().toLocaleString()
          }
          ElMessage.success('处分更新成功')
        }
      } else {
        // 添加新处分
        const newPunishment = {
          id: 'P' + (punishmentsList.value.length + 1).toString().padStart(3, '0'),
          studentName: studentList.value.find(s => s.id === punishmentData.studentId)?.name || '未知',
          studentId: punishmentData.studentId,
          type: punishmentData.type,
          title: punishmentData.title,
          points: punishmentData.points,
          description: punishmentData.description,
          basis: punishmentData.basis,
          status: 'pending', // 默认待审批状态
          createTime: new Date().toLocaleString('zh-CN'),
          canRevoke: punishmentData.type === 'warning' // 只有警告可以撤销
        }
        punishmentsList.value.unshift(newPunishment)
        ElMessage.success('处分登记成功')
      }
      
      // 重置
      currentPunishment.value = null
      showPunishmentDialog.value = false
    }

    const handlePunishmentPageSizeChange = (size) => {
      punishmentPageSize.value = size
      punishmentPage.value = 1
    }

    const handlePunishmentPageChange = (page) => {
      punishmentPage.value = page
    }

    // 计算过滤后的德育分列表
    const filteredPoints = computed(() => {
      let list = pointsList.value
      
      // 按学生姓名筛选
      if (pointsSearchText.value) {
        list = list.filter(item => 
          item.studentName.includes(pointsSearchText.value)
        )
      }
      
      //更新总数（基于筛选后的结果）
      //pointsTotal.value = list.length
      
      // 分页
      const start = (pointsPage.value - 1) * pointsPageSize.value
      const end = start + pointsPageSize.value
      return list.slice(start, end)
    })

    // 新增：单独计算德育分总数
    const filteredPointsCount = computed(() => {
      let list = pointsList.value
      
      if (pointsSearchText.value) {
        list = list.filter(item => 
          item.studentName.includes(pointsSearchText.value)
        )
      }
      
      return list.length
    })

    // 更新分页总数
    watchEffect(() => {
      pointsTotal.value = filteredPointsCount.value
    })

    // 分数等级分类
    const getPointsLevelClass = (points) => {
      if (points >= 90) return 'points-excellent'
      if (points >= 80) return 'points-good'
      if (points >= 60) return 'points-average'
      return 'points-poor'
    }

    // 操作方法
    const searchPoints = () => {
      pointsPage.value = 1 
      ElMessage.info(`搜索德育分: ${pointsSearchText.value}`)
    }

    const viewPointsDetail = (student) => {
      ElMessage.info(`查看德育分详情: ${student.studentName}`)
    }

    const handleAddPoints = (student) => {
      ElMessage.info(`为 ${student.studentName} 加分`)
    }

    const handleDeductPoints = (student) => {
      ElMessage.info(`为 ${student.studentName} 扣分`)
    }

    // 德育分分页方法
    const handlePointsPageSizeChange = (size) => {
      pointsPageSize.value = size
      pointsPage.value = 1
    }

    const handlePointsPageChange = (page) => {
      pointsPage.value = page
    }

    // 生命周期
    onMounted(() => {
      console.log('RewardsPunishments 组件挂载')
      isMounted.value = true
      punishmentTotal.value = punishmentsList.value.length
      rewardTotal.value = rewardsList.value.length
      pointsTotal.value = pointsList.value.length
      
      // 模拟加载
      rewardsLoading.value = true
      punishmentsLoading.value = true
      pointsLoading.value = true
      setTimeout(() => {
        if (isMounted.value) {
          rewardsLoading.value = false
          punishmentsLoading.value = false
          pointsLoading.value = false
        }
      }, 800)
    })
    
    onUnmounted(() => {
      console.log('RewardsPunishments 组件卸载')
      isMounted.value = false
    })
    
    return {
      // 响应式变量
      isMounted,
      activeTab,
      rewardsLoading,
      rewardPage,
      rewardPageSize,
      rewardTotal,
      searchText,
      punishmentSearchText,
      punishmentStatus,
      punishmentPage,
      punishmentPageSize,
      punishmentTotal,
      punishmentsLoading,
      pointsLoading,           
      pointsSearchText,
      pointsPage,      
      pointsPageSize,    
      pointsTotal,            
      
      // 数据列表
      rewardsList,
      punishmentsList,
      pointsList,
      
      // 计算属性
      filteredRewards,
      filteredPunishments,
      filteredPoints, 
      
      // 奖励相关方法
      searchRewards,
      handleExport,
      handleAddReward,
      handleRewardPageSizeChange,
      handleRewardPageChange,
      // 新增的响应式变量和方法
      showRewardDialog,
      currentReward,
      studentList,
    
      // 新增的方法
      viewReward,
      handleSaveReward,

      // 处分相关方法
      searchPunishments,
      handleAddPunishment,
      viewPunishment,
      editPunishment,
      handlePunishmentPageSizeChange,
      handlePunishmentPageChange,
      
      // 处分处理函数
      getPunishmentTypeTag,
      getPunishmentTypeText,
      getPunishmentStatusTag,
      getPunishmentStatusText,

      // 新增处分相关变量和方法
      showPunishmentDialog,
      currentPunishment,
      handleSavePunishment,
      
      // 德育分相关方法
      getPointsLevelClass,
      searchPoints,
      viewPointsDetail,
      handleDeductPoints,
      handleAddPoints,
      handlePointsPageSizeChange,
      handlePointsPageChange,

      exportRewards,
      exportPunishments,
      exportPoints
    }
  }
}
</script>

<style scoped>
.rewards-punishments {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.module-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.title {
  font-size: 16px;
  font-weight: bold;
}

.summary-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.student-count {
  font-size: 14px;
  color: #666;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.rewards-section {
  padding-top: 10px;
}

.rewards-filter {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.punishments-section {
  padding-top: 10px;
}

.punishments-filter {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 添加德育分相关样式 */
.moral-points-section {
  padding-top: 10px;
}

.moral-points-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.search-container {
  display: flex;
  align-items: center;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  min-width: 200px;
}

.stats-content {
  text-align: center;
  padding: 12px 0;
}

.stats-label {
  color: #666;
  font-size: 14px;
  margin-bottom: 8px;
}

.stats-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
}

.points-total {
  font-size: 18px;
  font-weight: bold;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
}

.points-excellent {
  color: #67C23A;
  background-color: #f0f9eb;
}

.points-good {
  color: #409EFF;
  background-color: #ecf5ff;
}

.points-average {
  color: #E6A23C;
  background-color: #fdf6ec;
}

.points-poor {
  color: #F56C6C;
  background-color: #fef0f0;
}

.points-rank {
  text-align: center;
}

@media (max-width: 768px) {
  .moral-points-header {
    flex-direction: column;
  }
  
  .stats-cards {
    width: 100%;
  }
}
</style>