import * as XLSX from 'xlsx'
import { ElMessage } from 'element-plus'

/**
 * 导出Excel文件
 * @param {Array} data 数据数组
 * @param {Array} headers 表头配置
 * @param {String} fileName 文件名
 */
export const exportToExcel = (data, headers, fileName = '导出数据') => {
  try {
    // 准备工作表数据
    const worksheetData = [
      headers.map(header => header.title), // 表头行
      ...data.map(item => headers.map(header => {
        const value = item[header.key]
        // 处理特殊字段
        if (header.key === 'gender') {
          return value === 'M' ? '男' : '女'
        }
        if (header.key === 'status') {
          return value === 'ACTIVE' ? '在读' : '离校'
        }
        return value || ''
      }))
    ]

    // 创建工作簿和工作表
    const workbook = XLSX.utils.book_new()
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
    
    // 设置列宽
    const colWidths = headers.map(header => ({ wch: header.width || 15 }))
    worksheet['!cols'] = colWidths

    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')

    // 导出文件
    XLSX.writeFile(workbook, `${fileName}_${new Date().getTime()}.xlsx`)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

/**
 * 从Excel文件导入数据
 * @param {File} file Excel文件
 * @returns {Promise<Array>} 解析后的数据
 */
export const importFromExcel = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        
        // 获取第一个工作表
        const worksheet = workbook.Sheets[workbook.SheetNames[0]]
        const jsonData = XLSX.utils.sheet_to_json(worksheet)
        
        // 数据转换
        const transformedData = jsonData.map((item, index) => {
          // 根据表头映射转换数据
          return {
            id: `import_${Date.now()}_${index}`,
            studentId: item['学号']?.toString() || '',
            name: item['姓名'] || '',
            gender: item['性别'] === '男' ? 'M' : 'F',
            classId: getClassIdByName(item['班级']),
            className: item['班级'] || '',
            contactPhone: item['联系电话']?.toString() || '',
            homeAddress: item['家庭地址'] || '',
            enrollmentDate: formatDate(item['入学日期']),
            status: 'ACTIVE'
          }
        })
        
        resolve(transformedData)
      } catch (error) {
        reject(new Error('文件解析失败，请检查文件格式'))
      }
    }
    
    reader.onerror = () => {
      reject(new Error('文件读取失败'))
    }
    
    reader.readAsArrayBuffer(file)
  })
}

/**
 * 根据班级名称获取班级ID
 */
const getClassIdByName = (className) => {
  const classMap = {
    '高一(1)班': 'C001',
    '高一(2)班': 'C002',
    '高一(3)班': 'C003'
  }
  return classMap[className] || ''
}

/**
 * 格式化日期
 */
const formatDate = (dateValue) => {
  if (!dateValue) return ''
  
  if (dateValue instanceof Date) {
    return dateValue.toISOString().split('T')[0]
  }
  
  if (typeof dateValue === 'string') {
    // 处理Excel日期序列号
    if (!isNaN(dateValue)) {
      const date = new Date((dateValue - 25569) * 86400 * 1000)
      return date.toISOString().split('T')[0]
    }
    return dateValue
  }
  
  return ''
}

/**
 * 下载导入模板
 */
export const downloadTemplate = () => {
  const templateData = [
    ['学号', '姓名', '性别', '班级', '联系电话', '家庭地址', '入学日期'],
    ['20240001', '张三', '男', '高一(1)班', '13800138001', '北京市海淀区', '2024-09-01'],
    ['20240002', '李四', '女', '高一(1)班', '13800138002', '北京市朝阳区', '2024-09-01']
  ]
  
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.aoa_to_sheet(templateData)
  
  // 设置列宽
  worksheet['!cols'] = [
    { wch: 12 }, // 学号
    { wch: 10 }, // 姓名
    { wch: 8 },  // 性别
    { wch: 12 }, // 班级
    { wch: 15 }, // 联系电话
    { wch: 20 }, // 家庭地址
    { wch: 12 }  // 入学日期
  ]
  
  XLSX.utils.book_append_sheet(workbook, worksheet, '学生信息模板')
  XLSX.writeFile(workbook, '学生信息导入模板.xlsx')
  
  ElMessage.success('模板下载成功')
}

// 教师专用的导入导出函数

/**
 * 下载教师导入模板
 */
export const downloadTeacherTemplate = () => {
  const templateData = [
    ['工号', '姓名', '性别', '角色', '任教科目', '负责班级', '联系电话', '邮箱', '入职日期'],
    ['T20240001', '张老师', '男', '班主任', '语文', '高一(1)班', '13800138001', 'zhang@school.com', '2020-08-15'],
    ['T20240002', '李老师', '女', '科任老师', '数学', '高一(1)班,高一(2)班', '13800138002', 'li@school.com', '2019-03-01']
  ]
  
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.aoa_to_sheet(templateData)
  
  // 设置列宽
  worksheet['!cols'] = [
    { wch: 12 }, // 工号
    { wch: 10 }, // 姓名
    { wch: 8 },  // 性别
    { wch: 12 }, // 角色
    { wch: 12 }, // 任教科目
    { wch: 20 }, // 负责班级
    { wch: 15 }, // 联系电话
    { wch: 20 }, // 邮箱
    { wch: 12 }  // 入职日期
  ]
  
  XLSX.utils.book_append_sheet(workbook, worksheet, '教师信息模板')
  XLSX.writeFile(workbook, '教师信息导入模板.xlsx')
  
  ElMessage.success('教师模板下载成功')
}

/**
 * 从Excel文件导入教师数据
 */
export const importTeachersFromExcel = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        
        // 获取第一个工作表
        const worksheet = workbook.Sheets[workbook.SheetNames[0]]
        const jsonData = XLSX.utils.sheet_to_json(worksheet)
        
        // 数据转换
        const transformedData = jsonData.map((item, index) => {
          return {
            id: `teacher_import_${Date.now()}_${index}`,
            teacherId: item['工号']?.toString() || '',
            name: item['姓名'] || '',
            gender: item['性别'] === '男' ? 'M' : 'F',
            role: getTeacherRoleByName(item['角色']),
            subject: item['任教科目'] || '',
            className: item['负责班级'] || '',
            contactPhone: item['联系电话']?.toString() || '',
            email: item['邮箱'] || '',
            hireDate: formatDate(item['入职日期']),
            status: 'ACTIVE'
          }
        })
        
        resolve(transformedData)
      } catch (error) {
        reject(new Error('文件解析失败，请检查文件格式'))
      }
    }
    
    reader.onerror = () => {
      reject(new Error('文件读取失败'))
    }
    
    reader.readAsArrayBuffer(file)
  })
}

/**
 * 根据角色名称获取角色值
 */
const getTeacherRoleByName = (roleName) => {
  const roleMap = {
    '班主任': 'teacher',
    '科任老师': 'subject_teacher',
    '教务人员': 'admin'
  }
  return roleMap[roleName] || 'teacher'
}