<template>
  <nav class="bg-white shadow-lg border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16">
        <!-- Logo和品牌 -->
        <div class="flex items-center">
          <router-link to="/" class="flex items-center space-x-2">
            <div class="text-2xl">🌱</div>
            <span class="text-xl font-bold text-gray-900">MonDrought</span>
          </router-link>
        </div>

        <!-- 桌面端导航菜单 -->
        <div class="hidden md:flex items-center space-x-8">
          <router-link
            v-for="item in navigationItems"
            :key="item.name"
            :to="item.path"
            class="nav-link"
            :class="{
              'text-blue-600 border-b-2 border-blue-600': $route.path === item.path,
              'text-gray-700 hover:text-blue-600': $route.path !== item.path
            }"
          >
            <component :is="item.icon" class="w-4 h-4 mr-2" />
            {{ item.label }}
          </router-link>
          
          <!-- 网络状态和钱包连接 -->
          <div class="flex items-center space-x-4">
            <!-- 网络状态指示器 -->
            <div v-if="isConnected" class="flex items-center space-x-2">
              <div class="flex items-center space-x-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Monad 测试网</span>
              </div>
            </div>
            
            <!-- 钱包连接按钮 -->
            <button
              v-if="!isConnected"
              @click="handleConnectWallet"
              :disabled="isLoading"
              class="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center space-x-2"
            >
              <Wallet class="w-4 h-4" />
              <span>{{ isLoading ? '连接中...' : '连接钱包' }}</span>
            </button>
            
            <!-- 已连接状态 -->
            <div v-else class="flex items-center space-x-2">
              <div class="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg text-sm">
                <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                <span class="text-gray-700">{{ shortAddress }}</span>
              </div>
              <button
                @click="disconnectWallet"
                class="text-gray-500 hover:text-red-600 p-1 rounded transition-colors duration-200"
                title="断开连接"
              >
                <LogOut class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- 移动端菜单按钮 -->
        <div class="md:hidden flex items-center">
          <button
            @click="toggleMobileMenu"
            class="text-gray-700 hover:text-blue-600 focus:outline-none focus:text-blue-600"
          >
            <Menu v-if="!isMobileMenuOpen" class="w-6 h-6" />
            <X v-else class="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>

    <!-- 移动端导航菜单 -->
    <div v-if="isMobileMenuOpen" class="md:hidden bg-white border-t">
      <div class="px-2 pt-2 pb-3 space-y-1">
        <router-link
          v-for="item in navigationItems"
          :key="item.name"
          :to="item.path"
          @click="closeMobileMenu"
          class="mobile-nav-link"
          :class="{
            'bg-blue-50 text-blue-600 border-l-4 border-blue-600': $route.path === item.path,
            'text-gray-700 hover:bg-gray-50 hover:text-blue-600': $route.path !== item.path
          }"
        >
          <component :is="item.icon" class="w-5 h-5 mr-3" />
          {{ item.label }}
        </router-link>
        
        <!-- 移动端钱包连接 -->
        <div class="border-t pt-3 mt-3">
          <!-- 网络状态 -->
          <div v-if="isConnected" class="px-3 py-2 mb-2">
            <div class="flex items-center space-x-2 text-sm text-gray-600">
              <div class="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Monad 测试网</span>
            </div>
          </div>
          
          <!-- 钱包连接按钮 -->
          <button
            v-if="!isConnected"
            @click="handleConnectWallet"
            :disabled="isLoading"
            class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <Wallet class="w-4 h-4" />
            <span>{{ isLoading ? '连接中...' : '连接钱包' }}</span>
          </button>
          
          <!-- 已连接状态 -->
          <div v-else class="space-y-2">
            <div class="flex items-center justify-between px-3 py-2 bg-gray-100 rounded-lg">
              <div class="flex items-center space-x-2">
                <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                <span class="text-sm text-gray-700">{{ shortAddress }}</span>
              </div>
              <button
                @click="disconnectWallet"
                class="text-gray-500 hover:text-red-600 p-1 rounded transition-colors duration-200"
                title="断开连接"
              >
                <LogOut class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Menu, X, Home, ShoppingCart, Activity, DollarSign, Wallet, LogOut } from 'lucide-vue-next'
import { useContracts } from '@/composables/useContracts'
import { useToast } from 'vue-toastification'

// 移动端菜单状态
const isMobileMenuOpen = ref(false)

// 加载状态
const isLoading = ref(false)

// Toast实例
const toast = useToast()

// 钱包连接状态
const { isConnected, connectWallet, disconnectWallet, userAddress, isOnMonadNetwork, switchToMonadNetwork, shortAddress } = useContracts()

// 导航菜单项
const navigationItems = [
  {
    name: 'home',
    path: '/',
    label: '首页',
    icon: Home
  },
  {
    name: 'buy',
    path: '/buy',
    label: '购买保险',
    icon: ShoppingCart
  },
  {
    name: 'drought',
    path: '/drought',
    label: '干旱指数',
    icon: Activity
  },
  {
    name: 'claim',
    path: '/claim',
    label: '申请理赔',
    icon: DollarSign
  }
]

// 切换移动端菜单
const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

// 关闭移动端菜单
const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

// 处理钱包连接
const handleConnectWallet = async () => {
  try {
    isLoading.value = true
    await connectWallet()
    
    // 检查网络状态
    try {
      const isOnCorrectNetwork = await isOnMonadNetwork()
      if (!isOnCorrectNetwork) {
        toast.info('检测到您未连接到Monad测试网，正在为您切换...')
        await switchToMonadNetwork()
      }
    } catch (networkError: any) {
      console.warn('网络检查失败:', networkError)
      toast.warning('无法检查网络状态，请手动切换到Monad测试网')
    }
  } catch (error: any) {
    console.error('钱包连接失败:', error)
    
    // 处理不同类型的错误
    if (error?.code === 4001) {
      toast.warning('用户取消了连接请求')
    } else if (error?.message?.includes('MetaMask')) {
      toast.error('MetaMask钱包检测失败，请检查是否已安装并启用')
    } else if (error?.message?.includes('请安装')) {
      toast.error('请先安装MetaMask钱包')
    } else {
      toast.error(`钱包连接失败: ${error?.message || '未知错误'}`)
    }
  } finally {
    isLoading.value = false
  }
}

// 检查网络状态
onMounted(async () => {
  if (isConnected.value) {
    try {
      const isOnCorrectNetwork = await isOnMonadNetwork()
      if (!isOnCorrectNetwork) {
        toast.warning('请切换到Monad测试网以获得完整功能')
      }
    } catch (error: any) {
      console.warn('初始网络检查失败:', error)
    }
  }
})
</script>

<style scoped>
.nav-link {
  @apply flex items-center px-3 py-2 text-sm font-medium transition-colors duration-200 border-b-2 border-transparent;
}

.mobile-nav-link {
  @apply flex items-center px-3 py-2 text-base font-medium transition-colors duration-200 rounded-md;
}

/* 路由激活状态的动画效果 */
.router-link-active {
  @apply transition-all duration-200;
}
</style>