// 权限验证工具函数
export function hasPermission(requiredRoles, userRoles) {
  if (!requiredRoles || requiredRoles.length === 0) {
    return true
  }
  return userRoles.some(role => requiredRoles.includes(role))
}

export function getDefaultRoute(role) {
  const routeMap = {
    admin: '/admin/dashboard',
    teacher: '/teacher/dashboard',
    student: '/student/dashboard',
    parent: '/parent/dashboard'
  }
  return routeMap[role] || '/home'
}