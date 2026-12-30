<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="620px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="110px"
      v-loading="formLoading"
    >
      <el-form-item label="组名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入组名称" clearable />
      </el-form-item>

      <el-form-item label="绑定管理员" prop="promoterId">
        <el-select
          v-model="formData.promoterId"
          placeholder="请选择成员"
          clearable
          filterable
          class="w-full"
          @change="handlePromoterChange"
        >
          <el-option
            v-for="item in promoterList"
            :key="item.id"
            :label="item.name ? `${item.name}（${item.mobile}）` : item.mobile"
            :value="item.id"
          />
        </el-select>
        <el-text class="w-full" size="small" type="info">
          一个成员只能绑定一个团队组，重复选择会被拦截
        </el-text>
      </el-form-item>

      <el-form-item label="绑定团队" prop="teamIds">
        <el-select
          v-model="formData.teamIds"
          placeholder="请选择团队"
          multiple
          filterable
          clearable
          class="w-full"
        >
          <el-option
            v-for="item in teamList"
            :key="item.id"
            :label="`${item.name}（${item.teamCode}）`"
            :value="item.id"
          />
        </el-select>
        <el-text class="w-full" size="small" type="info">
          仅展示未被其他团队组绑定的团队，可多选
        </el-text>
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入备注信息"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as PromoterApi from '@/api/mall/trade/promoter'

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('创建省总') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formRef = ref() // 表单 Ref

const promoterList = ref<PromoterApi.PromoterVO[]>([]) // 可绑定的推广员（成员）列表
const teamList = ref<PromoterApi.PromoterTeamGroupTeamVO[]>([]) // 可绑定的团队列表

const formData = reactive({
  id: undefined as number | undefined,
  name: '',
  promoterId: undefined as number | undefined,
  teamIds: [] as number[],
  status: 0,
  remark: ''
})

const formRules = reactive({
  name: [{ required: true, message: '组名称不能为空', trigger: 'blur' }],
  promoterId: [{ required: true, message: '绑定管理员不能为空', trigger: 'change' }],
  teamIds: [
    {
      required: true,
      type: 'array',
      min: 1,
      message: '请至少选择一个团队',
      trigger: 'change'
    }
  ],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
})

/** 判断成员是否已绑定团队组（一个成员只能有一个组，编辑时排除自身） */
const isPromoterBound = async (promoterId: number) => {
  const data = await PromoterApi.getPromoterTeamGroupPage({
    promoterId,
    pageNo: 1,
    pageSize: 1
  })
  return (data?.list || []).some((item: PromoterApi.PromoterTeamGroupVO) => item.id !== formData.id)
}

/** 选择成员时实时校验 */
const handlePromoterChange = async (promoterId: number) => {
  if (!promoterId) return
  formLoading.value = true
  try {
    if (await isPromoterBound(promoterId)) {
      message.warning('该成员已绑定团队组，一个成员只能绑定一个团队组')
      formData.promoterId = undefined
    }
  } finally {
    formLoading.value = false
  }
}

/** 加载可绑定的推广员（成员）列表，仅取已创建系统用户的成员 */
const loadPromoterList = async () => {
  const data = await PromoterApi.getPromoterPage({
    adminUserCreated: true,
    pageNo: 1,
    pageSize: 100
  })
  promoterList.value = data?.list || []
}

/** 加载可绑定的团队列表 */
const loadTeamList = async () => {
  const data = await PromoterApi.getPromoterTeamGroupAvailableTeamList({
    excludeGroupId: formData.id
  })
  teamList.value = data || []
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '创建省总' : '编辑省总'
  formType.value = type
  resetForm()

  // 加载推广员（成员）列表
  if (promoterList.value.length === 0) {
    await loadPromoterList()
  }

  // 修改时，回填数据
  if (id) {
    formLoading.value = true
    try {
      const data = await PromoterApi.getPromoterTeamGroup(id)
      formData.id = data.id
      formData.name = data.name
      formData.promoterId = data.promoterId
      formData.teamIds = (data.teams || []).map(
        (team: PromoterApi.PromoterTeamGroupTeamVO) => team.id
      )
      formData.status = data.status ?? 0
      formData.remark = data.remark || ''
    } finally {
      formLoading.value = false
    }
  }

  await loadTeamList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return

  formLoading.value = true
  try {
    // 提交前兜底校验：该成员是否已绑定其他团队组
    if (formData.promoterId && (await isPromoterBound(formData.promoterId))) {
      message.warning('该成员已绑定团队组，一个成员只能绑定一个团队组')
      return
    }

    const submitData: PromoterApi.PromoterTeamGroupVO = {
      id: formData.id,
      name: formData.name,
      promoterId: formData.promoterId!,
      teamIds: formData.teamIds,
      status: formData.status,
      remark: formData.remark
    }

    if (formType.value === 'create') {
      await PromoterApi.createPromoterTeamGroup(submitData)
      message.success('创建省总成功')
    } else {
      await PromoterApi.updatePromoterTeamGroup(submitData)
      message.success('修改省总成功')
    }

    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  Object.assign(formData, {
    id: undefined,
    name: '',
    promoterId: undefined,
    teamIds: [],
    status: 0,
    remark: ''
  })
  formRef.value?.resetFields()
}
</script>
