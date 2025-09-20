<template>
  <div class="claim-insurance-page">
    <div class="max-w-4xl mx-auto p-6">
      <!-- 页面标题 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">💰 保险理赔</h1>
        <p class="text-gray-600">申请理赔并获得ESG NFT奖励</p>
      </div>

      <!-- 钱包连接 -->
      <div class="mb-8">
        <WalletConnect />
      </div>

      <div v-if="isConnected" class="space-y-6">
        <!-- 我的保单 -->
        <div class="bg-white rounded-xl shadow-lg p-6 border">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-semibold flex items-center gap-2">
              <FileText class="w-5 h-5 text-blue-600" />
              我的保单
            </h2>
            <button
              @click="loadPolicies"
              :disabled="isLoading"
              class="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <RefreshCw :class="['w-4 h-4', isLoading && 'animate-spin']" />
              刷新
            </button>
          </div>

          <div v-if="policies.length > 0" class="space-y-4">
            <div
              v-for="policy in policies"
              :key="policy.id"
              class="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div class="flex items-center justify-between">
                <div class="flex-1">
                  <div class="flex items-center gap-3 mb-2">
                    <div class="text-lg font-medium">保单 #{{ policy.id }}</div>
                    <div
                      class="px-2 py-1 rounded-full text-xs font-medium"
                      :class="getStatusColor(policy.hasClaimed ? 'CLAIMED' : (policy.isActive ? 'ACTIVE' : 'EXPIRED'))"
                    >
                      {{ getStatusText(policy.hasClaimed ? 'CLAIMED' : (policy.isActive ? 'ACTIVE' : 'EXPIRED')) }}
                    </div>
                  </div>
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div class="text-gray-600">阈值</div>
                      <div class="font-medium">{{ policy.threshold }}</div>
                    </div>
                    <div>
                      <div class="text-gray-600">保费</div>
                      <div class="font-medium">{{ policy.premium }} ETH</div>
                    </div>
                    <div>
                      <div class="text-gray-600">赔付金额</div>
                      <div class="font-medium">{{ policy.premium }} ETH</div>
                    </div>
                    <div>
                      <div class="text-gray-600">购买时间</div>
                      <div class="font-medium">{{ formatDate(policy.createdAt) }}</div>
                    </div>
                  </div>
                </div>
                <div class="ml-4">
                  <button
                    v-if="policy.isActive && !policy.hasClaimed"
                    @click="claimPolicy(policy.id)"
                    :disabled="isProcessing"
                    class="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    <span v-if="isProcessing">理赔中...</span>
                    <span v-else>申请理赔</span>
                  </button>
                  <div v-else-if="policy.hasClaimed" class="text-green-600 font-medium flex items-center gap-2">
                    <CheckCircle class="w-4 h-4" />
                    已理赔
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else-if="isLoading" class="text-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p class="text-gray-600">加载中...</p>
          </div>

          <div v-else class="text-center py-8">
            <FileX class="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p class="text-gray-600 mb-4">暂无保单</p>
            <router-link
              to="/buy"
              class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2"
            >
              <Plus class="w-4 h-4" />
              购买保险
            </router-link>
          </div>
        </div>

        <!-- 理赔条件说明 -->
        <div class="bg-white rounded-xl shadow-lg p-6 border">
          <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
            <Info class="w-5 h-5 text-green-600" />
            理赔条件
          </h3>
          
          <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div class="flex items-start gap-3">
              <AlertTriangle class="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <div class="font-medium text-yellow-800 mb-2">自动理赔触发条件</div>
                <ul class="text-sm text-yellow-700 space-y-1">
                  <li>• 当前干旱指数低于您设定的阈值</li>
                  <li>• 保单状态为有效（ACTIVE）</li>
                  <li>• 满足合约设定的其他条件</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- ESG NFT 展示 -->
        <div v-if="nftData.length > 0" class="bg-white rounded-xl shadow-lg p-6 border">
          <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
            <Award class="w-5 h-5 text-purple-600" />
            我的ESG NFT
          </h3>
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div
              v-for="nft in nftData"
              :key="nft.tokenId"
              class="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div class="aspect-square bg-gradient-to-br from-green-400 to-blue-500 rounded-lg mb-4 flex items-center justify-center">
                <div class="text-white text-4xl">🌱</div>
              </div>
              <div class="space-y-2">
                <div class="font-medium">ESG NFT #{{ nft.tokenId }}</div>
                <div class="text-sm text-gray-600">
                  <div>碳积分: {{ nft.carbonScore }}</div>
                  <div>获得时间: {{ formatDate(nft.mintDate) }}</div>
                </div>
                <div class="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                  环保贡献证明
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 理赔成功提示 -->
        <div v-if="claimSuccess" class="bg-green-100 border border-green-300 text-green-700 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle class="w-5 h-5" />
          <div>
            <div class="font-medium">理赔成功！</div>
            <div class="text-sm">您已获得 {{ claimSuccess.amount }} ETH 赔付和一个ESG NFT</div>
          </div>
        </div>
      </div>

      <!-- 未连接钱包提示 -->
      <div v-else class="text-center py-12">
        <Wallet class="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 mb-2">请先连接钱包</h3>
        <p class="text-gray-600">连接钱包后即可查看和管理您的保单</p>
      </div>

      <!-- 错误提示 -->
      <div v-if="error" class="mt-6 p-4 bg-red-100 border border-red-300 text-red-700 rounded-lg flex items-center gap-2">
        <AlertCircle class="w-5 h-5" />
        <span>{{ error }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import {
  FileText,
  RefreshCw,
  DollarSign,
  CheckCircle,
  FileX,
  Plus,
  Info,
  AlertTriangle,
  Award,
  Wallet,
  AlertCircle
} from 'lucide-vue-next'
import { useContracts } from '@/composables/useContracts'
import type { Policy, NFTData } from '@/types/contracts'
import WalletConnect from '@/components/WalletConnect.vue'

const {
  isConnected,
  isLoading,
  error,
  getUserPolicies,
  claimInsurance,
  getUserNFTs
} = useContracts()

const policies = ref<Policy[]>([])
const nftData = ref<NFTData[]>([])
const isProcessing = ref(false)
const claimSuccess = ref<{ amount: string } | null>(null)

// 获取状态颜色
const getStatusColor = (status: string) => {
  switch (status) {
    case 'ACTIVE': return 'bg-green-100 text-green-800'
    case 'CLAIMED': return 'bg-blue-100 text-blue-800'
    case 'EXPIRED': return 'bg-gray-100 text-gray-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

// 获取状态文本
const getStatusText = (status: string) => {
  switch (status) {
    case 'ACTIVE': return '有效'
    case 'CLAIMED': return '已理赔'
    case 'EXPIRED': return '已过期'
    default: return '未知'
  }
}

// 格式化日期
const formatDate = (timestamp: number) => {
  return new Date(timestamp * 1000).toLocaleDateString('zh-CN')
}

// 加载保单
const loadPolicies = async () => {
  if (!isConnected.value) return
  
  try {
    const userPolicies = await getUserPolicies()
    policies.value = userPolicies
  } catch (err) {
    console.error('获取保单失败:', err)
  }
}

// 加载NFT数据
const loadNFTs = async () => {
  if (!isConnected.value) return
  
  try {
    const userNFTs = await getUserNFTs()
    nftData.value = userNFTs
  } catch (err) {
    console.error('获取NFT失败:', err)
  }
}

// 申请理赔
const claimPolicy = async (policyId: number) => {
  if (!isConnected.value || isProcessing.value) return
  
  isProcessing.value = true
  claimSuccess.value = null
  
  try {
    const result = await claimInsurance(policyId)
    if (result) {
      claimSuccess.value = { amount: '1.0' } // 模拟赔付金额
      // 刷新数据
      await Promise.all([
        loadPolicies(),
        loadNFTs()
      ])
      
      // 3秒后隐藏成功提示
      setTimeout(() => {
        claimSuccess.value = null
      }, 3000)
    }
  } catch (err) {
    console.error('理赔失败:', err)
  } finally {
    isProcessing.value = false
  }
}

// 页面加载时获取数据
onMounted(async () => {
  if (isConnected.value) {
    await Promise.all([
      loadPolicies(),
      loadNFTs()
    ])
  }
})

// 监听钱包连接状态变化
const unwatchConnected = watch(
  () => isConnected.value,
  async (connected) => {
    if (connected) {
      await Promise.all([
        loadPolicies(),
        loadNFTs()
      ])
    } else {
      policies.value = []
      nftData.value = []
    }
  }
)

// 组件卸载时清理监听器
onUnmounted(() => {
  unwatchConnected()
})
</script>

<style scoped>
.claim-insurance-page {
  @apply min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8;
}
</style>