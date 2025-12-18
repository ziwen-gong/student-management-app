import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/login/login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { requiresAuth: true }
  },
  // 管理员路由
  {
    path: '/admin',
    component: () => import('@/components/layout/Layout.vue'),
    meta: { requiresAuth: true, roles: ['admin'] },
    redirect: '/admin/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: { title: '控制台', icon: 'Monitor' }
      },
      {
        path: 'students',
        name: 'StudentManagement',
        component: () => import('@/views/admin/StudentManagement.vue'),
        meta: { title: '学生管理', icon: 'User' }
      },
      {
        path: 'teachers',
        name: 'TeacherManagement',
        component: () => import('@/views/admin/TeacherManagement.vue'),
        meta: { title: '教师管理', icon: 'User' }
      },
      {
        path: 'courses',
        name: 'CourseManagement',
        component: () => import('@/views/admin/CourseManagement.vue'),
        meta: { title: '课程管理', icon: 'Notebook' }
      },
      {
        path: 'roles',
        name: 'RoleManagement',
        component: () => import('@/views/admin/RoleManagement.vue'),
        meta: { title: '角色管理', icon: 'UserFilled'}
      },
      {
        path: 'classes',
        name: 'ClassManagement',
        component: () => import('@/views/admin/ClassManagement.vue'),
        meta: { title: '班级管理', icon: 'OfficeBuilding' }
      }
    ]
  },
  // 班主任路由
  {
    path: '/teacher',
    component: () => import('@/components/layout/Layout.vue'),
    meta: { requiresAuth: true, roles: ['teacher'] },
    redirect: '/teacher/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'TeacherDashboard',
        component: () => import('@/views/teacher/Dashboard.vue'),
        meta: { title: '工作台', icon: 'Monitor' }
      },
      {
        path: 'attendance',
        name: 'AttendanceManagement',
        component: () => import('@/views/teacher/AttendanceManagement.vue'),
        meta: { title: '考勤管理', icon: 'Calendar' }
      },
      {
        path: 'students',
        name: 'ClassStudents',
        component: () => import('@/views/teacher/ClassStudents.vue'),
        meta: { title: '班级学生', icon: 'User' }
      },
      {
        path: 'scores',
        name: 'TeacherScores',  // 确保name唯一
        component: () => import('@/views/teacher/ScoreManagement.vue'),
        meta: { 
          title: '成绩管理', 
          icon: 'Trophy'
        }
      },
      {
        path: 'communication',
        name: 'ParentCommunication',
        component: () => import('@/views/teacher/ParentCommunication.vue'),
        meta: { 
          title: '家校沟通', 
          icon: 'ChatDotRound'  // 或使用 'Message' 图标
        }
      },
      {
        path: 'rewards',
        name: 'RewardsPunishments',
        component: () => import('@/views/teacher/RewardsPunishments.vue'),
        meta: { 
          title: '奖惩管理', 
          icon: 'medal' // 可以使用奖章图标
        }
      }
    ]
  },
  // 科任老师路由
  {
    path: '/subject-teacher',
    component: () => import('@/components/layout/Layout.vue'),
    meta: { requiresAuth: true, roles: ['subject-teacher', 'subject_teacher', '科任教师', 'subjectTeacher', 'teacher'] },
    redirect: '/subject-teacher/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'SubjectTeacherDashboard',
        component: () => import('@/views/subject-teacher/Dashboard.vue'),
        meta: { title: '教学台', icon: 'Monitor' }
      },
      {
        path: 'grades',
        name: 'GradeManagement',
        component: () => import('@/views/subject-teacher/GradeManagement.vue'),
        meta: { title: '成绩管理', icon: 'Document' }
      },
      {
        path: 'courses',
        name: 'SubjectTeacherCourses',
        component: () => import('@/views/subject-teacher/MyCourses.vue'),
        meta: { title: '我的课程', icon: 'Notebook' }
      },
      // 新增：课堂考勤功能
      {
        path: 'attendance',
        name: 'ClassAttendance',
        component: () => import('@/views/subject-teacher/ClassAttendance.vue'),
        meta: { title: '课堂考勤', icon: 'Calendar' }
      }
    ]
  },
  // 学生路由
  {
    path: '/student',
    component: () => import('@/components/layout/Layout.vue'),
    meta: { requiresAuth: true, roles: ['student'] },
    redirect: '/student/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'StudentDashboard',
        component: () => import('@/views/student/Dashboard.vue'),
        meta: { title: '学习台', icon: 'Monitor' }
      },
      {
        path: 'courses',
        name: 'MyCourses',
        component: () => import('@/views/student/MyCourses.vue'),
        meta: { title: '我的课程', icon: 'Notebook' }
      },
      {
        path: 'grades',
        name: 'MyGrades',
        component: () => import('@/views/student/MyGrades.vue'),
        meta: { title: '我的成绩', icon: 'Document' }
      },
      {
        path: 'attendance',
        name: 'MyAttendance',
        component: () => import('@/views/student/MyAttendance.vue'),
        meta: { title: '我的考勤', icon: 'Calendar' }
      },
      {
        path: 'scores',
        name: 'ScoreManagement',
        component: () => import('@/views/teacher/ScoreManagement.vue'),
        meta: { title: '成绩管理', icon: 'Trophy' }
      }
    ]
  },
  // 家长路由
  {
    path: '/parent',
    component: () => import('@/components/layout/Layout.vue'),
    meta: { requiresAuth: true, roles: ['parent'] },
    redirect: '/parent/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'ParentDashboard',
        component: () => import('@/views/parent/Dashboard.vue'),
        meta: { title: '家长台', icon: 'Monitor' }
      },
      {
        path: 'child-info',
        name: 'ChildInfo',
        component: () => import('@/views/parent/ChildInfo.vue'),
        meta: { title: '孩子信息', icon: 'User' }
      },
      {
        path: 'grades',
        name: 'ChildGrades',
        component: () => import('@/views/parent/ChildGrades.vue'),
        meta: { title: '成绩查看', icon: 'Document' }
      },
      {
        path: 'messages',
        name: 'Messages',
        component: () => import('@/views/parent/Messages.vue'),
        meta: { title: '家校消息', icon: 'ChatDotRound' }
      }
    ]
  },
  // 错误页面
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue')
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue')
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const token = userStore.token
  const userInfo = userStore.userInfo

  // 不需要认证的页面直接放行
  if (!to.meta.requiresAuth) {
    next()
    return
  }

  // 需要认证但未登录
  if (!token) {
    next('/login')
    return
  }

  // 检查角色权限
  if (to.meta.roles && userInfo.role) {
    const hasRole = to.meta.roles.includes(userInfo.role)
    if (!hasRole) {
      next('/403')
      return
    }
  }

  next()
})

export default router