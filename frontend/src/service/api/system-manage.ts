import { request } from '../request';

/** get role list */
export function fetchGetRoleList(params?: Api.SystemManage.RoleSearchParams) {
  return request<Api.SystemManage.RoleList>({
    url: '/systemManage/getRoleList',
    method: 'get',
    params
  });
}

/**
 * get all roles
 *
 * these roles are all enabled
 */
export function fetchGetAllRoles() {
  return request<Api.SystemManage.AllRole[]>({
    url: '/systemManage/getAllRoles',
    method: 'get'
  });
}

/** get user list */
export function fetchGetUserList(params?: Api.SystemManage.UserSearchParams) {
  return request<Api.SystemManage.UserList>({
    url: '/systemManage/getUserList',
    method: 'get',
    params
  });
}

/** get menu list */
export function fetchGetMenuList() {
  return request<Api.SystemManage.MenuList>({
    url: '/systemManage/getMenuList/v2',
    method: 'get'
  });
}

/** get all pages */
export function fetchGetAllPages() {
  return request<string[]>({
    url: '/systemManage/getAllPages',
    method: 'get'
  });
}

/** get menu tree */
export function fetchGetMenuTree() {
  return request<Api.SystemManage.MenuTree[]>({
    url: '/systemManage/getMenuTree',
    method: 'get'
  });
}

/** get department list */
export function fetchGetDepartmentList(params?: Api.SystemManage.DepartmentSearchParams) {
  return request<Api.SystemManage.DepartmentList>({
    url: '/systemManage/getDepartmentList',
    method: 'get',
    params
  });
}

/** create department */
export function fetchCreateDepartment(data: Api.SystemManage.Department) {
  return request<boolean>({
    url: '/systemManage/createDepartment',
    method: 'post',
    data
  });
}

/** update department */
export function fetchUpdateDepartment(id: number, data: Api.SystemManage.Department) {
  return request<boolean>({
    url: `/systemManage/updateDepartment/${id}`,
    method: 'put',
    data
  });
}

/** delete department */
export function fetchDeleteDepartment(id: number) {
  return request<boolean>({
    url: `/systemManage/deleteDepartment/${id}`,
    method: 'delete'
  });
}
