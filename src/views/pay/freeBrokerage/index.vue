<template>
  <ContentWrap>
    <el-tabs v-model="activeTab">
      <!-- 1. 额度账户 -->
      <el-tab-pane label="额度账户" name="account">
        <!-- 搜索工作栏 -->
        <el-form
          class="-mb-15px"
          :model="accountQueryParams"
          ref="accountQueryFormRef"
          :inline="true"
          label-width="68px"
        >
          <el-form-item label="用户编号" prop="userId">
            <el-input
              v-model="accountQueryParams.userId"
              placeholder="请输入用户编号"
              clearable
              @keyup.enter="handleAccountQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="手机号" prop="mobile">
            <el-input
              v-model="accountQueryParams.mobile"
              placeholder="请输入用户手机号"
              clearable
              @keyup.enter="handleAccountQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="用户类型" prop="userType">
            <el-select
              v-model="accountQueryParams.userType"
              placeholder="请选择用户类型"
              clearable
              class="!w-240px"
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.USER_TYPE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="创建时间" prop="createTime">
            <el-date-picker
              v-model="accountQueryParams.createTime"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="daterange"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="handleAccountQuery"
              ><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button
            >
            <el-button @click="resetAccountQuery"
              ><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button
            >
            <el-button
              type="primary"
              plain
              @click="openGrantForm()"
              v-hasPermi="['pay:free-brokerage:grant']"
            >
              <Icon icon="ep:edit" class="mr-5px" /> 发放 / 扣减
            </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <!-- 2. 额度流水 -->
      <el-tab-pane label="额度流水" name="record">
        <el-form
          class="-mb-15px"
          :model="recordQueryParams"
          ref="recordQueryFormRef"
          :inline="true"
          label-width="68px"
        >
          <el-form-item label="用户编号" prop="userId">
            <el-input
              v-model="recordQueryParams.userId"
              placeholder="请输入用户编号"
              clearable
              @keyup.enter="handleRecordQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="手机号" prop="mobile">
            <el-input
              v-model="recordQueryParams.mobile"
              placeholder="请输入用户手机号"
              clearable
              @keyup.enter="handleRecordQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="业务分类" prop="bizType">
            <el-select
              v-model="recordQueryParams.bizType"
              placeholder="请选择业务分类"
              clearable
              class="!w-240px"
            >
              <el-option
                v-for="item in BIZ_TYPE_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="创建时间" prop="createTime">
            <el-date-picker
              v-model="recordQueryParams.createTime"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="daterange"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="handleRecordQuery"
              ><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button
            >
            <el-button @click="resetRecordQuery"
              ><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button
            >
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <!-- 账户列表 -->
    <el-table
      v-if="activeTab === 'account'"
      v-loading="accountLoading"
      :data="accountList"
      :stripe="true"
      :show-overflow-tooltip="true"
    >
      <el-table-column label="编号" align="center" prop="id" width="80px" />
      <el-table-column label="用户编号" align="center" prop="userId" />
      <el-table-column label="手机号" align="center" prop="mobile" width="140px" />
      <el-table-column label="用户类型" align="center" prop="userType">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.USER_TYPE" :value="scope.row.userType" />
        </template>
      </el-table-column>
      <el-table-column label="剩余额度" align="center" prop="balance">
        <template #default="{ row }">
          <span class="font-bold">{{ fenToYuan(row.balance) }} 元</span>
        </template>
      </el-table-column>
      <el-table-column label="历史总充值额度" align="center">
        <template #default="{ row }">
          {{ fenToYuan((row.balance || 0) + (row.totalDeduct || 0)) }} 元
        </template>
      </el-table-column>
      <el-table-column label="历史消耗" align="center" prop="totalDeduct">
        <template #default="{ row }"> {{ fenToYuan(row.totalDeduct) }} 元</template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作" align="center" width="180px">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openGrantForm(scope.row.userId)"
            v-hasPermi="['pay:free-brokerage:grant']"
          >
            发放 / 扣减
          </el-button>
          <el-button link type="primary" @click="handleViewRecord(scope.row.userId)">
            流水
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 流水列表 -->
    <el-table
      v-else
      v-loading="recordLoading"
      :data="recordList"
      :stripe="true"
      :show-overflow-tooltip="true"
    >
      <el-table-column label="编号" align="center" prop="id" width="80px" />
      <el-table-column label="流水号" align="center" prop="no" width="180px" />
      <el-table-column label="用户编号" align="center" prop="userId" />
      <el-table-column label="手机号" align="center" prop="mobile" width="140px" />
      <el-table-column label="业务分类" align="center" prop="bizType">
        <template #default="{ row }">
          <el-tag :type="getBizTypeTag(row.bizType)">{{
            getBizTypeLabel(row.bizType)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="关联订单号" align="center" prop="orderNo" width="180px">
        <template #default="{ row }">{{ row.orderNo || '-' }}</template>
      </el-table-column>
      <el-table-column label="订单金额" align="center" prop="orderPayPrice">
        <template #default="{ row }">
          {{ row.orderPayPrice != null ? fenToYuan(row.orderPayPrice) + ' 元' : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="下单时间" align="center" prop="orderCreateTime" width="180px">
        <template #default="{ row }">
          {{ row.orderCreateTime ? dateFormatter(row, {}, row.orderCreateTime) : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="流水说明" align="center" prop="title" />
      <el-table-column label="变动金额" align="center" prop="price">
        <template #default="{ row }">
          <span :class="row.price >= 0 ? 'text-green-500' : 'text-red-500'">
            {{ row.price >= 0 ? '+' : '' }}{{ fenToYuan(row.price) }} 元
          </span>
        </template>
      </el-table-column>
      <el-table-column label="变动后余额" align="center" prop="balance">
        <template #default="{ row }"> {{ fenToYuan(row.balance) }} 元</template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
    </el-table>
    <!-- 账户分页 -->
    <Pagination
      v-if="activeTab === 'account'"
      :total="accountTotal"
      v-model:page="accountQueryParams.pageNo"
      v-model:limit="accountQueryParams.pageSize"
      @pagination="getAccountList"
    />
    <!-- 流水分页 -->
    <Pagination
      v-else
      :total="recordTotal"
      v-model:page="recordQueryParams.pageNo"
      v-model:limit="recordQueryParams.pageSize"
      @pagination="getRecordList"
    />
  </ContentWrap>

  <!-- 发放 / 扣减弹窗 -->
  <FreeBrokerageGrantForm ref="grantFormRef" @success="getAccountList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { fenToYuan } from '@/utils'
import * as FreeBrokerageApi from '@/api/pay/freeBrokerage'
import FreeBrokerageGrantForm from './FreeBrokerageGrantForm.vue'

defineOptions({ name: 'FreeBrokerage' })

/** 业务分类选项：1 发放、2 订单扣除、3 订单退回 */
const BIZ_TYPE_OPTIONS = [
  { value: 1, label: '发放', tag: 'success' },
  { value: 2, label: '订单扣除', tag: 'danger' },
  { value: 3, label: '订单退回', tag: 'info' }
]
const getBizTypeLabel = (value: number) =>
  BIZ_TYPE_OPTIONS.find((item) => item.value === value)?.label || '-'
const getBizTypeTag = (value: number) =>
  BIZ_TYPE_OPTIONS.find((item) => item.value === value)?.tag || 'info'

const activeTab = ref('account') // 当前 Tab：account 账户、record 流水

/** ========== 额度账户 ========== */
const accountLoading = ref(true) // 列表的加载中
const accountTotal = ref(0) // 列表的总页数
const accountList = ref([]) // 列表的数据
const accountQueryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined,
  mobile: undefined,
  userType: undefined,
  createTime: []
})
const accountQueryFormRef = ref() // 搜索的表单

/** 查询账户列表 */
const getAccountList = async () => {
  accountLoading.value = true
  try {
    const data = await FreeBrokerageApi.getFreeBrokeragePage(accountQueryParams)
    accountList.value = data.list
    accountTotal.value = data.total
  } finally {
    accountLoading.value = false
  }
}

/** 账户搜索按钮操作 */
const handleAccountQuery = () => {
  accountQueryParams.pageNo = 1
  getAccountList()
}

/** 账户重置按钮操作 */
const resetAccountQuery = () => {
  accountQueryFormRef.value.resetFields()
  handleAccountQuery()
}

/** ========== 额度流水 ========== */
const recordLoading = ref(true) // 列表的加载中
const recordTotal = ref(0) // 列表的总页数
const recordList = ref([]) // 列表的数据
const recordQueryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined,
  mobile: undefined,
  bizType: undefined,
  createTime: []
})
const recordQueryFormRef = ref() // 搜索的表单
const recordLoaded = ref(false) // 流水是否已加载过

/** 查询流水列表 */
const getRecordList = async () => {
  recordLoading.value = true
  try {
    const data = await FreeBrokerageApi.getFreeBrokerageRecordPage(recordQueryParams)
    recordList.value = data.list
    recordTotal.value = data.total
    recordLoaded.value = true
  } finally {
    recordLoading.value = false
  }
}

/** 流水搜索按钮操作 */
const handleRecordQuery = () => {
  recordQueryParams.pageNo = 1
  getRecordList()
}

/** 流水重置按钮操作 */
const resetRecordQuery = () => {
  recordQueryFormRef.value.resetFields()
  handleRecordQuery()
}

/** 查看指定用户的流水 */
const handleViewRecord = (userId: number) => {
  recordQueryParams.userId = userId
  recordQueryParams.mobile = undefined
  recordQueryParams.pageNo = 1
  activeTab.value = 'record'
  getRecordList()
}

/** ========== 发放 / 扣减 ========== */
const grantFormRef = ref()
const openGrantForm = (userId?: number) => {
  grantFormRef.value.open(userId)
}

/** 切换到流水 Tab 时，首次自动加载 */
watch(activeTab, (tab) => {
  if (tab === 'record' && !recordLoaded.value) {
    getRecordList()
  }
})

/** 初始化 **/
onMounted(() => {
  getAccountList()
})
</script>
