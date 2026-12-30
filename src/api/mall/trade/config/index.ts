import request from '@/config/axios'

export interface ConfigVO {
  brokerageEnabled: boolean
  brokerageEnabledCondition: number
  brokerageBindMode: number
  brokeragePosterUrls: string
  brokerageFirstPercent: number
  brokerageSecondPercent: number
  brokerageWithdrawMinPrice: number
  brokerageFrozenDays: number
  brokerageWithdrawTypes: string
  deliveryExpressFreeEnabled: boolean
  deliveryExpressFreePrice: number
  deliveryPickUpEnabled: boolean
  deliveryTime?: string
  /** 售后退货地址 */
  afterSaleReturnAddress?: string
  /** 售后退货联系电话 */
  afterSaleReturnMobile?: string
  /** 绑定的有效期限，格式：数字+单位，单位 h(小时) / d(天) / m(月) / y(年)，如 "7d" */
  brokerageBindValidDuration?: string
  /** 解绑的条件：1-操作 2-订单 */
  brokerageBindRequireSignals?: number[]
}

// 查询交易中心配置详情
export const getTradeConfig = async () => {
  return await request.get({ url: `/trade/config/get` })
}

// 保存交易中心配置
export const saveTradeConfig = async (data: ConfigVO) => {
  return await request.put({ url: `/trade/config/save`, data })
}
