import { reactive, toRefs } from 'vue'

export function useUserStore() {
  const state = reactive({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}'),
    roles: []
  })

  const login = async (loginForm) => {
    try {
      // 模拟登录成功
      return new Promise((resolve) => {
        setTimeout(() => {
          state.token = 'mock-token-' + Date.now()
          state.userInfo = {
            id: '1',
            name: loginForm.username,
            role: loginForm.role
          }
          state.roles = [loginForm.role]
          
          localStorage.setItem('token', state.token)
          localStorage.setItem('userInfo', JSON.stringify(state.userInfo))
          
          resolve(true)
        }, 1000)
      })
    } catch (error) {
      throw new Error(error.message || '登录失败')
    }
  }

  const logout = async () => {
    state.token = ''
    state.userInfo = {}
    state.roles = []
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  const hasAnyRole = (requiredRoles) => {
    return requiredRoles.some(role => state.roles.includes(role))
  }

  return {
    ...toRefs(state),
    login,
    logout,
    hasAnyRole
  }
}