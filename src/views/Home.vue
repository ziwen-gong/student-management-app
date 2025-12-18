<template>
  <div class="home">
    <h1>欢迎使用学生管理系统</h1>
    <p>登录成功！这里是系统首页</p>
    <el-button @click="handleLogout">退出登录</el-button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const handleLogout = async () => {
  await userStore.logout()
  ElMessage.success('退出成功')
  router.push('/login')
}
</script>

<style scoped>
.home {
  text-align: center;
  padding: 50px;
}
</style>