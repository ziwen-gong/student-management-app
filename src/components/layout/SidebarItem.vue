<template>
  <template v-if="!item.meta || !item.meta.hidden">
    <el-menu-item
      v-if="!hasChildren"
      :index="resolvePath(item.path)"
      @click="handleLink"
    >
      <el-icon v-if="item.meta && item.meta.icon">
        <component :is="item.meta.icon" />
      </el-icon>
      <template #title>
        <span>{{ item.meta?.title }}</span>
      </template>
    </el-menu-item>

    <el-sub-menu v-else :index="resolvePath(item.path)">
      <template #title>
        <el-icon v-if="item.meta && item.meta.icon">
          <component :is="item.meta.icon" />
        </el-icon>
        <span>{{ item.meta?.title }}</span>
      </template>
      <sidebar-item
        v-for="child in item.children"
        :key="child.path"
        :item="child"
        :base-path="resolvePath(child.path)"
        :is-collapse="isCollapse"
      />
    </el-sub-menu>
  </template>
</template>

<script>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { isExternal } from '@/utils/validate'

export default {
  name: 'SidebarItem',
  props: {
    item: {
      type: Object,
      required: true
    },
    basePath: {
      type: String,
      default: ''
    },
    isCollapse: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const router = useRouter()

    const hasChildren = computed(() => {
      return props.item.children && props.item.children.length > 0
    })

    const resolvePath = (routePath) => {
      if (isExternal(routePath)) {
        return routePath
      }
      if (isExternal(props.basePath)) {
        return props.basePath
      }
      return props.basePath + '/' + routePath
    }

    const handleLink = () => {
      if (props.item.path) {
        router.push(resolvePath(props.item.path))
      }
    }

    return {
      hasChildren,
      resolvePath,
      handleLink
    }
  }
}
</script>