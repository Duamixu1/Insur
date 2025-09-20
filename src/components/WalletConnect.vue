<template>
  <div class="wallet-connect">
    <!-- MetaMask安装引导 -->
    <MetaMaskGuide 
      v-if="showMetaMaskGuide" 
      @metaMaskDetected="handleMetaMaskDetected"
      class="mb-6"
    />
    
    <!-- 未连接状态 -->
    <div v-if="!isConnected && !showMetaMaskGuide" class="flex items-center gap-4">
      <button
        @click="handleConnect"
        :disabled="isLoading"
        class="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
      >
        <Wallet class="w-4 h-4" />
        <span v-if="isLoading">连接中...</span>
        <span v-else>连接钱包</span>
      </button>
    </div>

    <!-- 已连接状态 -->
    <div v-else class="flex items-center gap-4">
      <div class="flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-lg">
        <CheckCircle class="w-4 h-4" />
        <span class="font-medium">{{ shortAddress }}</span>
      </div>
      
      <button
        @click="handleDisconnect"
        class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
      >
        <LogOut class="w-4 h-4" />
        <span>断开</span>
      </button>
    </div>

    <!-- 错误提示 -->
    <div v-if="error && !showMetaMaskGuide" class="mt-4 p-4 bg-red-100 border border-red-300 text-red-700 rounded-lg">
      <div class="flex items-start gap-2">
        <AlertCircle class="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div class="flex-1">
          <p class="font-medium mb-1">连接失败</p>
          <p class="text-sm">{{ error }}</p>
          
          <!-- 针对特定错误的解决方案 -->
          <div v-if="errorSolution" class="mt-2 text-sm">
            <p class="font-medium">解决方案：</p>
            <p>{{ errorSolution }}</p>
          </div>
        </div>
        <button @click="clearError" class="text-red-500 hover:text-red-700 flex-shrink-0">
          <X class="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Wallet, CheckCircle, LogOut, AlertCircle, X } from 'lucide-vue-next'
import { useContracts, clearError } from '@/composables/useContracts'
import MetaMaskGuide from './MetaMaskGuide.vue'

const {
  isConnected,
  shortAddress,
  isLoading,
  error,
  connectWallet,
  disconnectWallet,
  initWeb3
} = useContracts()

const showMetaMaskGuide = ref(false)

// 根据错误类型提供解决方案
const errorSolution = computed(() => {
  if (!error.value) return ''
  
  const errorMsg = error.value.toLowerCase()
  
  if (errorMsg.includes('未检测到metamask') || errorMsg.includes('请安装')) {
    return ''
  } else if (errorMsg.includes('拒绝') || errorMsg.includes('取消')) {
    return '请在MetaMask弹窗中点击"连接"按钮'
  } else if (errorMsg.includes('解锁')) {
    return '请先解锁您的MetaMask钱包'
  } else if (errorMsg.includes('网络')) {
    return '请确保已连接到正确的网络'
  } else if (errorMsg.includes('待处理')) {
    return '请检查MetaMask是否有待处理的连接请求'
  }
  
  return '请尝试刷新页面或重启浏览器'
})

// 监听错误变化，决定是否显示MetaMask引导
watch(error, (newError) => {
  if (newError && (newError.includes('未检测到MetaMask') || newError.includes('请安装'))) {
    showMetaMaskGuide.value = true
  }
}, { immediate: true })

const handleConnect = async () => {
  try {
    showMetaMaskGuide.value = false
    await connectWallet()
  } catch (err: any) {
    console.error('钱包连接失败:', err)
    // 错误已经在useContracts中处理，这里只需要记录日志
  }
}

const handleMetaMaskDetected = async () => {
  try {
    showMetaMaskGuide.value = false
    await handleConnect()
  } catch (err: any) {
    console.error('MetaMask检测后连接失败:', err)
  }
}

const handleDisconnect = () => {
  disconnectWallet()
}

// 页面加载时初始化Web3
onMounted(async () => {
  try {
    await initWeb3()
    
    // 检查是否已经连接
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' })
        if (accounts && accounts.length > 0) {
          try {
            await connectWallet()
          } catch (connectErr: any) {
            console.warn('自动连接钱包失败:', connectErr)
            // 不显示错误，因为这只是自动连接尝试
          }
        }
      } catch (err: any) {
        console.warn('检查钱包连接状态失败:', err)
        // 不显示错误，因为这只是检查现有连接
      }
    }
  } catch (err: any) {
    console.error('初始化失败:', err)
  }
})
</script>

<style scoped>
.wallet-connect {
  @apply flex flex-col;
}
</style>