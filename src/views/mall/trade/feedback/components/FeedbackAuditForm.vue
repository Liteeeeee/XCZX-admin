<template>
  <Dialog v-model="dialogVisible" title="审核意见反馈" width="600px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="90px"
    >
      <el-form-item label="处理结果" prop="processResult">
        <el-input
          v-model="formData.processResult"
          type="textarea"
          :rows="4"
          maxlength="1000"
          show-word-limit
          placeholder="请输入处理结果（审核意见）"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import * as FeedbackApi from '@/api/mall/trade/feedback'

const message = useMessage()
const { t } = useI18n()

const dialogVisible = ref(false)
const formLoading = ref(false)
const formData = ref<{
  id?: number
  processResult?: string
}>({
  id: undefined,
  processResult: undefined
})
const formRules = reactive({
  processResult: [{ required: true, message: '处理结果不能为空', trigger: 'blur' }]
})
const formRef = ref()

/** 打开弹窗 */
const open = (id: number) => {
  dialogVisible.value = true
  resetForm()
  formData.value.id = id
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    await FeedbackApi.auditFeedback({
      id: formData.value.id as number,
      processResult: formData.value.processResult as string
    })
    message.success(t('common.updateSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    processResult: undefined
  }
  formRef.value?.resetFields()
}
</script>
