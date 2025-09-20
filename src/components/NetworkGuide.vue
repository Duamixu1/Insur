<template>
  <div class="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
    <div class="flex items-start space-x-3">
      <Info class="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" />
      <div class="flex-1">
        <h3 class="text-lg font-semibold text-blue-900 mb-2">
          连接到 Monad 测试网
        </h3>
        <p class="text-blue-800 mb-4">
          为了使用 MonDrought 应用，您需要将 Monad 测试网添加到您的 MetaMask 钱包中。
        </p>
        
        <div class="space-y-4">
          <!-- 自动添加按钮 -->
          <div>
            <button
              @click="addMonadNetwork"
              :disabled="isLoading"
              class="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2"
            >
              <Plus class="w-4 h-4" />
              <span>{{ isLoading ? '添加中...' : '自动添加 Monad 测试网' }}</span>
            </button>
            <p class="text-sm text-blue-700 mt-2">
              点击上方按钮自动将 Monad 测试网添加到 MetaMask
            </p>
          </div>
          
          <!-- 手动添加说明 -->
          <div class="border-t border-blue-200 pt-4">
            <h4 class="font-medium text-blue-900 mb-3">或者手动添加网络：</h4>
            <div class="bg-white rounded-lg p-4 border border-blue-200">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span class="font-medium text-gray-700">网络名称：</span>
                  <span class="text-gray-900">Monad Testnet</span>
                </div>
                <div>
                  <span class="font-medium text-gray-700">链 ID：</span>
                  <span class="text-gray-900">10143</span>
                </div>
                <div class="md:col-span-2">
                  <span class="font-medium text-gray-700">RPC URL：</span>
                  <span class="text-gray-900 break-all">https://testnet-rpc.monad.xyz/</span>
                </div>
                <div>
                  <span class="font-medium text-gray-700">货币符号：</span>
                  <span class="text-gray-900">MON</span>
                </div>
                <div class="md:col-span-2">
                  <span class="font-medium text-gray-700">区块浏览器：</span>
                  <span class="text-gray-900 break-all">https://testnet.monadexplorer.com/</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 步骤说明 -->
          <div class="border-t border-blue-200 pt-4">
            <h4 class="font-medium text-blue-900 mb-3">手动添加步骤：</h4>
            <ol class="list-decimal list-inside space-y-2 text-sm text-blue-800">
              <li>打开 MetaMask 钱包</li>
              <li>点击网络下拉菜单</li>
              <li>选择「添加网络」</li>
              <li>填入上方的网络信息</li>
              <li>点击「保存」完成添加</li>
            </ol>
          </div>
          
          <!-- 获取测试代币 -->
          <div class="border-t border-blue-200 pt-4">
            <h4 class="font-medium text-blue-900 mb-3">获取测试代币：</h4>
            <p class="text-sm text-blue-800 mb-2">
              添加网络后，您需要获取一些 MON 测试代币来支付交易费用。
            </p>
            <a
              href="https://testnet.monadexplorer.com/"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              <ExternalLink class="w-4 h-4" />
              <span>访问 Monad 测试网水龙头</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Info, Plus, ExternalLink } from 'lucide-vue-next'
import { NETWORK_CONFIG } from '@/types/contracts'
import { useToast } from 'vue-toastification'

const isLoading = ref(false)
const toast = useToast()

// 自动添加Monad测试网到MetaMask
const addMonadNetwork = async () => {
  if (!window.ethereum) {
    toast.error('请先安装MetaMask钱包')
    return
  }

  isLoading.value = true
  
  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [NETWORK_CONFIG.MONAD_TESTNET]
    })
    toast.success('Monad测试网已成功添加到MetaMask！')
  } catch (error: any) {
    console.error('添加网络失败:', error)
    if (error.code === 4001) {
      toast.error('用户取消了添加网络操作')
    } else {
      toast.error('添加网络失败，请手动添加')
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* 自定义样式 */
.break-all {
  word-break: break-all;
}
</style>