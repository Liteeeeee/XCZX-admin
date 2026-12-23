import request from '@/config/axios'

/** 免佣额度账户 VO */
export interface FreeBrokerageVO {
  id: number
  userId: number
  mobile?: string // 用户手机号
  userType: number
  balance: number // 免佣额度余额，单位分
  totalGrant: number // 累计发放，单位分
  totalDeduct: number // 累计订单消耗，单位分
  createTime: Date
}

/** 免佣额度流水 VO */
export interface FreeBrokerageRecordVO {
  id: number
  no: string // 流水号
  userId: number
  mobile?: string // 用户手机号
  orderNo?: string // 关联订单号（bizType 为订单扣除/退回时填充）
  orderPayPrice?: number // 关联订单支付金额，单位分
  orderCreateTime?: Date // 关联订单下单时间
  bizType: number // 业务分类：1 发放、2 订单扣除、3 订单退回
  bizId?: string // 业务编号：发放时为空，订单扣除/退回时为订单编号
  title: string // 流水说明
  price: number // 变动金额，单位分，正值增加、负值减少
  balance: number // 交易后免佣额度余额，单位分
  createTime: Date
}

/** 免佣额度变动 Request VO */
export interface FreeBrokerageGrantReqVO {
  userId: number
  price: number // 变动金额，单位分；正数为发放，负数为扣减（最多将剩余额度扣减到 0）
  reason: string // 变动原因
}

/** 获得免佣额度账户分页 */
export const getFreeBrokeragePage = async (params: any) => {
  return await request.get({ url: `/trade/free-brokerage/page`, params })
}

/** 获得免佣额度流水分页 */
export const getFreeBrokerageRecordPage = async (params: any) => {
  return await request.get({ url: `/trade/free-brokerage/record/page`, params })
}

/** 变动用户免佣额度（正数发放 / 负数扣减，最多扣到 0） */
export const grantFreeBrokerage = async (data: FreeBrokerageGrantReqVO) => {
  return await request.post({ url: `/trade/free-brokerage/grant`, data })
}
