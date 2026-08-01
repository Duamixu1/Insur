// 合约类型定义
export interface WeatherOracleContract {
  getLatestWeatherData(): Promise<{
    date: string;
    droughtIndex: number;
    timestamp: number;
  }>;
  submitWeatherData(date: string, droughtIndex: number): Promise<any>;
}

export interface InsuranceContract {
  buyPolicy(threshold: number, premium: string): Promise<any>;
  claimPayout(policyId: number): Promise<any>;
  getPolicyDetails(policyId: number): Promise<{
    farmer: string;
    threshold: number;
    premium: string;
    isActive: boolean;
    hasClaimed: boolean;
  }>;
  getUserPolicies(userAddress: string): Promise<number[]>;
}

export interface ESGRegistryContract {
  getUserNFTs(userAddress: string): Promise<{
    tokenId: number;
    carbonScore: number;
    mintDate: number;
  }[]>;
  getNFTMetadata(tokenId: number): Promise<{
    name: string;
    description: string;
    carbonScore: number;
    image: string;
  }>;
}

// 网络配置
export const MONAD_TESTNET = {
  chainId: 10143,
  name: 'Monad Testnet',
  currency: 'MON',
  explorerUrl: 'https://testnet.monadexplorer.com/',
  rpcUrl: 'https://testnet-rpc.monad.xyz/'
};

// 合约地址配置
export const CONTRACT_ADDRESSES = {
  // Monad 测试网合约地址
  WEATHER_ORACLE: '0x06100615EcD2a0A6A4F6Aa8341A0285B3363e205',
  INSURANCE: '0x64D2A50A95Cf397af61C7a36ceab1080465761Ae',
  ESG_REGISTRY: '0x17F6AD8Ef982297579C203069C1DbfFE4348c372'
};

// 网络特定的合约地址
export const NETWORK_CONTRACTS = {
  [MONAD_TESTNET.chainId]: {
    WEATHER_ORACLE: '0x06100615EcD2a0A6A4F6Aa8341A0285B3363e205',
    INSURANCE: '0x64D2A50A95Cf397af61C7a36ceab1080465761Ae',
    ESG_REGISTRY: '0x17F6AD8Ef982297579C203069C1DbfFE4348c372'
  }
};

// 获取当前网络的合约地址
export const getContractAddresses = (chainId: number) => {
  return NETWORK_CONTRACTS[chainId] || CONTRACT_ADDRESSES;
}

// 网络切换配置
export const NETWORK_CONFIG = {
  MONAD_TESTNET: {
    chainId: '0x279F', // 10143 in hex
    chainName: 'Monad Testnet',
    nativeCurrency: {
      name: 'MON',
      symbol: 'MON',
      decimals: 18
    },
    rpcUrls: ['https://testnet-rpc.monad.xyz/'],
    blockExplorerUrls: ['https://testnet.monadexplorer.com/']
  }
};

// 干旱指数等级
export const DROUGHT_LEVELS = {
  SEVERE: -2000,
  MODERATE: -1000,
  NORMAL: 0
} as const;

export type DroughtLevel = typeof DROUGHT_LEVELS[keyof typeof DROUGHT_LEVELS];

// 保单状态
export interface PolicyData {
  id: number;
  farmer: string;
  threshold: number;
  premium: string;
  isActive: boolean;
  hasClaimed: boolean;
  createdAt: number;
}

// 保单类型别名
export type Policy = PolicyData;

// NFT数据
export interface ESGNFTData {
  tokenId: number;
  carbonScore: number;
  mintDate: number;
  metadata: {
    name: string;
    description: string;
    image: string;
  };
}

// NFT数据类型别名
export type NFTData = ESGNFTData;

// 天气数据
export interface WeatherData {
  date: string;
  droughtIndex: number;
  timestamp: number;
  level: 'SEVERE' | 'MODERATE' | 'NORMAL';
}