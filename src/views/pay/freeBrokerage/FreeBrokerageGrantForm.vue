<template>
  <Dialog v-model="dialogVisible" title="发放 / 扣减额度" width="520px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="用户编号" prop="userId">
        <el-input-number
          v-model="formData.userId"
          :min="1"
          :controls="false"
          placeholder="请输入用户编号"
          class="w-full"
        />
      </el-form-item>

      <el-form-item label="变动金额" prop="price">
        <el-input-number
          v-model="formData.price"
          :precision="2"
          :controls="false"
          placeholder="正数为发放，负数为扣减"
          class="w-full"
        />
        <el-text class="w-full" size="small" type="info">
          单位：元。正数为发放；负数为扣减，最多将剩余额度扣减到 0
        </el-text>
      </el-form-item>

      <el-form-item label="变动原因" prop="reason">
        <el-input v-model="formData.reason" type="textarea" :rows="3" placeholder="请输入变动原因" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import * as FreeBrokerageApi from '@/api/pay/freeBrokerage'
import { yuanToFen } from '@/utils'

defineOptions({ name: 'FreeBrokerageGrantForm' })

const message = useMessage() // 消息弹窗
const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = ref<{ userId?: number; price?: number; reason: string }>({
  userId: undefined,
  price: undefined,
  reason: ''
})
const formRules = reactive({
  userId: [{ required: true, message: '用户编号不能为空', trigger: 'blur' }],
  price: [{ required: true, message: '变动金额不能为空', trigger: 'blur' }],
  reason: [{ required: true, message: '变动原因不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = (userId?: number) => {
  dialogVisible.value = true
  formData.value = { userId: userId ?? undefined, price: undefined, reason: '' }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 金额为 0 时无意义，直接拦截
  if (!formData.value.price) {
    message.warning('变动金额不能为 0')
    return
  }

  // 提交请求
  formLoading.value = true
  try {
    await FreeBrokerageApi.grantFreeBrokerage({
      userId: formData.value.userId!,
      price: yuanToFen(formData.value.price),
      reason: formData.value.reason
    })
    message.success('额度变动成功')
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
