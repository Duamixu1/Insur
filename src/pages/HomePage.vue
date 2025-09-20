<script setup lang="ts">
import { computed } from 'vue'
import { useContracts } from '@/composables/useContracts'
import NetworkGuide from '@/components/NetworkGuide.vue'
import { Shield, TrendingUp, Award, ArrowRight } from 'lucide-vue-next'

const { isConnected } = useContracts()

// 功能特性
const features = [
  {
    icon: Shield,
    title: '参数化农业保险',
    description: '基于干旱指数的智能保险产品，自动理赔，无需人工审核'
  },
  {
    icon: TrendingUp,
    title: '实时干旱监测',
    description: '通过预言机获取实时天气数据，精确计算干旱指数'
  },
  {
    icon: Award,
    title: 'ESG NFT 奖励',
    description: '参与可持续农业实践，获得碳积分 NFT 奖励'
  }
]
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- 网络连接指南 -->
      <NetworkGuide v-if="!isConnected" />
      
      <!-- 主标题区域 -->
      <div class="text-center mb-16">
        <div class="text-6xl mb-6">🌱</div>
        <h1 class="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
          Mon<span class="text-green-600">Drought</span>
        </h1>
        <p class="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
          基于 Monad 区块链的参数化农业保险平台
        </p>
        <p class="text-lg text-gray-500 mb-12 max-w-2xl mx-auto">
          利用区块链技术和天气预言机，为农民提供透明、自动化的干旱保险服务
        </p>
        
        <!-- CTA 按钮 -->
        <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <router-link
            to="/buy"
            class="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
          >
            <Shield class="w-5 h-5" />
            <span>购买保险</span>
            <ArrowRight class="w-5 h-5" />
          </router-link>
          <router-link
            to="/drought"
            class="bg-white hover:bg-gray-50 text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg transition-colors duration-200 border-2 border-gray-200 hover:border-gray-300 flex items-center space-x-2"
          >
            <TrendingUp class="w-5 h-5" />
            <span>查看干旱指数</span>
          </router-link>
        </div>
      </div>
      
      <!-- 功能特性 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <div
          v-for="feature in features"
          :key="feature.title"
          class="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-200 border border-gray-100"
        >
          <div class="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6 mx-auto">
            <component :is="feature.icon" class="w-8 h-8 text-green-600" />
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-4 text-center">
            {{ feature.title }}
          </h3>
          <p class="text-gray-600 text-center leading-relaxed">
            {{ feature.description }}
          </p>
        </div>
      </div>
      
      <!-- 工作原理 -->
      <div class="bg-white rounded-2xl p-8 md:p-12 shadow-lg border border-gray-100">
        <h2 class="text-3xl font-bold text-gray-900 mb-8 text-center">
          工作原理
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div class="text-center">
            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-xl font-bold text-blue-600">1</span>
            </div>
            <h3 class="font-semibold text-gray-900 mb-2">购买保单</h3>
            <p class="text-sm text-gray-600">选择干旱阈值和保费，购买参数化保险</p>
          </div>
          <div class="text-center">
            <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-xl font-bold text-green-600">2</span>
            </div>
            <h3 class="font-semibold text-gray-900 mb-2">监测数据</h3>
            <p class="text-sm text-gray-600">预言机实时获取天气数据和干旱指数</p>
          </div>
          <div class="text-center">
            <div class="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-xl font-bold text-yellow-600">3</span>
            </div>
            <h3 class="font-semibold text-gray-900 mb-2">触发条件</h3>
            <p class="text-sm text-gray-600">当干旱指数达到阈值时自动触发理赔</p>
          </div>
          <div class="text-center">
            <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-xl font-bold text-purple-600">4</span>
            </div>
            <h3 class="font-semibold text-gray-900 mb-2">自动理赔</h3>
            <p class="text-sm text-gray-600">智能合约自动执行理赔，资金直接到账</p>
          </div>
        </div>
      </div>
      
      <!-- 统计数据 -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
        <div class="text-center">
          <div class="text-3xl font-bold text-green-600 mb-2">100%</div>
          <div class="text-sm text-gray-600">自动化理赔</div>
        </div>
        <div class="text-center">
          <div class="text-3xl font-bold text-blue-600 mb-2">24/7</div>
          <div class="text-sm text-gray-600">实时监测</div>
        </div>
        <div class="text-center">
          <div class="text-3xl font-bold text-purple-600 mb-2">0</div>
          <div class="text-sm text-gray-600">人工干预</div>
        </div>
        <div class="text-center">
          <div class="text-3xl font-bold text-orange-600 mb-2">∞</div>
          <div class="text-sm text-gray-600">透明度</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 自定义动画效果 */
.hover\:shadow-xl:hover {
  transform: translateY(-2px);
}
</style>
