<template>
  <div class="layout-container">
    <!-- 侧边栏 -->
    <Sidebar :collapse="isCollapse" />
    
    <!-- 主内容区 -->
    <div class="main-container" :class="{ 'collapsed': isCollapse }">
      <!-- 顶部导航 -->
      <Header @toggle-sidebar="toggleSidebar" />
      
      <!-- 标签页 -->
      <TagsView v-if="showTags" />
      
      <!-- 主要内容 -->
      <div class="app-main">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import Sidebar from './Sidebar.vue'
import Header from './Header.vue'
import TagsView from './TagsView.vue'

export default {
  name: 'Layout',
  components: {
    Sidebar,
    Header,
    TagsView
  },
  setup() {
    const isCollapse = ref(false)
    const showTags = ref(true) // 是否显示标签页

    const toggleSidebar = () => {
      isCollapse.value = !isCollapse.value
    }

    return {
      isCollapse,
      showTags,
      toggleSidebar
    }
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  display: flex;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.28s;
  margin-left: 210px;
  min-height: 100vh;
}

.main-container.collapsed {
  margin-left: 64px;
}

.app-main {
  flex: 1;
  padding: 20px;
  background-color: #f0f2f5;
  overflow: auto;
}

/* 页面切换动画 */
.fade-transform-leave-active,
.fade-transform-enter-active {
  transition: all 0.5s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>