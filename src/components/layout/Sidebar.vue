<template>
  <div class="sidebar-container" :class="{ 'is-collapse': collapse }">
    <!-- Logo -->
    <div class="logo-container">
      <div class="logo">
        <span>SM</span>
      </div>
      <span v-if="!collapse" class="logo-text">学生管理系统</span>
    </div>

    <!-- 菜单 -->
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :collapse="collapse"
        :unique-opened="false"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        router
      >
        <sidebar-item
          v-for="route in permissionRoutes"
          :key="route.path"
          :item="route"
          :base-path="route.path"
          :is-collapse="collapse"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import SidebarItem from './SidebarItem.vue'

export default {
  name: 'Sidebar',
  components: {
    SidebarItem
  },
  props: {
    collapse: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const route = useRoute()
    const userStore = useUserStore()

    // 使用 props.collapse 来避免ESLint警告
    console.log('Sidebar collapsed:', props.collapse)

    const activeMenu = computed(() => {
      const { meta, path } = route
      return meta.activeMenu || path
    })

    const permissionRoutes = computed(() => {
      const userRole = userStore.userInfo.role
      const roleRoutes = {
        admin: [
          {
            path: '/admin/dashboard',
            meta: { title: '控制台', icon: 'Monitor' }
          },
          {
            path: '/admin/students',
            meta: { title: '学生管理', icon: 'User' }
          },
          {
            path: '/admin/teachers',
            meta: { title: '教师管理', icon: 'User' }
          },
          {
            path: '/admin/courses',
            meta: { title: '课程管理', icon: 'Notebook' }
          },
          {
            path: '/admin/roles',
            meta: { title: '角色管理', icon: 'UserFilled' }  // 添加角色管理菜单
          }
        ],
        teacher: [
          {
            path: '/teacher/dashboard',
            meta: { title: '工作台', icon: 'Monitor' }
          },
          {
            path: '/teacher/attendance',
            meta: { title: '考勤管理', icon: 'Calendar' }
          },
          {
            path: '/teacher/students',
            meta: { title: '班级学生', icon: 'User' }
          },
          {
            path: '/teacher/courses',
            meta: { title: '我的课程', icon: 'Notebook' }
          }
        ],
        subject_teacher: [
          {
            path: '/subject-teacher/dashboard',
            meta: { title: '教学台', icon: 'Monitor' }
          },
          {
            path: '/subject-teacher/grades',
            meta: { title: '成绩管理', icon: 'Document' }
          },
          {
            path: '/subject-teacher/courses',
            meta: { title: '我的课程', icon: 'Notebook' }
          }
        ],
        student: [
          {
            path: '/student/dashboard',
            meta: { title: '学习台', icon: 'Monitor' }
          },
          {
            path: '/student/courses',
            meta: { title: '我的课程', icon: 'Notebook' }
          },
          {
            path: '/student/grades',
            meta: { title: '我的成绩', icon: 'Document' }
          },
          {
            path: '/student/attendance',
            meta: { title: '我的考勤', icon: 'Calendar' }
          }
        ],
        parent: [
          {
            path: '/parent/dashboard',
            meta: { title: '家长台', icon: 'Monitor' }
          },
          {
            path: '/parent/child-info',
            meta: { title: '孩子信息', icon: 'User' }
          },
          {
            path: '/parent/grades',
            meta: { title: '成绩查看', icon: 'Document' }
          },
          {
            path: '/parent/messages',
            meta: { title: '家校消息', icon: 'ChatDotRound' }
          }
        ]
      }
      
      return roleRoutes[userRole] || []
    })

    return {
      activeMenu,
      permissionRoutes
    }
  }
}
</script>

<style scoped>
.sidebar-container {
  width: 210px;
  height: 100vh;
  background-color: #304156;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1001;
  transition: width 0.28s;
}

.sidebar-container.is-collapse {
  width: 64px;
}

.logo-container {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #2b2f3a;
}

.logo {
  width: 32px;
  height: 32px;
  background: #409EFF;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 14px;
}

.logo-text {
  margin-left: 12px;
  color: #fff;
  font-weight: 600;
  font-size: 16px;
  white-space: nowrap;
}

:deep(.scrollbar-wrapper) {
  overflow-x: hidden !important;
}

:deep(.el-menu) {
  border: none;
}

:deep(.el-menu--collapse) {
  width: 64px;
}
</style>