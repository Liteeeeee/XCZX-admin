<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="80px"
    >
      <el-form-item label="处理状态" prop="processed">
        <el-select v-model="queryParams.processed" class="!w-240px" clearable placeholder="全部">
          <el-option label="已处理" :value="true" />
          <el-option label="未处理" :value="false" />
        </el-select>
      </el-form-item>
      <el-form-item label="反馈类型" prop="typeCode">
        <el-select v-model="queryParams.typeCode" class="!w-240px" clearable placeholder="全部">
          <el-option
            v-for="item in typeList"
            :key="item.code"
            :label="item.name"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="反馈时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          重置
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column align="center" label="编号" min-width="80px" prop="id" />
      <el-table-column align="center" label="用户编号" min-width="100px" prop="userId" />
      <el-table-column align="center" label="用户昵称" min-width="120px" prop="userNickname" />
      <el-table-column align="center" label="手机号" min-width="120px" prop="userMobile" />
      <el-table-column align="center" label="反馈类型" min-width="100px" prop="typeName" />
      <el-table-column align="left" label="反馈内容" min-width="200px" prop="content" />
      <el-table-column align="center" label="反馈图片" min-width="130px">
        <template #default="{ row }">
          <div v-if="row.picUrls?.length" class="flex flex-wrap gap-4px">
            <el-image
              v-for="(url, index) in row.picUrls.slice(0, 3)"
              :key="index"
              :src="normalizeImageUrl(url)"
              :preview-src-list="row.picUrls.map(normalizeImageUrl)"
              :initial-index="index"
              style="width: 32px; height: 32px"
              fit="cover"
              preview-teleported
            />
          </div>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="联系方式" min-width="120px" prop="contact" />
      <el-table-column align="center" label="处理状态" min-width="90px" prop="processed">
        <template #default="{ row }">
          <el-tag :type="row.processed ? 'success' : 'warning'">
            {{ row.processed ? '已处理' : '未处理' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" label="处理结果" min-width="160px" prop="processResult" />
      <el-table-column align="center" label="处理人" min-width="100px" prop="processUserName" />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="处理时间"
        min-width="160px"
        prop="processTime"
      />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="反馈时间"
        min-width="160px"
        prop="createTime"
      />
      <el-table-column align="center" fixed="right" label="操作" width="140px">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row.id)">详情</el-button>
          <el-button
            v-hasPermi="['trade:feedback:audit']"
            link
            type="success"
            @click="openAudit(row.id)"
          >
            审核
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <Dialog v-model="detailVisible" title="反馈详情" width="800px">
    <el-descriptions v-loading="detailLoading" :column="2" border>
      <el-descriptions-item label="反馈编号">{{ detailData?.id }}</el-descriptions-item>
      <el-descriptions-item label="用户编号">{{ detailData?.userId }}</el-descriptions-item>
      <el-descriptions-item label="用户昵称">{{ detailData?.userNickname || '-' }}</el-descriptions-item>
      <el-descriptions-item label="手机号">{{ detailData?.userMobile || '-' }}</el-descriptions-item>
      <el-descriptions-item label="反馈类型">{{ detailData?.typeName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="联系方式">{{ detailData?.contact || '-' }}</el-descriptions-item>
      <el-descriptions-item label="反馈内容" :span="2">
        <el-text style="white-space: pre-wrap; word-break: break-word">
          {{ detailData?.content || '-' }}
        </el-text>
      </el-descriptions-item>
      <el-descriptions-item v-if="detailPicUrls.length" label="反馈图片" :span="2">
        <div class="flex flex-wrap gap-12px">
          <el-image
            v-for="(url, index) in detailPicUrls"
            :key="url"
            :src="url"
            :preview-src-list="detailPicUrls"
            :initial-index="index"
            style="width: 120px; height: 100px"
            fit="cover"
            preview-teleported
          />
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="处理状态">
        <el-tag v-if="detailData" :type="detailData.processed ? 'success' : 'warning'">
          {{ detailData.processed ? '已处理' : '未处理' }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="处理人">{{ detailData?.processUserName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="处理时间">
        {{ detailData?.processTime ? formatDate(detailData.processTime) : '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="反馈时间">
        {{ detailData?.createTime ? formatDate(detailData.createTime) : '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="处理结果" :span="2">
        {{ detailData?.processResult || '-' }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailVisible = false">关 闭</el-button>
    </template>
  </Dialog>

  <FeedbackAuditForm ref="auditFormRef" @success="getList" />
</template>

<script lang="ts" setup>
import * as FeedbackApi from '@/api/mall/trade/feedback'
import { dateFormatter, formatDate } from '@/utils/formatTime'
import FeedbackAuditForm from './components/FeedbackAuditForm.vue'

defineOptions({ name: 'TradeFeedback' })

const loading = ref(true)
const list = ref<FeedbackApi.FeedbackVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  processed: undefined,
  typeCode: undefined,
  createTime: undefined
})
const queryFormRef = ref()

// 反馈类型选项
const typeList = ref<FeedbackApi.FeedbackTypeVO[]>([])
const getTypeList = async () => {
  typeList.value = await FeedbackApi.getFeedbackTypeList()
}

// 图片地址归一化：兼容完整 URL、/admin-api 相对路径、纯 OSS 对象 Key
const cdnBaseUrl = 'https://xiancao.oss-cn-beijing.aliyuncs.com'
const normalizeImageUrl = (url: string): string => {
  const trimmedUrl = (url || '').trim()
  if (!trimmedUrl) return ''
  if (/^https?:\/\//i.test(trimmedUrl)) return trimmedUrl
  if (trimmedUrl.startsWith('/admin-api') || trimmedUrl.startsWith('/app-api')) {
    return `${window.location.origin}${trimmedUrl}`
  }
  if (!trimmedUrl.startsWith('/')) {
    return `${cdnBaseUrl}/${trimmedUrl}`
  }
  return `${import.meta.env.VITE_BASE_URL}${trimmedUrl}`
}

const getList = async () => {
  loading.value = true
  try {
    const data = await FeedbackApi.getFeedbackPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

// 详情
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailData = ref<FeedbackApi.FeedbackVO>()
const detailPicUrls = computed<string[]>(() =>
  (detailData.value?.picUrls || []).map(normalizeImageUrl).filter((url) => !!url)
)
const openDetail = async (id: number) => {
  detailVisible.value = true
  detailLoading.value = true
  try {
    detailData.value = await FeedbackApi.getFeedback(id)
  } finally {
    detailLoading.value = false
  }
}

// 审核
const auditFormRef = ref()
const openAudit = (id: number) => {
  auditFormRef.value.open(id)
}

onMounted(() => {
  getTypeList()
  getList()
})
</script>
