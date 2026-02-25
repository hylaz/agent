# 多租户系统后端需求文档

## 项目概述

多租户系统后端采用Go语言开发，提供RESTful API接口、业务逻辑处理、数据持久化和安全管理功能。后端遵循微服务架构思想，实现高可用、可扩展的服务。

## 技术栈

- **编程语言**: Go (Golang)
- **Web框架**: Gin 或 Echo 框架
- **数据库**: MySQL/PostgreSQL
- **数据库连接池**: sql.DB 或 GORM
- **缓存**: Redis
- **消息队列**: RabbitMQ/Kafka (如需要)
- **认证授权**: JWT 或 OAuth2
- **API文档**: Swagger/OpenAPI
- **日志**: Zap 或 logrus
- **测试**: Go testing

## 核心架构

### 1. 多租户架构
- **数据库隔离**: 每个租户使用独立的数据库实例
- **租户识别**: 通过请求头或子域名识别租户ID
- **连接管理**: 动态数据库连接池管理
- **数据路由**: 请求自动路由到对应租户数据库

### 2. 微服务架构
- **模块化设计**: 按业务领域拆分为多个模块
- **松耦合**: 模块间通过接口解耦
- **独立部署**: 模块可独立扩展和维护

## 功能模块API设计

### 1. 用户管理模块

#### 1.1 数据模型
```go
type User struct {
    ID          uint      `json:"id"`
    TenantID    string    `json:"tenant_id"` // 租户ID
    Username    string    `json:"username"`
    Email       string    `json:"email"`
    Password    string    `json:"-"`
    Status      int       `json:"status"`    // 状态：0-禁用，1-启用
    DepartmentID uint     `json:"department_id"`
    PositionID   uint     `json:"position_id"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}
```

#### 1.2 API接口
- `GET /api/v1/users`: 获取用户列表
- `POST /api/v1/users`: 创建用户
- `PUT /api/v1/users/{id}`: 更新用户信息
- `DELETE /api/v1/users/{id}`: 删除用户
- `PUT /api/v1/users/{id}/status`: 切换用户状态
- `GET /api/v1/users/profile`: 获取当前用户资料

#### 1.3 业务逻辑
- 用户信息校验和加密存储
- 租户数据隔离
- 用户名和邮箱唯一性验证
- 密码强度校验

### 2. 部门管理模块

#### 2.1 数据模型
```go
type Department struct {
    ID          uint      `json:"id"`
    TenantID    string    `json:"tenant_id"`
    ParentID    uint      `json:"parent_id"`  // 父部门ID
    Name        string    `json:"name"`
    Description string    `json:"description"`
    Sort        int       `json:"sort"`
    Level       int       `json:"level"`      // 部门层级
    Path        string    `json:"path"`       // 部门路径
    Status      int       `json:"status"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}
```

#### 2.2 API接口
- `GET /api/v1/departments/tree`: 获取部门树结构
- `POST /api/v1/departments`: 创建部门
- `PUT /api/v1/departments/{id}`: 更新部门
- `DELETE /api/v1/departments/{id}`: 删除部门
- `PUT /api/v1/departments/{id}/sort`: 更新部门排序

#### 2.3 业务逻辑
- 树形结构数据存储和查询
- 部门路径计算和更新
- 循环引用检测
- 部门删除前校验（是否存在下级部门或用户）

### 3. 岗位管理模块

#### 3.1 数据模型
```go
type Position struct {
    ID          uint      `json:"id"`
    TenantID    string    `json:"tenant_id"`
    Name        string    `json:"name"`
    Code        string    `json:"code"`       // 岗位编码
    Description string    `json:"description"`
    Status      int       `json:"status"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}
```

#### 3.2 API接口
- `GET /api/v1/positions`: 获取岗位列表
- `POST /api/v1/positions`: 创建岗位
- `PUT /api/v1/positions/{id}`: 更新岗位
- `DELETE /api/v1/positions/{id}`: 删除岗位

### 4. 菜单管理模块

#### 4.1 数据模型
```go
type Menu struct {
    ID          uint      `json:"id"`
    TenantID    string    `json:"tenant_id"`
    ParentID    uint      `json:"parent_id"`
    Name        string    `json:"name"`
    Path        string    `json:"path"`       // 路由路径
    Component   string    `json:"component"`  // 组件路径
    Type        string    `json:"type"`       // 类型：M-目录，C-菜单，F-按钮
    Permission  string    `json:"permission"` // 权限标识
    Icon        string    `json:"icon"`
    Sort        int       `json:"sort"`
    Status      int       `json:"status"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}
```

#### 4.2 API接口
- `GET /api/v1/menus/tree`: 获取菜单树
- `POST /api/v1/menus`: 创建菜单
- `PUT /api/v1/menus/{id}`: 更新菜单
- `DELETE /api/v1/menus/{id}`: 删除菜单
- `GET /api/v1/menus/user`: 获取当前用户菜单

#### 4.3 业务逻辑
- 菜单权限控制
- 动态菜单生成
- 权限标识校验

### 5. 角色管理模块

#### 5.1 数据模型
```go
type Role struct {
    ID          uint      `json:"id"`
    TenantID    string    `json:"tenant_id"`
    Name        string    `json:"name"`
    Code        string    `json:"code"`       // 角色编码
    Description string    `json:"description"`
    DataScope   int       `json:"data_scope"` // 数据范围
    Status      int       `json:"status"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}

type RoleMenu struct {
    RoleID uint `json:"role_id"`
    MenuID uint `json:"menu_id"`
}
```

#### 5.2 API接口
- `GET /api/v1/roles`: 获取角色列表
- `POST /api/v1/roles`: 创建角色
- `PUT /api/v1/roles/{id}`: 更新角色
- `DELETE /api/v1/roles/{id}`: 删除角色
- `POST /api/v1/roles/{id}/menus`: 分配角色菜单权限
- `GET /api/v1/roles/{id}/menus`: 获取角色菜单权限
- `POST /api/v1/roles/{id}/users`: 分配用户到角色
- `GET /api/v1/roles/{id}/users`: 获取角色下的用户

#### 5.3 业务逻辑
- 角色权限分配
- 数据范围权限控制
- 角色与用户关联管理

### 6. 字典管理模块

#### 6.1 数据模型
```go
type DictType struct {
    ID          uint      `json:"id"`
    TenantID    string    `json:"tenant_id"`
    Name        string    `json:"name"`
    Code        string    `json:"code"`       // 字典类型编码
    Status      int       `json:"status"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}

type DictData struct {
    ID         uint      `json:"id"`
    TenantID   string    `json:"tenant_id"`
    TypeCode   string    `json:"type_code"`
    Label      string    `json:"label"`      // 显示标签
    Value      string    `json:"value"`      // 实际值
    Sort       int       `json:"sort"`
    Status     int       `json:"status"`
    CreatedAt  time.Time `json:"created_at"`
    UpdatedAt  time.Time `json:"updated_at"`
}
```

#### 6.2 API接口
- `GET /api/v1/dict/types`: 获取字典类型列表
- `POST /api/v1/dict/types`: 创建字典类型
- `PUT /api/v1/dict/types/{id}`: 更新字典类型
- `DELETE /api/v1/dict/types/{id}`: 删除字典类型
- `GET /api/v1/dict/data/{type_code}`: 根据类型获取字典数据
- `POST /api/v1/dict/data`: 创建字典数据
- `PUT /api/v1/dict/data/{id}`: 更新字典数据
- `DELETE /api/v1/dict/data/{id}`: 删除字典数据

### 7. 参数管理模块

#### 7.1 数据模型
```go
type Config struct {
    ID          uint      `json:"id"`
    TenantID    string    `json:"tenant_id"`
    Name        string    `json:"name"`       // 参数名
    Key         string    `json:"key"`        // 参数键
    Value       string    `json:"value"`      // 参数值
    Type        string    `json:"type"`       // 参数类型
    Description string    `json:"description"`
    Status      int       `json:"status"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}
```

#### 7.2 API接口
- `GET /api/v1/configs`: 获取参数列表
- `POST /api/v1/configs`: 创建参数
- `PUT /api/v1/configs/{id}`: 更新参数
- `DELETE /api/v1/configs/{id}`: 删除参数
- `GET /api/v1/configs/key/{key}`: 根据键获取参数值

### 8. 日志管理模块

#### 8.1 数据模型
```go
type OperationLog struct {
    ID          uint      `json:"id"`
    TenantID    string    `json:"tenant_id"`
    UserID      uint      `json:"user_id"`
    Username    string    `json:"username"`
    Module      string    `json:"module"`     // 操作模块
    Action      string    `json:"action"`     // 操作动作
    Method      string    `json:"method"`     // 请求方法
    URL         string    `json:"url"`        // 请求URL
    IP          string    `json:"ip"`         // IP地址
    UserAgent   string    `json:"user_agent"` // 用户代理
    Params      string    `json:"params"`     // 请求参数
    Result      string    `json:"result"`     // 操作结果
    TimeCost    int64     `json:"time_cost"`  // 耗时(毫秒)
    StatusCode  int       `json:"status_code"`
    CreatedAt   time.Time `json:"created_at"`
}

type LoginLog struct {
    ID          uint      `json:"id"`
    TenantID    string    `json:"tenant_id"`
    UserID      uint      `json:"user_id"`
    Username    string    `json:"username"`
    IP          string    `json:"ip"`
    Location    string    `json:"location"`   // 登录地点
    Browser     string    `json:"browser"`    // 浏览器
    OS          string    `json:"os"`         // 操作系统
    Status      int       `json:"status"`     // 登录状态
    Message     string    `json:"message"`    // 状态消息
    CreatedAt   time.Time `json:"created_at"`
}
```

#### 8.2 API接口
- `GET /api/v1/logs/operation`: 获取操作日志列表
- `GET /api/v1/logs/login`: 获取登录日志列表
- `POST /api/v1/logs/clean`: 清理日志

## 认证授权

### 1. JWT Token管理
- 生成JWT令牌
- Token解析和验证
- Token过期处理
- 自动续期机制

### 2. 权限控制
- 基于角色的权限控制(RBAC)
- 细粒度权限控制(菜单、按钮、数据)
- 租户级别权限隔离

## 数据库设计

### 1. 连接管理
- 多租户数据库连接池
- 动态数据库切换
- 连接池监控和优化

### 2. 数据隔离
- 租户ID作为数据分区标识
- 数据库级隔离保证
- 查询自动添加租户过滤条件

## 性能优化

### 1. 缓存策略
- Redis缓存热点数据
- 字典数据缓存
- 用户权限缓存
- 接口响应缓存

### 2. 数据库优化
- 合理的索引设计
- 查询优化
- 分页优化
- 批量操作优化

### 3. 并发处理
- Go协程处理并发请求
- 限流和熔断机制
- 队列异步处理

## 安全措施

### 1. 输入验证
- 参数校验和消毒
- SQL注入防护
- XSS攻击防护

### 2. 身份认证
- 密码加密存储
- 登录失败限制
- 多因素认证(可选)

### 3. API安全
- 接口频率限制
- 数据传输加密
- 敏感信息脱敏

## 监控与日志

### 1. 应用监控
- 接口响应时间监控
- 错误率监控
- 系统资源监控

### 2. 日志管理
- 结构化日志输出
- 日志分级管理
- 日志归档和清理