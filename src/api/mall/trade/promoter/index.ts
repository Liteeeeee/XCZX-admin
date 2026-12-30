import request from '@/config/axios'

export interface PromoterVO {
  id?: number
  mobile: string
  name?: string
  provinceId?: number
  provinceName?: string
  cityId?: number
  cityName?: string
  status: number
  bindCount?: number
  effectiveCount?: number
  remark?: string
  adminUserCreated?: boolean // 是否已创建系统用户
  createTime?: string
}

// 查询推广员列表
export const getPromoterPage = async (params: any) => {
  return await request.get({ url: `/trade/promoter/page`, params })
}

// 查询推广员详情
export const getPromoter = async (id: number) => {
  return await request.get({ url: `/trade/promoter/get?id=` + id })
}

// 新增推广员
export const createPromoter = async (data: PromoterVO) => {
  return await request.post({ url: `/trade/promoter/create`, data })
}

// 修改推广员
export const updatePromoter = async (data: PromoterVO) => {
  return await request.put({ url: `/trade/promoter/update`, data })
}

// 删除推广员
export const deletePromoter = async (id: number) => {
  return await request.delete({ url: `/trade/promoter/delete?id=` + id })
}

// 创建 CRM 用户
export const createPromoterAccount = async (promoterId: number) => {
  return await request.post({ url: `/trade/promoter/create-account?promoterId=` + promoterId })
}

// 获得推广员导入模板
export const importPromoterTemplate = async () => {
  return await request.get({ url: `/trade/promoter/get-import-template` })
}

// 导入推广员列表
export const importPromoter = async (data: {
  fileUrl: string
  reason?: string
  batchNo?: string
}) => {
  return await request.post({ url: `/trade/promoter/import`, data })
}

// 生成小程序码
export const generateWxaQrcode = async (data: {
  scene: string
  path: string
  width?: number
  envVersion?: string
}) => {
  return await request.post({ url: `/system/social-client/wxa-qrcode`, data })
}

// ======================= 推广团队 =======================

export interface PromoterTeamVO {
  id?: number
  teamCode?: string
  name: string
  leaderId?: number
  leaderName?: string
  leaderMobile?: string
  status: number
  memberCount?: number
  remark?: string
  createTime?: string
  updateTime?: string
}

// 分页查询团队
export const getPromoterTeamPage = async (params?: any) => {
  return await request.get({ url: `/trade/promoter-team/page`, params })
}

// 查询团队详情
export const getPromoterTeam = async (id: number) => {
  return await request.get({ url: `/trade/promoter-team/get?id=` + id })
}

// 获取团队列表
export const getPromoterTeamList = async () => {
  return await request.get({ url: `/trade/promoter-team/list` })
}

// 创建团队
export const createPromoterTeam = async (data: PromoterTeamVO) => {
  return await request.post({ url: `/trade/promoter-team/create`, data })
}

// 更新团队
export const updatePromoterTeam = async (data: PromoterTeamVO) => {
  return await request.put({ url: `/trade/promoter-team/update`, data })
}

// 删除团队
export const deletePromoterTeam = async (id: number) => {
  return await request.delete({ url: `/trade/promoter-team/delete?id=` + id })
}

// 设置团队负责人
export const setPromoterTeamLeader = async (id: number, leaderId: number) => {
  return await request.put({ url: `/trade/promoter-team/set-leader`, data: { id, leaderId } })
}

// ======================= 推广省总 =======================

export interface PromoterTeamGroupTeamVO {
  id: number
  teamCode?: string
  name?: string
  status?: number
}

export interface PromoterTeamGroupVO {
  id?: number
  code?: string
  name: string
  promoterId?: number // 团队成员ID（推广员ID）
  promoterName?: string // 团队成员姓名
  promoterMobile?: string // 团队成员手机号
  adminUserId?: number // 绑定的系统用户ID
  adminName?: string
  teamCount?: number
  status: number
  remark?: string
  createTime?: string
  /** 团队编号列表，创建/更新时提交 */
  teamIds?: number[]
  /** 组内团队列表，仅详情接口返回 */
  teams?: PromoterTeamGroupTeamVO[]
}

export interface PromoterTeamGroupPageReqVO {
  name?: string
  promoterId?: number
  promoterName?: string
  adminUserId?: number
  status?: number
  pageNo: number
  pageSize: number
}

// 分页查询省总
export const getPromoterTeamGroupPage = async (params: PromoterTeamGroupPageReqVO) => {
  return await request.get({ url: `/trade/promoter-team-group/page`, params })
}

// 查询省总详情
export const getPromoterTeamGroup = async (id: number) => {
  return await request.get({ url: `/trade/promoter-team-group/get?id=` + id })
}

// 创建省总（绑定管理员与团队）
export const createPromoterTeamGroup = async (data: PromoterTeamGroupVO) => {
  return await request.post({ url: `/trade/promoter-team-group/create`, data })
}

// 更新省总
export const updatePromoterTeamGroup = async (data: PromoterTeamGroupVO) => {
  return await request.put({ url: `/trade/promoter-team-group/update`, data })
}

// 删除省总
export const deletePromoterTeamGroup = async (id: number) => {
  return await request.delete({ url: `/trade/promoter-team-group/delete?id=` + id })
}

// 获取可绑定的团队列表（剔除已被其他组绑定的团队；编辑时传 excludeGroupId）
export const getPromoterTeamGroupAvailableTeamList = async (params?: {
  name?: string
  teamCode?: string
  status?: number
  excludeGroupId?: number
}) => {
  return await request.get({ url: `/trade/promoter-team-group/available-team-list`, params })
}

// ======================= 推广省总 - 数据统计 =======================

/**
 * 单团队统计明细。不同指标接口返回的字段不同，这里统一承接。
 * 注意：后端 OpenAPI 仅声明了 salesAmount，其余指标字段名以实际返回为准。
 */
export interface PromoterTeamGroupStatsTeamVO {
  teamCode?: string
  teamName?: string
  memberCount?: number
  boundPromoterCount?: number
  orderCount?: number
  salesAmount?: number
  customerCount?: number
}

export interface PromoterTeamGroupStatsReqVO {
  /** 团队编号列表 */
  teamCodes: string[]
  /** 统计开始时间，yyyy-MM-dd HH:mm:ss 或 yyyy-MM-dd */
  startTime: string
  /** 统计结束时间，yyyy-MM-dd HH:mm:ss 或 yyyy-MM-dd */
  endTime: string
  /** 排序字段：仅 base-stats 生效，支持 boundPromoterCount（默认）/ memberCount */
  sortField?: string
  /** 排序方向：asc / desc（默认 desc） */
  sortOrder?: 'asc' | 'desc'
}

export interface PromoterTeamGroupBaseStatsVO {
  teamCount: number
  memberCount: number
  boundPromoterCount: number
  teams?: PromoterTeamGroupStatsTeamVO[]
}

export interface PromoterTeamGroupOrderStatsVO {
  teamCount: number
  orderCount: number
  teams?: PromoterTeamGroupStatsTeamVO[]
}

export interface PromoterTeamGroupSalesStatsVO {
  teamCount: number
  /** 分销金额总计（分） */
  salesAmount: number
  teams?: PromoterTeamGroupStatsTeamVO[]
}

export interface PromoterTeamGroupCustomerStatsVO {
  teamCount: number
  customerCount: number
  teams?: PromoterTeamGroupStatsTeamVO[]
}

// 基础指标（团队数、团队成员数、绑定分销员人数）
export const getPromoterTeamGroupBaseStats = async (params: PromoterTeamGroupStatsReqVO) => {
  return await request.get({ url: `/trade/promoter-team-group/base-stats`, params })
}

// 分销订单统计
export const getPromoterTeamGroupOrderStats = async (params: PromoterTeamGroupStatsReqVO) => {
  return await request.get({ url: `/trade/promoter-team-group/order-stats`, params })
}

// 分销金额统计（金额单位为分）
export const getPromoterTeamGroupSalesStats = async (params: PromoterTeamGroupStatsReqVO) => {
  return await request.get({ url: `/trade/promoter-team-group/sales-stats`, params })
}

// 客户统计
export const getPromoterTeamGroupCustomerStats = async (params: PromoterTeamGroupStatsReqVO) => {
  return await request.get({ url: `/trade/promoter-team-group/customer-stats`, params })
}
