import axios from 'axios';

// Mock departments data
const departments = Array.from({ length: 25 }, (_, index) => ({
  id: index + 1,
  deptName: `部门${index + 1}`,
  parentId: index === 0 ? 0 : Math.floor(Math.random() * 3),
  leader: `负责人${index + 1}`,
  phone: `138${Math.random().toString().substring(2, 10)}`,
  email: `dept${index + 1}@example.com`,
  sort: index + 1,
  status: Math.random() > 0.3 ? 1 : 2, // Random status (1: enabled, 2: disabled)
  remark: `这是部门${index + 1}的备注信息`,
  createBy: 'system',
  createTime: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
  updateBy: 'system',
  updateTime: new Date(Date.now() - Math.random() * 5000000000).toISOString()
}));

// Function to get paginated and filtered data
function getFilteredDepartments(params: any) {
  const { current = 1, size = 10, status, deptName, leader } = params || {};

  let filteredDepartments = [...departments];

  if (status !== undefined && status !== null && status !== '') {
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
  const records = filteredDepartments.slice(start, end);

  return {
    records,
    current: Number(current),
    size: Number(size),
    total: total
  };
}

// Mock interceptor for department-related endpoints
export function setupDepartmentMock() {
  // Intercept GET requests to department list
  const originalGet = axios.get;
  axios.get = async function (url: string, config?: any) {
    if (url.includes('/systemManage/getDepartmentList')) {
      const params = config?.params || {};
      const data = getFilteredDepartments(params);

      return Promise.resolve({
        data: {
          code: 200,
          msg: 'success',
          data: data
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {}
      });
    }

    // Call the original axios.get for other URLs
    return originalGet.apply(this, [url, config]);
  };

  // Intercept POST requests to create department
  const originalPost = axios.post;
  axios.post = async function (url: string, data?: any, config?: any) {
    if (url.includes('/systemManage/createDepartment')) {
      const newDepartment = {
        id: departments.length + 1,
        ...data,
        createBy: 'system',
        createTime: new Date().toISOString(),
        updateBy: 'system',
        updateTime: new Date().toISOString()
      };

      departments.push(newDepartment);

      return Promise.resolve({
        data: {
          code: 200,
          msg: 'success',
          data: true
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {}
      });
    }

    // Call the original axios.post for other URLs
    return originalPost.apply(this, [url, data, config]);
  };

  // Intercept PUT requests to update department
  const originalPut = axios.put;
  axios.put = async function (url: string, data?: any, config?: any) {
    if (url.includes('/systemManage/updateDepartment')) {
      // Extract ID from URL
      const match = url.match(/\/systemManage\/updateDepartment\/(\d+)/);
      if (match) {
        const id = parseInt(match[1]);
        const index = departments.findIndex(dept => dept.id === id);

        if (index !== -1) {
          departments[index] = {
            ...departments[index],
            ...data,
            updateBy: 'system',
            updateTime: new Date().toISOString()
          };

          return Promise.resolve({
            data: {
              code: 200,
              msg: 'success',
              data: true
            },
            status: 200,
            statusText: 'OK',
            headers: {},
            config: {}
          });
        } else {
          return Promise.resolve({
            data: {
              code: 404,
              msg: 'Department not found',
              data: false
            },
            status: 404,
            statusText: 'Not Found',
            headers: {},
            config: {}
          });
        }
      }
    }

    // Call the original axios.put for other URLs
    return originalPut.apply(this, [url, data, config]);
  };

  // Intercept DELETE requests to delete department
  const originalDelete = axios.delete;
  axios.delete = async function (url: string, config?: any) {
    if (url.includes('/systemManage/deleteDepartment')) {
      // Extract ID from URL
      const match = url.match(/\/systemManage\/deleteDepartment\/(\d+)/);
      if (match) {
        const id = parseInt(match[1]);
        const index = departments.findIndex(dept => dept.id === id);

        if (index !== -1) {
          departments.splice(index, 1);

          return Promise.resolve({
            data: {
              code: 200,
              msg: 'success',
              data: true
            },
            status: 200,
            statusText: 'OK',
            headers: {},
            config: {}
          });
        } else {
          return Promise.resolve({
            data: {
              code: 404,
              msg: 'Department not found',
              data: false
            },
            status: 404,
            statusText: 'Not Found',
            headers: {},
            config: {}
          });
        }
      }
    }

    // Call the original axios.delete for other URLs
    return originalDelete.apply(this, [url, config]);
  };
}