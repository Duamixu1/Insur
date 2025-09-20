import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import BuyInsurance from '@/pages/BuyInsurance.vue'
import DroughtIndex from '@/pages/DroughtIndex.vue'
import ClaimInsurance from '@/pages/ClaimInsurance.vue'

// 定义路由配置
const routes = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
  },
  {
    path: '/buy',
    name: 'buy-insurance',
    component: BuyInsurance,
  },
  {
    path: '/drought',
    name: 'drought-index',
    component: DroughtIndex,
  },
  {
    path: '/claim',
    name: 'claim-insurance',
    component: ClaimInsurance,
  },
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
