<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="组名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入组名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="管理员" prop="adminUserId">
        <el-select
          v-model="queryParams.adminUserId"
          placeholder="请选择管理员"
          clearable
          filterable
          class="!w-240px"
        >
          <el-option
            v-for="item in adminList"
            :key="item.id"
            :label="item.nickname"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['trade:promoter-team-group:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 创建团队组
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="组编码" align="center" prop="code" width="120" />
      <el-table-column label="组名称" align="center" prop="name" min-width="140" />
      <el-table-column label="业务员姓名" align="center" prop="promoterName" min-width="120">
        <template #default="scope">
          <span v-if="scope.row.promoterName">{{ scope.row.promoterName }}</span>
          <span v-else class="text-gray-400">无</span>
        </template>
      </el-table-column>
      <el-table-column label="手机号" align="center" prop="promoterMobile" min-width="130" />
      <el-table-column label="绑定管理员" align="center" prop="adminName" min-width="120">
        <template #default="scope">
          <span v-if="scope.row.adminName">{{ scope.row.adminName }}</span>
          <span v-else class="text-gray-400">无</span>
        </template>
      </el-table-column>
      <el-table-column label="团队数量" align="center" prop="teamCount" width="100" />
      <el-table-column label="状态" align="center" prop="status" width="90">
        <template #default="scope">
          <el-switch
            v-model="scope.row.status"
            :active-value="0"
            :inactive-value="1"
            @change="handleStatusChange(scope.row)"
            v-hasPermi="['trade:promoter-team-group:update']"
          />
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" show-overflow-tooltip />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180"
      />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['trade:promoter-team-group:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['trade:promoter-team-group:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <TeamGroupForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as PromoterApi from '@/api/mall/trade/promoter'
import * as UserApi from '@/api/system/user'
import TeamGroupForm from './TeamGroupForm.vue'

defineOptions({ name: 'PromoterTeamGroup' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总条数
const list = ref<PromoterApi.PromoterTeamGroupVO[]>([]) // 列表数据
const adminList = ref<UserApi.UserVO[]>([]) // 管理员列表
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined as string | undefined,
  adminUserId: undefined as number | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref() // 搜索的表单
const formRef = ref() // 表单 Ref

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await PromoterApi.getPromoterTeamGroupPage(queryParams)
    list.value = data.list || []
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 修改状态操作：更新接口要求传完整字段，先取详情再提交 */
const handleStatusChange = async (row: PromoterApi.PromoterTeamGroupVO) => {
  const status = row.status!
  try {
    const text = status === 0 ? '开启' : '禁用'
    await message.confirm(`确认要${text}团队组"${row.name}"吗?`)
    const detail = await PromoterApi.getPromoterTeamGroup(row.id!)
    await PromoterApi.updatePromoterTeamGroup({
      id: detail.id,
      name: detail.name,
      promoterId: detail.promoterId,
      teamIds: (detail.teams || []).map((team) => team.id),
      status,
      remark: detail.remark
    })
    message.success(text + '成功')
  } catch {
    // 异常或取消时，恢复状态
    row.status = status === 0 ? 1 : 0
  }
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await PromoterApi.deletePromoterTeamGroup(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(async () => {
  getList()
  adminList.value = await UserApi.getSimpleUserList()
})
</script>
