// 模拟数据，用于开发阶段
export const mockDashboardData = {
    statistics: {
      studentCount: 1234,
      teacherCount: 56,
      courseCount: 24,
      classCount: 12
    },
    
    activities: [
      {
        id: 1,
        content: '管理员 admin 登录系统',
        time: '2024-01-20 09:30:00',
        type: 'login'
      },
      {
        id: 2,
        content: '新增学生 张三 的信息',
        time: '2024-01-20 09:15:00',
        type: 'create'
      },
      {
        id: 3,
        content: '教师 李老师 录入了数学成绩',
        time: '2024-01-20 08:45:00',
        type: 'update'
      },
      {
        id: 4,
        content: '系统数据备份完成',
        time: '2024-01-20 08:00:00',
        type: 'system'
      },
      {
        id: 5,
        content: '学生 王五 提交了请假申请',
        time: '2024-01-19 16:30:00',
        type: 'application'
      }
    ],
    
    studentTrend: {
      dates: ['01-15', '01-16', '01-17', '01-18', '01-19', '01-20'],
      counts: [1200, 1210, 1215, 1220, 1228, 1234]
    },
    
    courseDistribution: [
      { value: 8, name: '语文' },
      { value: 6, name: '数学' },
      { value: 4, name: '英语' },
      { value: 3, name: '物理' },
      { value: 2, name: '化学' },
      { value: 1, name: '生物' }
    ],
    
    teacherSubjectDistribution: [
      { value: 12, name: '语文教师' },
      { value: 10, name: '数学教师' },
      { value: 8, name: '英语教师' },
      { value: 6, name: '物理教师' },
      { value: 5, name: '化学教师' },
      { value: 4, name: '生物教师' },
      { value: 11, name: '其他科目' }
    ],
    
    classStatistics: [
      { className: '高一(1)班', studentCount: 45 },
      { className: '高一(2)班', studentCount: 43 },
      { className: '高一(3)班', studentCount: 47 },
      { className: '高二(1)班', studentCount: 42 },
      { className: '高二(2)班', studentCount: 44 },
      { className: '高三(1)班', studentCount: 48 }
    ]
  }