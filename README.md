# MonDrought - 去中心化干旱保险平台

基于区块链的农业干旱保险平台，为农民提供透明、自动化的干旱风险保护。

## 🌟 功能特性

- **智能保险合约**: 基于区块链的自动化保险理赔
- **实时干旱监测**: 集成天气数据的干旱指数监控
- **Web3钱包集成**: 支持MetaMask等主流钱包
- **ESG NFT奖励**: 环保贡献证明和碳积分系统
- **响应式设计**: 支持桌面和移动设备

## 🛠 技术栈

- **前端**: Vue 3 + TypeScript + Vite
- **样式**: Tailwind CSS
- **Web3**: ethers.js
- **图标**: Lucide Vue Next
- **状态管理**: Vue 3 Composition API

## 📦 安装和运行

### 环境要求
- Node.js >= 16
- npm 或 pnpm
- MetaMask 浏览器扩展

### 本地开发

```bash
# 克隆项目
git clone <repository-url>
cd insurance_1

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 构建生产版本

```bash
# 构建项目
npm run build

# 预览构建结果
npm run preview
```

## 🚀 部署指南

### Vercel 部署

1. **自动部署**（推荐）:
   - 将代码推送到 GitHub
   - 在 [Vercel](https://vercel.com) 导入项目
   - Vercel 会自动检测配置并部署

2. **手动部署**:
   ```bash
   # 安装 Vercel CLI
   npm i -g vercel
   
   # 登录并部署
   vercel login
   vercel --prod
   ```

### Netlify 部署

1. **拖拽部署**:
   - 运行 `npm run build`
   - 将 `dist` 文件夹拖拽到 [Netlify](https://netlify.com)

2. **Git 集成**:
   - 连接 GitHub 仓库
   - 构建命令: `npm run build`
   - 发布目录: `dist`

### GitHub Pages 部署

1. 修改 `vite.config.ts` 添加 base 路径:
   ```typescript
   export default defineConfig({
     base: '/your-repo-name/',
     // ... 其他配置
   })
   ```

2. 构建并推送到 gh-pages 分支:
   ```bash
   npm run build
   npx gh-pages -d dist
   ```

## 🔧 配置说明

### 部署配置文件

- `vercel.json`: Vercel 部署配置，包含 SPA 路由重写规则
- `public/_redirects`: Netlify 部署配置，处理客户端路由

### 环境变量

创建 `.env` 文件配置必要的环境变量:

```env
# 区块链网络配置
VITE_CHAIN_ID=11155111
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID

# 合约地址
VITE_WEATHER_ORACLE_ADDRESS=0x...
VITE_INSURANCE_CONTRACT_ADDRESS=0x...
VITE_ESG_REGISTRY_ADDRESS=0x...
```

## 📱 使用指南

1. **连接钱包**: 点击右上角连接 MetaMask 钱包
2. **购买保险**: 在保险页面设置干旱阈值并支付保费
3. **查看指数**: 实时监控干旱指数变化
4. **申请理赔**: 当干旱指数触发条件时申请自动理赔

## 🔗 相关链接

- [Vue 3 文档](https://vuejs.org/)
- [TypeScript 指南](https://vuejs.org/guide/typescript/overview.html)
- [Tailwind CSS](https://tailwindcss.com/)
- [ethers.js](https://docs.ethers.org/)

## 📄 许可证

MIT License
