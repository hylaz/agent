// Package router
// @Link  https://github.com/bufanyun/hotgo
// @Copyright  Copyright (c) 2023 HotGo CLI
// @Author  Ms <133814250@qq.com>
// @License  https://github.com/bufanyun/hotgo/blob/master/LICENSE
package router

import (
	"context"

	"github.com/gogf/gf/v2/net/ghttp"
	"github.com/hylaz/agent/internal/consts"
	"github.com/hylaz/agent/internal/controller/admin/admin"
	"github.com/hylaz/agent/internal/controller/admin/common"
	"github.com/hylaz/agent/internal/controller/admin/pay"
	"github.com/hylaz/agent/internal/controller/admin/sys"
	"github.com/hylaz/agent/internal/router/genrouter"
	"github.com/hylaz/agent/internal/service"
	"github.com/hylaz/agent/utility/simple"
)

func Admin(ctx context.Context, group *ghttp.RouterGroup) {
	// 兼容后台登录入口
	group.ALL("/login", func(r *ghttp.Request) {
		r.Response.RedirectTo("/admin")
	})

	group.Group(simple.RouterPrefix(ctx, consts.AppAdmin), func(group *ghttp.RouterGroup) {
		group.Bind(
			common.Site, // 基础
		)
		group.Middleware(service.Middleware().AdminAuth)
		group.Bind(
			common.Console,   // 控制台
			common.Ems,       // 邮件
			common.Sms,       // 短信
			common.Upload,    // 上传
			common.Wechat,    // 微信授权
			sys.Config,       // 配置
			sys.DictType,     // 字典类型
			sys.DictData,     // 字典数据
			sys.Attachment,   // 附件
			sys.Provinces,    // 省市区
			sys.Cron,         // 定时任务
			sys.CronGroup,    // 定时任务分组
			sys.Blacklist,    // 黑名单
			sys.Log,          // 访问日志
			sys.LoginLog,     // 登录日志
			sys.ServeLog,     // 服务日志
			sys.SmsLog,       // 短信记录
			sys.ServeLicense, // 服务许可证
			admin.Member,     // 用户
			admin.Monitor,    // 监控
			admin.Role,       // 路由
			admin.Dept,       // 部门
			admin.Menu,       // 菜单
			admin.Notice,     // 公告
			admin.Post,       // 岗位
			admin.Order,      // 充值订单
			admin.CreditsLog, // 资金变动
			admin.Cash,       // 提现
			pay.Refund,       // 交易退款
		)

		group.Middleware(service.Middleware().Develop)
		group.Bind(
			sys.GenCodes, // 生成代码
			sys.Addons,   // 插件管理
		)
	})

	// 注册生成路由
	genrouter.Register(ctx, group)
}
