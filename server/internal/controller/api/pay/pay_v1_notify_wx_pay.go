package pay

import (
	"context"

	v1 "github.com/hylaz/agent/api/api/pay/v1"
	"github.com/hylaz/agent/internal/consts"
	"github.com/hylaz/agent/internal/library/response"
	"github.com/hylaz/agent/internal/model/input/payin"
	"github.com/hylaz/agent/internal/service"

	"github.com/gogf/gf/v2/frame/g"
)

func (c *ControllerV1) NotifyWxPay(ctx context.Context, req *v1.NotifyWxPayReq) (res *v1.NotifyWxPayRes, err error) {
	if _, err = service.Pay().Notify(ctx, &payin.PayNotifyInp{PayType: consts.PayTypeWxPay}); err != nil {
		return
	}

	response.CustomJson(g.RequestFromCtx(ctx), `{"code": "SUCCESS","message": "收单成功"}`)
	return
}
