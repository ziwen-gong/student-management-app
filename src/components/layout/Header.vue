<template>
  <div class="header-container">
    <div class="header-left">
      <!-- 折叠按钮 -->
      <div class="collapse-btn" @click="toggleSidebar">
        <el-icon v-if="!collapse"><Fold /></el-icon>
        <el-icon v-else><Expand /></el-icon>
      </div>
      
      <!-- 面包屑 -->
      <el-breadcrumb separator="/">
        <el-breadcrumb-item v-for="item in breadcrumb" :key="item.path">
          {{ item.meta.title }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="header-right">
      <!-- 全屏 -->
      <div class="header-item" @click="toggleFullScreen">
        <el-tooltip effect="dark" :content="isFullscreen ? '退出全屏' : '全屏'" placement="bottom">
          <el-icon><FullScreen /></el-icon>
        </el-tooltip>
      </div>

      <!-- 用户信息 -->
      <el-dropdown @command="handleCommand">
        <span class="user-info">
          <el-avatar :size="32" :src="userStore.userInfo.avatar || ''">
            {{ userStore.userInfo.name?.charAt(0) }}
          </el-avatar>
          <span class="user-name">{{ userStore.userInfo.name }}</span>
          <el-icon><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><User /></el-icon>个人信息
            </el-dropdown-item>
            <el-dropdown-item command="settings">
              <el-icon><Setting /></el-icon>设置
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><SwitchButton /></el-icon>退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage, ElMessageBox } from 'element-plus'
// 明确导出使用的图标组件，避免ESLint误报
import { 
  FullScreen, 
  Fold, 
  Expand, 
  ArrowDown, 
  User, 
  Setting, 
  SwitchButton 
} from '@element-plus/icons-vue'

export default {
  name: 'Header',
  emits: ['toggleSidebar'],
  components: {
    // 注册组件以明确使用
    FullScreen,
    Fold,
    Expand, 
    ArrowDown,
    User,
    Setting,
    SwitchButton
  },
  setup(props, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const userStore = useUserStore()

    const collapse = ref(false)
    const isFullscreen = ref(false)

    const breadcrumb = computed(() => {
      const matched = route.matched.filter(item => item.meta && item.meta.title)
      return matched
    })

    const toggleSidebar = () => {
      collapse.value = !collapse.value
      emit('toggleSidebar', collapse.value)
    }

    const toggleFullScreen = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen()
        isFullscreen.value = true
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen()
          isFullscreen.value = false
        }
      }
    }

    const handleCommand = async (command) => {
      switch (command) {
        case 'logout':
          await handleLogout()
          break
        case 'profile':
          router.push('/profile')
          break
        case 'settings':
          router.push('/settings')
          break
      }
    }

    const handleLogout = async () => {
      try {
        await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await userStore.logout()
        ElMessage.success('退出成功')
        router.push('/login')
      } catch (error) {
        // 用户取消退出
      }
    }

    return {
      collapse,
      isFullscreen,
      breadcrumb,
      userStore,
      toggleSidebar,
      toggleFullScreen,
      handleCommand
    }
  }
}
</script>

<style scoped>
.header-container {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  margin-right: 20px;
  color: #5a5e66;
}

.header-right {
  display: flex;
  align-items: center;
}

.header-item {
  padding: 0 12px;
  cursor: pointer;
  color: #5a5e66;
  font-size: 18px;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 0 8px;
}

.user-name {
  margin: 0 8px;
  font-size: 14px;
  color: #606266;
}
</style>