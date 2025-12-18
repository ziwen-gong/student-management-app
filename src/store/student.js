import { reactive, toRefs } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

export function useStudentStore() {
  const state = reactive({
    studentList: [],
    total: 0,
    loading: false,
    currentStudent: null
  })

  // 获取学生列表
  const getStudentList = async (params = {}) => {
    state.loading = true
    try {
      // 模拟数据 - 实际项目中替换为API调用
      const mockData = {
        data: [
          {
            id: '1',
            studentId: '20240001',
            name: '张三',
            gender: 'M',
            classId: 'C001',
            className: '高一(1)班',
            enrollmentDate: '2024-09-01',
            contactPhone: '13800138001',
            homeAddress: '北京市海淀区',
            status: 'ACTIVE'
          },
          {
            id: '2',
            studentId: '20240002',
            name: '李四',
            gender: 'F',
            classId: 'C001',
            className: '高一(1)班',
            enrollmentDate: '2024-09-01',
            contactPhone: '13800138002',
            homeAddress: '北京市朝阳区',
            status: 'ACTIVE'
          },
          {
            id: '3',
            studentId: '20240003',
            name: '王五',
            gender: 'M',
            classId: 'C002',
            className: '高一(2)班',
            enrollmentDate: '2024-09-01',
            contactPhone: '13800138003',
            homeAddress: '北京市西城区',
            status: 'ACTIVE'
          }
        ],
        total: 3
      }
      
      // 在实际项目中，这里会根据 params 进行筛选
      // 例如：根据搜索条件过滤数据
      let filteredData = [...mockData.data]
      
      if (params.name) {
        filteredData = filteredData.filter(student => 
          student.name.includes(params.name)
        )
      }
      
      if (params.studentId) {
        filteredData = filteredData.filter(student => 
          student.studentId.includes(params.studentId)
        )
      }
      
      if (params.classId) {
        filteredData = filteredData.filter(student => 
          student.classId === params.classId
        )
      }
      
      // 模拟分页
      const startIndex = ((params.page || 1) - 1) * (params.size || 10)
      const endIndex = startIndex + (params.size || 10)
      const paginatedData = filteredData.slice(startIndex, endIndex)
      
      state.studentList = paginatedData
      state.total = filteredData.length
      
      return {
        data: paginatedData,
        total: filteredData.length
      }
    } catch (error) {
      ElMessage.error('获取学生列表失败')
      throw error
    } finally {
      state.loading = false
    }
  }

  // 新增学生
  const createStudent = async (studentData) => {
    try {
      // 模拟创建 - 实际项目中替换为API调用
      const newStudent = {
        id: Date.now().toString(),
        ...studentData,
        status: 'ACTIVE'
      }
      state.studentList.unshift(newStudent)
      state.total += 1
      
      ElMessage.success('新增学生成功')
      return newStudent
    } catch (error) {
      ElMessage.error('新增学生失败')
      throw error
    }
  }

  // 更新学生信息
  const updateStudent = async (id, studentData) => {
    try {
      // 模拟更新
      const index = state.studentList.findIndex(item => item.id === id)
      if (index !== -1) {
        state.studentList[index] = { ...state.studentList[index], ...studentData }
      }
      
      ElMessage.success('更新学生信息成功')
    } catch (error) {
      ElMessage.error('更新学生信息失败')
      throw error
    }
  }

  // 删除学生
  const deleteStudent = async (id) => {
    try {
      await ElMessageBox.confirm('确定要删除该学生吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      
      // 模拟删除
      state.studentList = state.studentList.filter(item => item.id !== id)
      state.total -= 1
      
      ElMessage.success('删除学生成功')
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('删除学生失败')
      }
      throw error
    }
  }

  // 批量删除
  const batchDeleteStudents = async (ids) => {
    try {
      await ElMessageBox.confirm(`确定要删除选中的 ${ids.length} 个学生吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      
      // 模拟批量删除
      state.studentList = state.studentList.filter(item => !ids.includes(item.id))
      state.total = state.studentList.length
      
      ElMessage.success(`成功删除 ${ids.length} 个学生`)
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('批量删除失败')
      }
      throw error
    }
  }

  return {
    ...toRefs(state),
    getStudentList,
    createStudent,
    updateStudent,
    deleteStudent,
    batchDeleteStudents
  }
}