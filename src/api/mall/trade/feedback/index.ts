import request from '@/config/axios'

export interface FeedbackVO {
  id: number
  userId: number
  userNickname?: string
  userMobile?: string
  typeCode: string // 反馈类型编码（字典 mall_feedback_type 的 value）
  typeName?: string // 反馈类型名称（字典 label 快照）
  contact?: string // 联系方式
  content: string // 反馈内容
  picUrls?: string[] // 反馈图片地址数组
  processed: boolean // 是否已处理
  processResult?: string // 处理结果
  processUserId?: number // 处理管理员编号
  processUserName?: string // 处理管理员昵称
  processTime?: string // 处理时间
  createTime: string // 反馈时间（创建时间）
}

export interface FeedbackAuditReqVO {
  id: number
  processResult: string // 处理结果（审核意见）
}

export interface FeedbackTypeVO {
  code: string // 类型编码
  name: string // 类型名称
}

// 获得意见反馈分页
export const getFeedbackPage = async (params: any) => {
  return await request.get({ url: `/trade/feedback/page`, params })
}

// 获得意见反馈详情
export const getFeedback = async (id: number) => {
  return await request.get({ url: `/trade/feedback/get?id=` + id })
}

// 审核意见反馈
export const auditFeedback = async (data: FeedbackAuditReqVO) => {
  return await request.post({ url: `/trade/feedback/audit`, data })
}

// 获得意见反馈类型列表
export const getFeedbackTypeList = async () => {
  return await request.get({ url: `/trade/feedback/type-list` })
}
