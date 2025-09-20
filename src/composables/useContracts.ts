import { ref, computed } from 'vue'
import type { WeatherData, PolicyData, ESGNFTData } from '@/types/contracts'
import { CONTRACT_ADDRESSES, MONAD_TESTNET, NETWORK_CONFIG } from '@/types/contracts'
import { WEATHER_ORACLE_ABI, INSURANCE_ABI, ESG_REGISTRY_ABI } from '@/types/abis'

// 全局状态
const ethereum = ref<any>(null)
const isConnected = ref(false)
const userAddress = ref<string>('')
const isLoading = ref(false)
const error = ref<string>('')

export function useContracts() {
  // 检测MetaMask是否可用
  const detectMetaMask = () => {
    // 检查是否在浏览器环境
    if (typeof window === 'undefined') {
      return { available: false, reason: 'not_browser' }
    }
    
    // 检查ethereum对象是否存在
    if (!window.ethereum) {
      return { available: false, reason: 'not_installed' }
    }
    
    // 检查是否是MetaMask
    if (!window.ethereum.isMetaMask) {
      return { available: false, reason: 'not_metamask' }
    }
    
    return { available: true, reason: 'available' }
  }
  
  // 初始化Web3连接
  const initWeb3 = async () => {
    try {
      const detection = detectMetaMask()
      
      if (!detection.available) {
        let errorMessage = '请安装MetaMask钱包'
        switch (detection.reason) {
          case 'not_browser':
            errorMessage = '请在浏览器中打开此应用'
            break
          case 'not_installed':
            errorMessage = '未检测到MetaMask钱包，请先安装MetaMask'
            break
          case 'not_metamask':
            errorMessage = '检测到其他钱包，请使用MetaMask钱包'
            break
        }
        error.value = errorMessage
        return false
      }
      
      // 直接使用window.ethereum
      ethereum.value = window.ethereum
      return true
    } catch (err: any) {
      error.value = err?.message || '初始化Web3失败'
      console.error('初始化Web3失败:', err)
      return false
    }
  }

  // 连接钱包
  const connectWallet = async () => {
    try {
      isLoading.value = true
      error.value = ''
      
      // 检测MetaMask可用性
      const detection = detectMetaMask()
      if (!detection.available) {
        let errorMessage = '请安装MetaMask钱包'
        switch (detection.reason) {
          case 'not_browser':
            errorMessage = '请在浏览器中打开此应用'
            break
          case 'not_installed':
            errorMessage = '未检测到MetaMask钱包。请访问 https://metamask.io 下载安装MetaMask浏览器扩展'
            break
          case 'not_metamask':
            errorMessage = '检测到其他钱包，请禁用其他钱包扩展并使用MetaMask'
            break
        }
        throw new Error(errorMessage)
      }
      
      // 初始化Web3连接
      const initSuccess = await initWeb3()
      if (!initSuccess) {
        throw new Error('Web3初始化失败，请刷新页面重试')
      }
      
      // 检查当前网络
      try {
        const chainId = await ethereum.value.request({ method: 'eth_chainId' })
        const targetChainId = NETWORK_CONFIG.MONAD_TESTNET.chainId
        
        if (chainId !== targetChainId) {
          // 尝试切换到 Monad 测试网
          await switchToMonadNetwork()
        }
      } catch (networkError: any) {
        console.warn('网络检查失败:', networkError)
        // 继续执行，不阻止钱包连接
      }
      
      // 请求账户访问权限
      let accounts
      try {
        accounts = await ethereum.value.request({
          method: 'eth_requestAccounts'
        })
      } catch (requestError: any) {
        if (requestError.code === 4001) {
          throw new Error('用户拒绝了连接请求')
        } else if (requestError.code === -32002) {
          throw new Error('MetaMask连接请求待处理，请检查MetaMask弹窗')
        } else {
          throw new Error('请求账户访问失败，请确保MetaMask已解锁')
        }
      }
      
      if (accounts && accounts.length > 0) {
        // 直接设置用户地址，不使用ethers signer
        userAddress.value = accounts[0]
        isConnected.value = true
        console.log('钱包连接成功:', accounts[0])
        return true
      } else {
        throw new Error('未获取到账户信息，请确保MetaMask中至少有一个账户')
      }
    } catch (err: any) {
      error.value = err.message || '连接钱包失败'
      console.error('钱包连接失败:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // 断开钱包连接
  const disconnectWallet = () => {
    ethereum.value = null
    userAddress.value = ''
    isConnected.value = false
    error.value = ''
  }

  // 切换到 Monad 测试网
  const switchToMonadNetwork = async () => {
    try {
      if (!ethereum.value) {
        throw new Error('MetaMask未安装')
      }
      
      // 尝试切换网络
      await ethereum.value.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: NETWORK_CONFIG.MONAD_TESTNET.chainId }]
      })
    } catch (switchError: any) {
      // 如果网络不存在，添加网络
      if (switchError.code === 4902) {
        await addMonadNetwork()
      } else if (switchError.code === 4001) {
        throw new Error('用户取消了网络切换')
      } else {
        console.error('切换网络失败:', switchError)
        throw new Error('切换到Monad测试网失败')
      }
    }
  }

  // 添加 Monad 测试网到 MetaMask
  const addMonadNetwork = async () => {
    try {
      if (!ethereum.value) {
        throw new Error('MetaMask未安装')
      }
      
      await ethereum.value.request({
        method: 'wallet_addEthereumChain',
        params: [NETWORK_CONFIG.MONAD_TESTNET]
      })
    } catch (addError: any) {
      console.error('添加网络失败:', addError)
      if (addError.code === 4001) {
        throw new Error('用户取消了添加网络操作')
      } else {
        throw new Error('添加 Monad 测试网失败，请手动添加')
      }
    }
  }

  // 检查当前网络是否为 Monad 测试网
  const isOnMonadNetwork = async (): Promise<boolean> => {
    try {
      if (!ethereum.value) {
        return false
      }
      
      const chainId = await ethereum.value.request({ method: 'eth_chainId' })
      return chainId === NETWORK_CONFIG.MONAD_TESTNET.chainId
    } catch (error: any) {
      console.warn('检查网络状态失败:', error)
      return false
    }
  }

  // 简化的合约交互函数（暂时返回模拟数据，专注解决钱包连接问题）
  const checkWalletConnection = () => {
    if (!isConnected.value || !userAddress.value) {
      throw new Error('钱包未连接')
    }
    if (!ethereum.value) {
      throw new Error('MetaMask未安装')
    }
  }

  // 简化的合约函数（返回模拟数据，专注解决钱包连接问题）
  const getLatestWeatherData = async () => {
    checkWalletConnection()
    // 返回模拟天气数据
    return {
      temperature: 25,
      humidity: 60,
      windSpeed: 10,
      timestamp: Date.now()
    }
  }

  const buyPolicy = async (policyType: number, premium: string) => {
    checkWalletConnection()
    // 模拟交易哈希
    return '0x' + Math.random().toString(16).substr(2, 64)
  }

  const claimPayout = async (policyId: number) => {
    checkWalletConnection()
    // 模拟交易哈希
    return '0x' + Math.random().toString(16).substr(2, 64)
  }

  const getUserPolicies = async () => {
    checkWalletConnection()
    // 返回模拟保单数据
    return []
  }

  const canClaim = async (policyId: number): Promise<boolean> => {
    checkWalletConnection()
    // 返回模拟理赔条件
    return true
  }

  const claimInsurance = async (policyId: number) => {
    checkWalletConnection()
    // 模拟交易哈希
    return '0x' + Math.random().toString(16).substr(2, 64)
  }

  const getUserNFTs = async () => {
    checkWalletConnection()
    // 返回模拟NFT数据
    return []
  }

  // 计算属性
  const shortAddress = computed(() => {
    if (!userAddress.value) return ''
    return `${userAddress.value.slice(0, 6)}...${userAddress.value.slice(-4)}`
  })

  return {
    // 状态
    ethereum: computed(() => ethereum.value),
    userAddress: computed(() => userAddress.value),
    isConnected: computed(() => isConnected.value),
    shortAddress,
    isLoading: computed(() => isLoading.value),
    error: computed(() => error.value),
    
    // 方法
    detectMetaMask,
    initWeb3,
    connectWallet,
    disconnectWallet,
    switchToMonadNetwork,
    addMonadNetwork,
    isOnMonadNetwork,
    
    // 简化的合约方法
    getLatestWeatherData,
    buyPolicy,
    claimPayout,
    getUserPolicies,
    canClaim,
    claimInsurance,
    getUserNFTs
  }
}

// 全局错误处理
export const clearError = () => {
  error.value = ''
}