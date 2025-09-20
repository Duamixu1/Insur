<template>
  <div class="buy-insurance-page">
    <div class="max-w-2xl mx-auto p-6">
      <!-- 页面标题 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">🌱 购买农业干旱保险</h1>
        <p class="text-gray-600">设置干旱指数阈值，当指数低于阈值时自动获得赔付</p>
      </div>

      <!-- 钱包连接 -->
      <div class="mb-8">
        <WalletConnect />
      </div>

      <!-- 保险购买表单 -->
      <div v-if="isConnected" class="bg-white rounded-xl shadow-lg p-6 border">
        <h2 class="text-xl font-semibold mb-6 flex items-center gap-2">
          <Shield class="w-5 h-5 text-green-600" />
          保险配置
        </h2>

        <form @submit.prevent="handleBuyPolicy" class="space-y-6">
          <!-- 干旱阈值选择 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              干旱指数阈值
            </label>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div 
                v-for="option in thresholdOptions" 
                :key="option.value"
                @click="selectedThreshold = option.value"
                :class="[
                  'border-2 rounded-lg p-4 cursor-pointer transition-all',
                  selectedThreshold === option.value 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-200 hover:border-gray-300'
                ]"
              >
                <div class="text-center">
                  <div class="text-2xl mb-2">{{ option.emoji }}</div>
                  <div class="font-medium text-gray-900">{{ option.label }}</div>
                  <div class="text-sm text-gray-600 mt-1">{{ option.description }}</div>
                  <div class="text-lg font-bold text-green-600 mt-2">{{ option.value }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 保费输入 -->
          <div>
            <label for="premium" class="block text-sm font-medium text-gray-700 mb-2">
              保费金额 (ETH)
            </label>
            <div class="relative">
              <input
                id="premium"
                v-model="premiumAmount"
                type="number"
                step="0.001"
                min="0.001"
                max="10"
                required
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="输入保费金额"
              />
              <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span class="text-gray-500 text-sm">ETH</span>
              </div>
            </div>
            <p class="text-xs text-gray-500 mt-1">
              建议保费: 0.01 - 1 ETH，保费越高赔付越多
            </p>
          </div>

          <!-- 预期赔付 -->
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 class="font-medium text-blue-900 mb-2 flex items-center gap-2">
              <Calculator class="w-4 h-4" />
              预期赔付
            </h3>
            <div class="text-sm text-blue-700">
              <p>当干旱指数 ≤ {{ selectedThreshold }} 时：</p>
              <p class="font-bold text-lg text-blue-900 mt-1">
                赔付金额: {{ expectedPayout }} ETH
              </p>
            </div>
          </div>

          <!-- 购买按钮 -->
          <button
            type="submit"
            :disabled="isLoading || !selectedThreshold || !premiumAmount"
            class="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <ShoppingCart class="w-5 h-5" />
            <span v-if="isLoading">购买中...</span>
            <span v-else>购买保单</span>
          </button>
        </form>
      </div>

      <!-- 未连接钱包提示 -->
      <div v-else class="text-center py-12">
        <Wallet class="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 mb-2">请先连接钱包</h3>
        <p class="text-gray-600">连接钱包后即可购买农业干旱保险</p>
      </div>

      <!-- 成功提示 -->
      <div v-if="successMessage" class="mt-6 p-4 bg-green-100 border border-green-300 text-green-700 rounded-lg flex items-center gap-2">
        <CheckCircle class="w-5 h-5" />
        <span>{{ successMessage }}</span>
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
import { ref, computed } from 'vue'
import { Shield, Calculator, ShoppingCart, Wallet, CheckCircle, AlertCircle } from 'lucide-vue-next'
import { useContracts } from '@/composables/useContracts'
import { DROUGHT_LEVELS } from '@/types/contracts'
import WalletConnect from '@/components/WalletConnect.vue'

const {
  isConnected,
  isLoading,
  error,
  buyPolicy
} = useContracts()

// 表单数据
const selectedThreshold = ref<number>(DROUGHT_LEVELS.MODERATE)
const premiumAmount = ref<string>('0.1')
const successMessage = ref<string>('')

// 阈值选项
const thresholdOptions = [
  {
    value: DROUGHT_LEVELS.NORMAL,
    label: '轻度保护',
    description: '正常天气触发',
    emoji: '🌤️'
  },
  {
    value: DROUGHT_LEVELS.MODERATE,
    label: '中度保护',
    description: '中度干旱触发',
    emoji: '🌵'
  },
  {
    value: DROUGHT_LEVELS.SEVERE,
    label: '重度保护',
    description: '严重干旱触发',
    emoji: '🏜️'
  }
]

// 计算预期赔付（简化：保费的2倍）
const expectedPayout = computed(() => {
  const premium = parseFloat(premiumAmount.value || '0')
  return (premium * 2).toFixed(3)
})

// 购买保单
const handleBuyPolicy = async () => {
  try {
    successMessage.value = ''
    
    if (!selectedThreshold.value || !premiumAmount.value) {
      return
    }

    const tx = await buyPolicy(selectedThreshold.value, premiumAmount.value)
    
    successMessage.value = `保单购买成功！交易哈希: ${tx.slice(0, 10)}...`
    
    // 重置表单
    selectedThreshold.value = DROUGHT_LEVELS.MODERATE
    premiumAmount.value = '0.1'
    
  } catch (err: any) {
    console.error('购买保单失败:', err)
    // 错误已经在useContracts中处理并设置到error.value
    // 这里只需要记录日志，UI会自动显示错误信息
  }
}
</script>

<style scoped>
.buy-insurance-page {
  @apply min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8;
}
</style>