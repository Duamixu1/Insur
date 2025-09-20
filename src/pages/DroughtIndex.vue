<template>
  <div class="drought-index-page">
    <div class="max-w-4xl mx-auto p-6">
      <!-- 页面标题 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">🌡️ 干旱指数监控</h1>
        <p class="text-gray-600">实时监控农业干旱指数，基于链上预言机数据</p>
      </div>

      <!-- 钱包连接 -->
      <div class="mb-8">
        <WalletConnect />
      </div>

      <!-- 当前指数卡片 -->
      <div v-if="isConnected" class="space-y-6">
        <!-- 实时数据 -->
        <div class="bg-white rounded-xl shadow-lg p-6 border">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-semibold flex items-center gap-2">
              <Activity class="w-5 h-5 text-blue-600" />
              实时干旱指数
            </h2>
            <button
              @click="refreshData"
              :disabled="isLoading"
              class="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <RefreshCw :class="['w-4 h-4', isLoading && 'animate-spin']" />
              刷新
            </button>
          </div>

          <div v-if="weatherData" class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- 指数值 -->
            <div class="text-center">
              <div class="text-4xl font-bold mb-2" :class="getIndexColor(weatherData.droughtIndex)">
                {{ weatherData.droughtIndex }}
              </div>
              <div class="text-sm text-gray-600">干旱指数</div>
            </div>

            <!-- 等级 -->
            <div class="text-center">
              <div class="text-2xl mb-2">{{ getLevelEmoji(weatherData.level) }}</div>
              <div class="font-medium" :class="getLevelColor(weatherData.level)">
                {{ getLevelText(weatherData.level) }}
              </div>
              <div class="text-sm text-gray-600 mt-1">干旱等级</div>
            </div>

            <!-- 更新时间 -->
            <div class="text-center">
              <div class="text-lg font-medium text-gray-900 mb-1">
                {{ formatDate(weatherData.timestamp) }}
              </div>
              <div class="text-sm text-gray-600">最后更新</div>
            </div>
          </div>

          <div v-else-if="isLoading" class="text-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p class="text-gray-600">加载中...</p>
          </div>

          <div v-else class="text-center py-8">
            <CloudOff class="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p class="text-gray-600">暂无数据</p>
          </div>
        </div>

        <!-- 指数说明 -->
        <div class="bg-white rounded-xl shadow-lg p-6 border">
          <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
            <Info class="w-5 h-5 text-green-600" />
            干旱指数说明
          </h3>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="bg-green-50 border border-green-200 rounded-lg p-4">
              <div class="flex items-center gap-2 mb-2">
                <div class="text-2xl">🌤️</div>
                <div class="font-medium text-green-800">正常 (≥ 0)</div>
              </div>
              <p class="text-sm text-green-700">天气正常，无干旱风险</p>
            </div>
            
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div class="flex items-center gap-2 mb-2">
                <div class="text-2xl">🌵</div>
                <div class="font-medium text-yellow-800">中度干旱 (-1000 ~ -1)</div>
              </div>
              <p class="text-sm text-yellow-700">中度干旱，需要关注</p>
            </div>
            
            <div class="bg-red-50 border border-red-200 rounded-lg p-4">
              <div class="flex items-center gap-2 mb-2">
                <div class="text-2xl">🏜️</div>
                <div class="font-medium text-red-800">严重干旱 (≤ -2000)</div>
              </div>
              <p class="text-sm text-red-700">严重干旱，触发保险理赔</p>
            </div>
          </div>
        </div>

        <!-- 历史趋势（模拟数据） -->
        <div class="bg-white rounded-xl shadow-lg p-6 border">
          <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingDown class="w-5 h-5 text-purple-600" />
            历史趋势
          </h3>
          
          <div class="space-y-3">
            <div v-for="(record, index) in mockHistoryData" :key="index" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div class="flex items-center gap-3">
                <div class="text-lg">{{ getLevelEmoji(record.level) }}</div>
                <div>
                  <div class="font-medium">{{ record.date }}</div>
                  <div class="text-sm text-gray-600">{{ getLevelText(record.level) }}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="font-bold" :class="getIndexColor(record.index)">{{ record.index }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 未连接钱包提示 -->
      <div v-else class="text-center py-12">
        <Wallet class="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 mb-2">请先连接钱包</h3>
        <p class="text-gray-600">连接钱包后即可查看实时干旱指数</p>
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
import { Activity, RefreshCw, CloudOff, Info, TrendingDown, Wallet, AlertCircle } from 'lucide-vue-next'
import { useContracts } from '@/composables/useContracts'
import type { WeatherData } from '@/types/contracts'
import WalletConnect from '@/components/WalletConnect.vue'

const {
  isConnected,
  isLoading,
  error,
  getLatestWeatherData
} = useContracts()

const weatherData = ref<WeatherData | null>(null)

// 模拟历史数据
const mockHistoryData = [
  { date: '2024-01-15', index: -2500, level: 'SEVERE' as const },
  { date: '2024-01-14', index: -1200, level: 'MODERATE' as const },
  { date: '2024-01-13', index: -800, level: 'MODERATE' as const },
  { date: '2024-01-12', index: 200, level: 'NORMAL' as const },
  { date: '2024-01-11', index: -500, level: 'MODERATE' as const }
]

// 获取指数颜色
const getIndexColor = (index: number) => {
  if (index <= -2000) return 'text-red-600'
  if (index <= -1000) return 'text-yellow-600'
  return 'text-green-600'
}

// 获取等级颜色
const getLevelColor = (level: string) => {
  switch (level) {
    case 'SEVERE': return 'text-red-600'
    case 'MODERATE': return 'text-yellow-600'
    case 'NORMAL': return 'text-green-600'
    default: return 'text-gray-600'
  }
}

// 获取等级表情
const getLevelEmoji = (level: string) => {
  switch (level) {
    case 'SEVERE': return '🏜️'
    case 'MODERATE': return '🌵'
    case 'NORMAL': return '🌤️'
    default: return '❓'
  }
}

// 获取等级文本
const getLevelText = (level: string) => {
  switch (level) {
    case 'SEVERE': return '严重干旱'
    case 'MODERATE': return '中度干旱'
    case 'NORMAL': return '正常'
    default: return '未知'
  }
}

// 格式化日期
const formatDate = (timestamp: number) => {
  return new Date(timestamp * 1000).toLocaleString('zh-CN')
}

// 刷新数据
const refreshData = async () => {
  if (!isConnected.value) return
  
  try {
    const data = await getLatestWeatherData()
    if (data) {
      // 转换数据格式以匹配WeatherData接口
      weatherData.value = {
        date: new Date().toISOString().split('T')[0],
        droughtIndex: data.temperature - 30, // 简单转换为干旱指数
        timestamp: data.timestamp,
        level: data.temperature > 30 ? 'NORMAL' : data.temperature > 25 ? 'MODERATE' : 'SEVERE'
      }
    }
  } catch (err) {
    console.error('获取天气数据失败:', err)
  }
}

// 页面加载时获取数据
onMounted(async () => {
  if (isConnected.value) {
    await refreshData()
  }
})

// 监听钱包连接状态变化
const unwatchConnected = watch(
  () => isConnected.value,
  (connected) => {
    if (connected) {
      refreshData()
    }
  }
)

// 组件卸载时清理监听器
onUnmounted(() => {
  unwatchConnected()
})
</script>

<style scoped>
.drought-index-page {
  @apply min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8;
}
</style>