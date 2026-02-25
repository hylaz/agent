import { defineMock } from '@alova/mock';

// Mock departments data
const departments = Array.from({ length: 25 }, (_, index) => ({
  id: index + 1,
  deptName: `部门${index + 1}`,
  parentId: index === 0 ? 0 : Math.floor(Math.random() * 3), // Random parent for demonstration
  leader: `负责人${index + 1}`,
  phone: `138${Math.random().toString().substring(2, 10)}`,
  email: `dept${index + 1}@example.com`,
  sort: index + 1,
  status: Math.random() > 0.3 ? 1 : 2, // Random status (1: enabled, 2: disabled)
  remark: `这是部门${index + 1}的备注信息`,
  createTime: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
  updateTime: new Date(Date.now() - Math.random() * 5000000000).toISOString(),
}));

export default defineMock({
  '/systemManage/getDepartmentList': (params: any) => {
    const { current = 1, size = 10, status, deptName, leader } = params || {};

    // Filter data based on search parameters
    let filteredDepartments = [...departments];

    if (status !== undefined && status !== null) {
      filteredDepartments = filteredDepartments.filter(dept => dept.status == status);
    }

    if (deptName) {
      filteredDepartments = filteredDepartments.filter(dept =>
        dept.deptName.toLowerCase().includes(deptName.toLowerCase())
      );
    }

    if (leader) {
      filteredDepartments = filteredDepartments.filter(dept =>
        dept.leader.toLowerCase().includes(leader.toLowerCase())
      );
    }

    // Pagination
    const total = filteredDepartments.length;
    const start = (current - 1) * size;
    const end = start + size;
    const paginatedDepartments = filteredDepartments.slice(start, end);

    return {
      code: 200,
      msg: 'success',
      data: {
        list: paginatedDepartments,
        total,
        pageNum: current,
        pageSize: size,
        totalPage: Math.ceil(total / size)
      }
    };
  },

  '/systemManage/createDepartment': (data: any) => {
    const newDepartment = {
      id: departments.length + 1,
      ...data,
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString()
    };

    departments.push(newDepartment);

    return {
      code: 200,
      msg: 'success',
      data: true
    };
  },

  '/systemManage/updateDepartment/{id}': (data: any, { params }) => {
    const id = parseInt(params.id);
    const index = departments.findIndex(dept => dept.id === id);

    if (index !== -1) {
      departments[index] = {
        ...departments[index],
        ...data,
        updateTime: new Date().toISOString()
      };

      return {
        code: 200,
        msg: 'success',
        data: true
      };
    }

    return {
      code: 404,
      msg: 'Department not found',
      data: false
    };
  },

  '/systemManage/deleteDepartment/{id}': (data: any, { params }) => {
    const id = parseInt(params.id);
    const index = departments.findIndex(dept => dept.id === id);

    if (index !== -1) {
      departments.splice(index, 1);

      return {
        code: 200,
        msg: 'success',
        data: true
      };
    }

    return {
      code: 404,
      msg: 'Department not found',
      data: false
    };
  }
});