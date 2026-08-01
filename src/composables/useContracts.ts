import { ref, computed } from 'vue'
import { ethers } from 'ethers'
import type { WeatherData, PolicyData, ESGNFTData } from '@/types/contracts'
import { CONTRACT_ADDRESSES, MONAD_TESTNET, NETWORK_CONFIG, getContractAddresses } from '@/types/contracts'
import { WEATHER_ORACLE_ABI, INSURANCE_ABI, ESG_REGISTRY_ABI } from '@/types/abis'

// 全局状态
const ethereum = ref<any>(null)
const provider = ref<ethers.BrowserProvider | null>(null)
const signer = ref<ethers.JsonRpcSigner | null>(null)
const isConnected = ref(false)
const userAddress = ref<string>('')
const isLoading = ref(false)
const error = ref<string>('')
const chainId = ref<number>(0)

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
        // 初始化ethers provider和signer
        provider.value = new ethers.BrowserProvider(ethereum.value)
        signer.value = await provider.value.getSigner()
        
        // 获取当前网络ID
        const network = await provider.value.getNetwork()
        chainId.value = Number(network.chainId)
        
        userAddress.value = accounts[0]
        isConnected.value = true
        console.log('钱包连接成功:', accounts[0])
        console.log('当前网络ID:', chainId.value)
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
    provider.value = null
    signer.value = null
    userAddress.value = ''
    isConnected.value = false
    chainId.value = 0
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

  // 检查钱包连接和合约准备状态
  const checkWalletConnection = () => {
    if (!isConnected.value || !userAddress.value) {
      throw new Error('钱包未连接')
    }
    if (!ethereum.value) {
      throw new Error('MetaMask未安装')
    }
    if (!provider.value || !signer.value) {
      throw new Error('Provider未初始化')
    }
  }

  // 获取合约实例
  const getWeatherOracleContract = () => {
    checkWalletConnection()
    const addresses = getContractAddresses(chainId.value)
    return new ethers.Contract(addresses.WEATHER_ORACLE, WEATHER_ORACLE_ABI, signer.value)
  }

  const getInsuranceContract = () => {
    checkWalletConnection()
    const addresses = getContractAddresses(chainId.value)
    return new ethers.Contract(addresses.INSURANCE, INSURANCE_ABI, signer.value)
  }

  const getESGRegistryContract = () => {
    checkWalletConnection()
    const addresses = getContractAddresses(chainId.value)
    return new ethers.Contract(addresses.ESG_REGISTRY, ESG_REGISTRY_ABI, signer.value)
  }

  // 真实的合约交互函数
  const getLatestWeatherData = async () => {
    try {
      const contract = getWeatherOracleContract()
      const data = await contract.getLatestWeatherData()
      return {
        date: data.date,
        droughtIndex: Number(data.droughtIndex),
        timestamp: Number(data.timestamp)
      }
    } catch (error: any) {
      console.error('获取天气数据失败:', error)
      throw new Error('获取天气数据失败: ' + error.message)
    }
  }

  const buyPolicy = async (threshold: number, premium: string) => {
    try {
      const contract = getInsuranceContract()
      // 将premium转换为wei
      const premiumWei = ethers.parseEther(premium)
      
      const tx = await contract.buyPolicy(threshold, { value: premiumWei })
      console.log('购买保险交易已发送:', tx.hash)
      
      // 等待交易确认
      const receipt = await tx.wait()
      console.log('购买保险交易已确认:', receipt.hash)
      
      return receipt.hash
    } catch (error: any) {
      console.error('购买保险失败:', error)
      throw new Error('购买保险失败: ' + error.message)
    }
  }

  const claimPayout = async (policyId: number) => {
    try {
      const contract = getInsuranceContract()
      const tx = await contract.claimPayout(policyId)
      console.log('申请理赔交易已发送:', tx.hash)
      
      const receipt = await tx.wait()
      console.log('申请理赔交易已确认:', receipt.hash)
      
      return receipt.hash
    } catch (error: any) {
      console.error('申请理赔失败:', error)
      throw new Error('申请理赔失败: ' + error.message)
    }
  }

  const getUserPolicies = async () => {
    try {
      const contract = getInsuranceContract()
      const policyIds = await contract.getUserPolicies(userAddress.value)
      
      // 获取每个保单的详细信息
      const policies = []
      for (const policyId of policyIds) {
        const policy = await contract.getPolicyDetails(policyId)
        policies.push({
          id: Number(policyId),
          farmer: policy.farmer,
          threshold: Number(policy.threshold),
          premium: ethers.formatEther(policy.premium),
          isActive: policy.isActive,
          hasClaimed: policy.hasClaimed
        })
      }
      
      return policies
    } catch (error: any) {
      console.error('获取用户保单失败:', error)
      throw new Error('获取用户保单失败: ' + error.message)
    }
  }

  const canClaim = async (policyId: number): Promise<boolean> => {
    try {
      const contract = getInsuranceContract()
      const policy = await contract.getPolicyDetails(policyId)
      
      // 检查保单是否激活且未理赔
      if (!policy.isActive || policy.hasClaimed) {
        return false
      }
      
      // 获取最新天气数据检查是否满足理赔条件
      const weatherData = await getLatestWeatherData()
      return weatherData.droughtIndex <= policy.threshold
    } catch (error: any) {
      console.error('检查理赔条件失败:', error)
      return false
    }
  }

  const claimInsurance = async (policyId: number) => {
    return await claimPayout(policyId)
  }

  const getUserNFTs = async () => {
    try {
      const contract = getESGRegistryContract()
      const nfts = await contract.getUserNFTs(userAddress.value)
      
      // 获取每个NFT的元数据
      const nftData = []
      for (const nft of nfts) {
        const metadata = await contract.getNFTMetadata(nft.tokenId)
        nftData.push({
          tokenId: Number(nft.tokenId),
          carbonScore: Number(nft.carbonScore),
          mintDate: Number(nft.mintDate),
          metadata: {
            name: metadata.name,
            description: metadata.description,
            image: metadata.image
          }
        })
      }
      
      return nftData
    } catch (error: any) {
      console.error('获取用户NFT失败:', error)
      throw new Error('获取用户NFT失败: ' + error.message)
    }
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