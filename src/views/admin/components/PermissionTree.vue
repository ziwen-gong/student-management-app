<template>
  <div class="permission-tree">
    <div class="tree-header">
      <span>权限配置</span>
      <el-button link @click="handleSelectAll">全选</el-button>
      <el-button link @click="handleClearAll">清空</el-button>
    </div>
    <el-tree
      ref="treeRef"
      :data="permissionTree"
      :props="treeProps"
      node-key="id"
      show-checkbox
      :default-expand-all="true"
      :check-strictly="false"
      @check="handleCheck"
    >
      <template #default="{ data }">
        <span class="tree-node">
          <span class="node-label">{{ data.name }}</span>
          <span v-if="data.description" class="node-description">
            {{ data.description }}
          </span>
        </span>
      </template>
    </el-tree>
  </div>
</template>

<script>
import { ref, watch, onMounted } from 'vue'

export default {
  name: 'PermissionTree',
  props: {
    modelValue: {
      type: Array,
      default: () => []
    },
    permissionTree: {
      type: Array,
      default: () => []
    }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const treeRef = ref()
    
    const treeProps = {
      children: 'children',
      label: 'name'
    }

    // 将权限数组转换为树组件的选中状态
    const setCheckedKeys = (permissions) => {
      if (treeRef.value) {
        treeRef.value.setCheckedKeys(permissions)
      }
    }

    // 获取所有叶子节点的权限ID
    const getLeafPermissions = (treeData) => {
      const leafPermissions = []
      
      const traverse = (nodes) => {
        nodes.forEach(node => {
          if (node.children && node.children.length > 0) {
            traverse(node.children)
          } else {
            // 只有叶子节点才是具体的权限
            leafPermissions.push(node.id)
          }
        })
      }
      
      traverse(treeData)
      return leafPermissions
    }

    // 全选
    const handleSelectAll = () => {
      if (treeRef.value) {
        const allLeafPermissions = getLeafPermissions(props.permissionTree)
        treeRef.value.setCheckedKeys(allLeafPermissions)
        emit('update:modelValue', allLeafPermissions)
      }
    }

    // 清空
    const handleClearAll = () => {
      if (treeRef.value) {
        treeRef.value.setCheckedKeys([])
        emit('update:modelValue', [])
      }
    }

    // 选择变化
    const handleCheck = (checkedData, checkedInfo) => {
      const checkedKeys = checkedInfo.checkedKeys
      
      // 只返回叶子节点的权限（具体的操作权限）
      const leafPermissions = getLeafPermissions(props.permissionTree)
      const selectedPermissions = checkedKeys.filter(key => 
        leafPermissions.includes(key)
      )
      
      emit('update:modelValue', selectedPermissions)
    }

    // 监听权限树数据变化
    watch(() => props.permissionTree, (newTree) => {
      if (newTree && newTree.length > 0) {
        // 树数据加载完成后设置选中状态
        setTimeout(() => {
          setCheckedKeys(props.modelValue)
        }, 100)
      }
    })

    // 监听选中的权限变化
    watch(() => props.modelValue, (newPermissions) => {
      setCheckedKeys(newPermissions)
    })

    onMounted(() => {
      if (props.permissionTree && props.permissionTree.length > 0) {
        setCheckedKeys(props.modelValue)
      }
    })

    return {
      treeRef,
      treeProps,
      handleSelectAll,
      handleClearAll,
      handleCheck
    }
  }
}
</script>

<style scoped>
.permission-tree {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
  max-height: 400px;
  overflow-y: auto;
}

.tree-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.tree-header span {
  font-weight: 600;
  color: #303133;
}

.tree-node {
  display: flex;
  align-items: center;
  width: 100%;
}

.node-label {
  flex: 1;
}

.node-description {
  font-size: 12px;
  color: #909399;
  margin-left: 8px;
}

:deep(.el-tree-node__content) {
  height: 36px;
}

:deep(.el-tree) {
  background: transparent;
}
</style>