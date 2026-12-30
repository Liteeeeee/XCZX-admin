<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="统计时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          :shortcuts="defaultShortcuts"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-260px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery"
          ><Icon icon="ep:search" class="mr-5px" /> 查询</el-button
        >
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 总计指标 -->
  <el-row :gutter="16" class="mb-16px">
    <el-col v-for="item in summaryCards" :key="item.label" :span="4">
      <ContentWrap class="!mb-0">
        <div class="text-13px text-gray-500">{{ item.label }}</div>
        <div class="mt-8px text-22px text-gray-800 font-bold">{{ item.value }}</div>
      </ContentWrap>
    </el-col>
  </el-row>

  <!-- 单团队明细 -->
  <ContentWrap title="单团队明细">
    <el-table v-loading="loading" :data="list">
      <el-table-column label="所属省总" align="center" prop="teamGroupName" width="160" />
      <el-table-column label="团队编号" align="center" prop="teamCode" width="140" />
      <el-table-column label="团队名称" align="center" prop="teamName" min-width="140" />
      <el-table-column label="团队成员数" align="center" prop="memberCount" width="120">
        <template #default="scope">{{ formatNum(scope.row.memberCount) }}</template>
      </el-table-column>
      <el-table-column label="绑定分销员人数" align="center" prop="boundPromoterCount" width="150">
        <template #default="scope">{{ formatNum(scope.row.boundPromoterCount) }}</template>
      </el-table-column>
      <el-table-column label="分销订单数" align="center" prop="orderCount" width="120">
        <template #default="scope">{{ formatNum(scope.row.orderCount) }}</template>
      </el-table-column>
      <el-table-column label="分销金额" align="center" prop="salesAmount" width="140">
        <template #default="scope">{{ formatAmount(scope.row.salesAmount) }}</template>
      </el-table-column>
      <el-table-column label="客户数" align="center" prop="customerCount" width="120">
        <template #default="scope">{{ formatNum(scope.row.customerCount) }}</template>
      </el-table-column>
    </el-table>
  </ContentWrap>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { fenToYuan } from '@/utils'
import { formatDate, defaultShortcuts } from '@/utils/formatTime'
import { useUserStore } from '@/store/modules/user'
import * as PromoterApi from '@/api/mall/trade/promoter'

defineOptions({ name: 'PromoterTeamGroupMyData' })

const message = useMessage() // 消息弹窗

const loading = ref(false) // 数据加载中
const list = ref<PromoterApi.PromoterTeamGroupStatsTeamVO[]>([]) // 单团队明细
const queryFormRef = ref() // 搜索的表单

const userStore = useUserStore() // 当前登录用户

const queryParams = reactive({
  createTime: [] as string[]
})

// 总计指标
const summary = ref({
  teamCount: 0,
  memberCount: 0,
  boundPromoterCount: 0,
  orderCount: 0,
  salesAmount: 0,
  customerCount: 0
})

const summaryCards = computed(() => [
  { label: '团队数', value: summary.value.teamCount },
  { label: '团队成员数', value: summary.value.memberCount },
  { label: '绑定分销员人数', value: summary.value.boundPromoterCount },
  { label: '分销订单数', value: summary.value.orderCount },
  { label: '分销金额', value: `￥${fenToYuan(summary.value.salesAmount)}` },
  { label: '客户数', value: summary.value.customerCount }
])

/** 从明细项中取第一个存在的字段值（后端各接口字段名可能不同，做兼容） */
const pick = (item: any, keys: string[]) => {
  for (const key of keys) {
    const val = item?.[key]
    if (val !== undefined && val !== null) return val
  }
  return undefined
}

const formatNum = (val?: number) => (val === undefined || val === null ? '-' : val)

const formatAmount = (val?: number) =>
  val === undefined || val === null ? '-' : `￥${fenToYuan(val)}`

/** 重置总计指标 */
const resetSummary = () => {
  summary.value = {
    teamCount: 0,
    memberCount: 0,
    boundPromoterCount: 0,
    orderCount: 0,
    salesAmount: 0,
    customerCount: 0
  }
}

/** 查询本人所属省总下的全部团队编号，并记录 teamCode -> 省总名 */
const getMyTeamCodes = async () => {
  const userId = userStore.getUser.id
  const data = await PromoterApi.getPromoterTeamGroupPage({
    pageNo: 1,
    pageSize: 100,
    adminUserId: userId
  })
  const groups = data?.list || []
  const teamCodes: string[] = []
  const teamGroupMap: Record<string, string> = {}
  if (groups.length === 0) {
    return { teamCodes, teamGroupMap }
  }
  // 逐个取详情，拿到组内团队列表（分页接口不返回 teams）
  const details = await Promise.all(
    groups.map((group) => PromoterApi.getPromoterTeamGroup(group.id!))
  )
  details.forEach((group) => {
    ;(group?.teams || []).forEach((team) => {
      if (team.teamCode && !teamGroupMap[team.teamCode]) {
        teamGroupMap[team.teamCode] = group?.name || ''
        teamCodes.push(team.teamCode)
      }
    })
  })
  return { teamCodes, teamGroupMap }
}

/** 查询本人的省总数据 */
const getData = async () => {
  if (!queryParams.createTime || queryParams.createTime.length !== 2) {
    message.warning('请选择统计时间')
    return
  }
  loading.value = true
  try {
    // 1. 取本人所属省总下的全部团队编号
    const { teamCodes, teamGroupMap } = await getMyTeamCodes()
    if (teamCodes.length === 0) {
      message.warning('您名下暂无可统计的省总或团队')
      list.value = []
      resetSummary()
      return
    }

    // 2. 并发拉取 4 类统计
    const params: PromoterApi.PromoterTeamGroupStatsReqVO = {
      teamCodes,
      startTime: queryParams.createTime[0],
      endTime: queryParams.createTime[1]
    }
    const [base, order, sales, customer] = await Promise.all([
      PromoterApi.getPromoterTeamGroupBaseStats(params),
      PromoterApi.getPromoterTeamGroupOrderStats(params),
      PromoterApi.getPromoterTeamGroupSalesStats(params),
      PromoterApi.getPromoterTeamGroupCustomerStats(params)
    ])

    // 3. 总计
    summary.value = {
      teamCount: base?.teamCount ?? 0,
      memberCount: base?.memberCount ?? 0,
      boundPromoterCount: base?.boundPromoterCount ?? 0,
      orderCount: order?.orderCount ?? 0,
      salesAmount: sales?.salesAmount ?? 0,
      customerCount: customer?.customerCount ?? 0
    }

    // 4. 合并单团队明细（以 base-stats 的顺序为准）
    const rowMap = new Map<
      string,
      PromoterApi.PromoterTeamGroupStatsTeamVO & { teamGroupName?: string }
    >()
    const ensureRow = (team: PromoterApi.PromoterTeamGroupStatsTeamVO) => {
      const code = team.teamCode || ''
      if (!rowMap.has(code)) {
        rowMap.set(code, {
          teamCode: team.teamCode,
          teamName: team.teamName || teamGroupMap[code] || code,
          teamGroupName: teamGroupMap[code]
        })
      }
      return rowMap.get(code)!
    }
    ;(base?.teams || []).forEach((team) => {
      const row = ensureRow(team)
      row.memberCount = pick(team, ['memberCount'])
      row.boundPromoterCount = pick(team, ['boundPromoterCount'])
    })
    ;(order?.teams || []).forEach((team) => {
      ensureRow(team).orderCount = pick(team, ['orderCount', 'count', 'value'])
    })
    ;(sales?.teams || []).forEach((team) => {
      ensureRow(team).salesAmount = pick(team, ['salesAmount', 'amount'])
    })
    ;(customer?.teams || []).forEach((team) => {
      ensureRow(team).customerCount = pick(team, ['customerCount', 'count', 'value'])
    })
    list.value = Array.from(rowMap.values())
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getData()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  const now = new Date()
  const start = new Date(now.getTime() - 30 * 24 * 3600 * 1000)
  queryParams.createTime = [formatDate(start), formatDate(now)]
  list.value = []
  resetSummary()
}

/** 初始化：默认查询最近 30 天 */
onMounted(() => {
  const now = new Date()
  const start = new Date(now.getTime() - 30 * 24 * 3600 * 1000)
  queryParams.createTime = [formatDate(start), formatDate(now)]
  getData()
})
</script>
