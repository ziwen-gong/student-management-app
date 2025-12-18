<template>
  <div class="login-container">
    <div class="login-background">
      <div class="background-overlay"></div>
      <div class="welcome-text">
        <h1>学生管理系统</h1>
        <p>全面管理学生信息，助力教育信息化</p>
      </div>
    </div>
    
    <div class="login-form-wrapper">
      <div class="login-form">
        <div class="login-header">
          <h2>用户登录</h2>
          <p>请选择身份并输入账号信息</p>
        </div>
        
        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form-content"
          label-position="top"
        >
          <el-form-item label="登录身份" prop="role">
            <el-select
              v-model="loginForm.role"
              placeholder="请选择您的身份"
              size="large"
              @change="handleRoleChange"
            >
              <el-option
                v-for="role in roleOptions"
                :key="role.value"
                :label="role.label"
                :value="role.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item :label="usernameLabel" prop="username">
            <el-input
              v-model="loginForm.username"
              :placeholder="usernamePlaceholder"
              size="large"
            >
              <template #prefix>
                <el-icon><User /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              size="large"
              show-password
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <el-icon><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              class="login-btn"
              :loading="loading"
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '立即登录' }}
            </el-button>
          </el-form-item>
        </el-form>

        <div class="login-tips">
          <p>温馨提示：</p>
          <ul>
            <li>请根据您的身份选择正确的登录方式</li>
            <li>首次登录请使用初始密码，建议及时修改</li>
            <li>如遇登录问题，请联系系统管理员</li>
          </ul>
        </div>

        <div class="login-footer">
          <p>© 2024 学生管理系统 版本 1.0.0</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref()
const loading = ref(false)

const roleOptions = [
  { value: 'admin', label: '系统管理员' },
  { value: 'teacher', label: '班主任' },
  { value: 'subject_teacher', label: '科任老师' },
  { value: 'student', label: '学生' },
  { value: 'parent', label: '家长' }
]

const loginForm = reactive({
  role: '',
  username: '',
  password: ''
})


const validateUsername = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入用户名'))
    return
  }
  
  if (loginForm.role === 'admin') {
    const adminPattern = /^admin\d{3}$/
    if (!adminPattern.test(value)) {
      callback(new Error('管理员账号格式应为"admin"加三位数字'))
    } else {
      callback()
    }
  } else if (loginForm.role === 'teacher') {
    const teacherPattern = /^T\d{6}$/
    if (!teacherPattern.test(value)) {
      callback(new Error('班主任工号格式应为"T"加六位数字'))
    } else {
      callback()
    }
  } else if (loginForm.role === 'subject_teacher') {
    const teacherPattern = /^ST\d{6}$/
    if (!teacherPattern.test(value)) {
      callback(new Error('科任老师工号格式应为"ST"加六位数字'))
    } else {
      callback()
    }
  } else if (loginForm.role === 'parent') {
    const teacherPattern = /^P\d{6}$/
    if (!teacherPattern.test(value)) {
      callback(new Error('家长账号格式应为"P"加六位数字'))
    } else {
      callback()
    }
  } else if (loginForm.role === 'student') {
    const teacherPattern = /^\d{6}$/
    if (!teacherPattern.test(value)) {
      callback(new Error('学生学号格式应为六位数字'))
    } else {
      callback()
    }
  }
  else {
    callback()
  }
}


const loginRules = {
  role: [{ required: true, message: '请选择登录身份', trigger: 'change' }],
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' },
             { validator: validateUsername, trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

const usernameLabel = computed(() => {
  const labels = {
    admin: '管理员账号',
    teacher: '班主任工号',
    subject_teacher: '科任老师工号',
    student: '学生学号',
    parent: '家长账号'
  }
  return labels[loginForm.role] || '用户名'
})

const usernamePlaceholder = computed(() => {
  const placeholders = {
    admin: '请输入管理员账号',
    teacher: '请输入班主任工号',
    subject_teacher: '请输入科任老师工号',
    student: '请输入学生学号',
    parent: '请输入家长账号'
  }
  return placeholders[loginForm.role] || '请输入用户名'
})

// 添加跳转函数
const getDefaultRoute = (role) => {
  const routeMap = {
    admin: '/admin/dashboard',
    teacher: '/teacher/dashboard',
    subject_teacher: '/subject-teacher/dashboard',
    student: '/student/dashboard',
    parent: '/parent/dashboard'
  }
  return routeMap[role] || '/home'
}

const handleRoleChange = () => {
  // 切换角色时清空用户名
  loginForm.username = ''
  loginForm.password = ''
  // 清除表单验证状态
  if (loginFormRef.value) {
    loginFormRef.value.clearValidate()
  }
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    const valid = await loginFormRef.value.validate()
    if (!valid) return

    loading.value = true
    
    if (loginForm.role === 'admin') {
      // 验证管理员账号格式
      const adminPattern = /^admin\d{3}$/
      if (!adminPattern.test(loginForm.username)) {
        ElMessage.error('账号或者密码错误，请重新登录')
        loading.value = false
        return
      }
      
      // 模拟登录成功
      const success = await userStore.login(loginForm)
      
      if (success) {
        ElMessage.success('登录成功')
        const defaultRoute = getDefaultRoute(loginForm.role)
        router.push(defaultRoute)
      } else {
        ElMessage.error('账号或者密码错误，请重新登录')
      }
    } else if (loginForm.role === 'teacher') {
      // 验证班主任工号格式
      const teacherPattern = /^T\d{6}$/
      if (!teacherPattern.test(loginForm.username)) {
        ElMessage.error('账号或者密码错误，请重新登录')
        loading.value = false
        return
      }
      
      // 模拟登录成功
      const success = await userStore.login(loginForm)
      
      if (success) {
        ElMessage.success('登录成功')
        const defaultRoute = getDefaultRoute(loginForm.role)
        router.push(defaultRoute)
      } else {
        ElMessage.error('账号或者密码错误，请重新登录')
      }
    } else if (loginForm.role === 'subject_teacher') {
      // 添加：科任老师验证逻辑
      // 验证科任老师工号格式
      const subjectTeacherPattern = /^ST\d{6}$/
      if (!subjectTeacherPattern.test(loginForm.username)) {
        ElMessage.error('账号或者密码错误，请重新登录')
        loading.value = false
        return
      }
      
      // 模拟登录成功
      const success = await userStore.login(loginForm)
      
      if (success) {
        ElMessage.success('登录成功')
        const defaultRoute = getDefaultRoute(loginForm.role)
        router.push(defaultRoute)
      } else {
        ElMessage.error('账号或者密码错误，请重新登录')
      }
    } else if (loginForm.role === 'student') {
      
      const subjectTeacherPattern = /^\d{6}$/
      if (!subjectTeacherPattern.test(loginForm.username)) {
        ElMessage.error('账号或者密码错误，请重新登录')
        loading.value = false
        return
      }
      
      // 模拟登录成功
      const success = await userStore.login(loginForm)
      
      if (success) {
        ElMessage.success('登录成功')
        const defaultRoute = getDefaultRoute(loginForm.role)
        router.push(defaultRoute)
      } else {
        ElMessage.error('账号或者密码错误，请重新登录')
      }
    } else if (loginForm.role === 'parent') {
      
      const subjectTeacherPattern = /^P\d{6}$/
      if (!subjectTeacherPattern.test(loginForm.username)) {
        ElMessage.error('账号或者密码错误，请重新登录')
        loading.value = false
        return
      }
      
      // 模拟登录成功
      const success = await userStore.login(loginForm)
      
      if (success) {
        ElMessage.success('登录成功')
        const defaultRoute = getDefaultRoute(loginForm.role)
        router.push(defaultRoute)
      } else {
        ElMessage.error('账号或者密码错误，请重新登录')
      }
    }
    else {
      // 其他角色的登录逻辑保持不变
      const success = await userStore.login(loginForm)
      
      if (success) {
        ElMessage.success('登录成功')
        const defaultRoute = getDefaultRoute(loginForm.role)
        router.push(defaultRoute)
      } else {
        ElMessage.error('登录失败，请检查账号密码')
      }
    }
  } catch (error) {
    // 表单验证失败时的错误提示
    if (error.message && (error.message.includes('格式应为') || error.message.includes('密码错误'))) {
      ElMessage.error('账号或者密码错误，请重新登录')
    } else {
      ElMessage.error(error.message || '登录失败，请重新登录')
    }
  } finally {
    loading.value = false
  }
}

// 开发时默认值（测试用）
//loginForm.role = 'admin'
//loginForm.username = 'admin001'
//loginForm.password = '123456'
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  background: #f5f7fa;
}

.login-background {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  position: relative;
  overflow: hidden;
}

.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
}

.welcome-text {
  position: relative;
  z-index: 1;
  text-align: center;
}

.welcome-text h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  font-weight: 300;
}

.welcome-text p {
  font-size: 1.2rem;
  opacity: 0.9;
}

.login-form-wrapper {
  width: 480px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
}

.login-form {
  width: 360px;
  padding: 20px;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header h2 {
  color: #303133;
  margin-bottom: 8px;
  font-size: 28px;
  font-weight: 500;
}

.login-header p {
  color: #909399;
  font-size: 14px;
}

.login-form-content {
  margin-bottom: 30px;
}

.login-btn {
  width: 100%;
  margin-top: 10px;
  height: 44px;
  font-size: 16px;
}

.login-tips {
  background: #f0f9ff;
  border: 1px solid #e1f5fe;
  border-radius: 4px;
  padding: 16px;
  margin-bottom: 20px;
}

.login-tips p {
  color: #1890ff;
  font-weight: 500;
  margin-bottom: 8px;
}

.login-tips ul {
  color: #606266;
  font-size: 12px;
  line-height: 1.6;
}

.login-tips li {
  margin-bottom: 4px;
}

.login-footer {
  text-align: center;
  color: #c0c4cc;
  font-size: 12px;
  border-top: 1px solid #ebeef5;
  padding-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }
  
  .login-background {
    display: none;
  }
  
  .login-form-wrapper {
    width: 100%;
    box-shadow: none;
  }
}
</style>