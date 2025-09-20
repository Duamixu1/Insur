<template>
  <div class="metamask-guide bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 rounded-xl p-6 mb-6">
    <div class="flex items-start space-x-4">
      <!-- MetaMask图标 -->
      <div class="flex-shrink-0">
        <div class="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
          <Wallet class="w-6 h-6 text-white" />
        </div>
      </div>
      
      <div class="flex-1">
        <h3 class="text-lg font-semibold text-gray-900 mb-2">需要安装 MetaMask 钱包</h3>
        <p class="text-gray-700 mb-4">
          MetaMask 是一个安全的数字钱包，用于管理您的加密货币和与区块链应用交互。
        </p>
        
        <!-- 安装步骤 -->
        <div class="space-y-4">
          <div>
            <h4 class="font-medium text-gray-900 mb-2">安装步骤：</h4>
            <ol class="list-decimal list-inside space-y-2 text-sm text-gray-700">
              <li>点击下方按钮访问 MetaMask 官网</li>
              <li>选择适合您浏览器的版本进行下载</li>
              <li>按照提示完成安装和设置</li>
              <li>创建或导入您的钱包</li>
              <li>返回此页面并刷新浏览器</li>
            </ol>
          </div>
          
          <!-- 下载按钮 -->
          <div class="flex flex-wrap gap-3">
            <a
              href="https://metamask.io/download/"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-lg transition-colors"
            >
              <ExternalLink class="w-4 h-4 mr-2" />
              下载 MetaMask
            </a>
            
            <button
              @click="checkMetaMask"
              class="inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
            >
              <RefreshCw class="w-4 h-4 mr-2" :class="{ 'animate-spin': isChecking }" />
              重新检测
            </button>
          </div>
          
          <!-- 支持的浏览器 -->
          <div class="mt-4 p-3 bg-white rounded-lg border border-orange-200">
            <h5 class="font-medium text-gray-900 mb-2">支持的浏览器：</h5>
            <div class="flex flex-wrap gap-2 text-sm text-gray-600">
              <span class="px-2 py-1 bg-gray-100 rounded">Chrome</span>
              <span class="px-2 py-1 bg-gray-100 rounded">Firefox</span>
              <span class="px-2 py-1 bg-gray-100 rounded">Edge</span>
              <span class="px-2 py-1 bg-gray-100 rounded">Brave</span>
            </div>
          </div>
          
          <!-- 常见问题 -->
          <div class="mt-4">
            <details class="group">
              <summary class="cursor-pointer font-medium text-gray-900 hover:text-orange-600 transition-colors">
                常见问题解答
              </summary>
              <div class="mt-2 space-y-2 text-sm text-gray-700">
                <div>
                  <strong>Q: 为什么需要 MetaMask？</strong><br>
                  A: MetaMask 是连接区块链应用的桥梁，确保您的资产安全并提供最佳的用户体验。
                </div>
                <div>
                  <strong>Q: MetaMask 安全吗？</strong><br>
                  A: MetaMask 是业界领先的钱包，拥有数百万用户，代码开源且经过安全审计。
                </div>
                <div>
                  <strong>Q: 安装后还是检测不到？</strong><br>
                  A: 请刷新页面，或检查是否有其他钱包扩展冲突。
                </div>
              </div>
            </details>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Wallet, ExternalLink, RefreshCw } from 'lucide-vue-next'
import { useToast } from 'vue-toastification'

const emit = defineEmits<{
  metaMaskDetected: []
}>()

const isChecking = ref(false)
const toast = useToast()

const checkMetaMask = async () => {
  isChecking.value = true
  
  // 等待一下让用户看到检测动画
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  if (typeof window !== 'undefined' && window.ethereum && window.ethereum.isMetaMask) {
    toast.success('检测到 MetaMask！正在连接...')
    emit('metaMaskDetected')
  } else {
    toast.warning('仍未检测到 MetaMask，请确保已正确安装并刷新页面')
  }
  
  isChecking.value = false
}
</script>

<style scoped>
details[open] summary {
  @apply text-orange-600;
}
</style>