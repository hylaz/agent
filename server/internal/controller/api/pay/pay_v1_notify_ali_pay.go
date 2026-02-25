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

func (c *ControllerV1) NotifyAliPay(ctx context.Context, req *v1.NotifyAliPayReq) (res *v1.NotifyAliPayRes, err error) {
	if _, err = service.Pay().Notify(ctx, &payin.PayNotifyInp{PayType: consts.PayTypeAliPay}); err != nil {
		return nil, err
	}

	response.RText(g.RequestFromCtx(ctx), "success")
	return
}
