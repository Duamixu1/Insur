// 合约ABI定义

// WeatherOracle合约ABI
export const WEATHER_ORACLE_ABI = [
  {
    "inputs": [],
    "name": "getLatestWeatherData",
    "outputs": [
      {"internalType": "string", "name": "date", "type": "string"},
      {"internalType": "int256", "name": "droughtIndex", "type": "int256"},
      {"internalType": "uint256", "name": "timestamp", "type": "uint256"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "string", "name": "date", "type": "string"},
      {"internalType": "int256", "name": "droughtIndex", "type": "int256"}
    ],
    "name": "submitWeatherData",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "string", "name": "date", "type": "string"}
    ],
    "name": "getWeatherData",
    "outputs": [
      {"internalType": "int256", "name": "droughtIndex", "type": "int256"},
      {"internalType": "uint256", "name": "timestamp", "type": "uint256"}
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// Insurance合约ABI
export const INSURANCE_ABI = [
  {
    "inputs": [
      {"internalType": "int256", "name": "threshold", "type": "int256"}
    ],
    "name": "buyPolicy",
    "outputs": [{"internalType": "uint256", "name": "policyId", "type": "uint256"}],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "policyId", "type": "uint256"}
    ],
    "name": "claimPayout",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "policyId", "type": "uint256"}
    ],
    "name": "getPolicyDetails",
    "outputs": [
      {"internalType": "address", "name": "farmer", "type": "address"},
      {"internalType": "int256", "name": "threshold", "type": "int256"},
      {"internalType": "uint256", "name": "premium", "type": "uint256"},
      {"internalType": "bool", "name": "isActive", "type": "bool"},
      {"internalType": "bool", "name": "hasClaimed", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "user", "type": "address"}
    ],
    "name": "getUserPolicies",
    "outputs": [{"internalType": "uint256[]", "name": "", "type": "uint256[]"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "policyId", "type": "uint256"}
    ],
    "name": "canClaim",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// ESGRegistry合约ABI
export const ESG_REGISTRY_ABI = [
  {
    "inputs": [
      {"internalType": "address", "name": "user", "type": "address"}
    ],
    "name": "getUserNFTs",
    "outputs": [
      {"internalType": "uint256[]", "name": "tokenIds", "type": "uint256[]"},
      {"internalType": "uint256[]", "name": "carbonScores", "type": "uint256[]"},
      {"internalType": "uint256[]", "name": "mintDates", "type": "uint256[]"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "tokenId", "type": "uint256"}
    ],
    "name": "tokenURI",
    "outputs": [{"internalType": "string", "name": "", "type": "string"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "to", "type": "address"},
      {"internalType": "uint256", "name": "carbonScore", "type": "uint256"}
    ],
    "name": "mintESGNFT",
    "outputs": [{"internalType": "uint256", "name": "tokenId", "type": "uint256"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "owner", "type": "address"}
    ],
    "name": "balanceOf",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// 事件定义
export const CONTRACT_EVENTS = {
  WEATHER_ORACLE: {
    WeatherDataSubmitted: 'WeatherDataSubmitted(string,int256,uint256)'
  },
  INSURANCE: {
    PolicyPurchased: 'PolicyPurchased(address,uint256,int256,uint256)',
    ClaimPaid: 'ClaimPaid(address,uint256,uint256)',
    PolicyCreated: 'PolicyCreated(uint256,address,int256,uint256)'
  },
  ESG_REGISTRY: {
    ESGNFTMinted: 'ESGNFTMinted(address,uint256,uint256)',
    Transfer: 'Transfer(address,address,uint256)'
  }
} as const;