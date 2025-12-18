<template>
  <div class="error-page">
    <div class="error-content">
      <el-result 
        :icon="Warning" 
        title="403" 
        sub-title="抱歉，您没有访问此页面的权限"
      >
        <template #extra>
          <el-button type="primary" @click="$router.push('/')">返回首页</el-button>
        </template>
      </el-result>
    </div>
  </div>
</template>

<script setup>
import { Warning } from '@element-plus/icons-vue'
</script>

<style scoped>
.error-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
}

.error-content {
  text-align: center;
}
</style>