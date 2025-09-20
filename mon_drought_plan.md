# 🌱 MonDrought Hackathon 完整方案

## 1. 项目目标
利用 **Monad 高并发 EVM 链**，把“气象干旱指数”转化为链上可验证数据，用于：
- **参数化农业保险**（干旱触发 → 自动赔付）  
- **ESG 凭证 NFT**（赔付成功后自动生成碳信用/绿色凭证）  

👉 黑客松定位：**Web3 + 公益 + ESG**，赛道新颖，故事感强。

---

## 2. 整体架构

```text
[高德 API] → [Python 脚本计算伪 SPI 值] → [WeatherOracle 合约]
                                                          ↓
                                                   [Insurance 合约] → [赔付 ETH/USDC]
                                                          ↓
                                                  [ESGRegistry 合约] → [NFT 凭证]
                                                          ↓
                                                   [前端 Dapp (Vue)]
```

- **数据源**：高德天气 API（简化：降水概率 + 温度 → 伪 SPI 值）  
- **预言机**：WeatherOracle 合约存储每日指数  
- **保险合约**：用户买保单，阈值触发则赔付  
- **ESGRegistry**：赔付后自动给农户一个 ESG NFT  
- **前端**：Vue/React，三个页面（买保险 / 查看指数 / 理赔）  

---

## 3. 开发步骤（优先级拆分）

### **第一阶段：MVP**
- ✅ 合约：
  - WeatherOracle（存每日指数）  
  - Insurance（买保单 → 阈值触发 → 赔付）  
- ✅ Python 脚本：
  - 调用高德 API  
  - 简化逻辑 → 输出指数（-2000 / -1000 / 0）  
  - 用 Hardhat/ethers.js 调用 `submitWeather`  
- ✅ 前端：
  - 输入阈值 → 买保单  
  - 查看指数（链上读取）  
  - 触发理赔 → 钱包到账  

### **第二阶段：拓展亮点**
- ➕ ESGRegistry：赔付后自动铸造 NFT（凭证）  
- ➕ 前端展示 NFT 卡片（Carbon Credit #1）  
- ➕ Redis 缓存：加快查询（黑客松里可以展示但不必跑真实例）  

### **第三阶段：锦上添花**
- ➕ AA Gasless（理赔按钮不需要用户付 Gas）  
- ➕ 架构图 / 数据流图（用 Mermaid/draw.io）  
- ➕ Demo 视频（2 分钟）  

---

## 4. Codex CLI 环境 & MCP 插件

在 Codex CLI 里，建议装这些 MCP（Model Context Protocol 插件），提升效率：

- **基础开发**
  - `filesystem`（读写代码）  
  - `git`（版本管理）  
  - `process` + `shell`（运行 npm、hardhat、python 脚本）  

- **数据库 & 缓存（可选）**
  - `postgres`（保险/保单数据）  
  - `redis`（缓存指数）  

- **Web3 / API**
  - `blockchain-rpc`（配置 Monad testnet RPC）  
  - `openapi`（调用高德 API）  
  - `wallet`（合约交互/签名）  

- **文档 & 演示**
  - `markdown-preview`（写 README/One-pager）  
  - `pdf-export`（提交 PDF 提案）  
  - `mermaid`（快速画架构图）  

---

## 5. 黑客松提交物清单

1. **GitHub Repo**
   - `/contracts` → Solidity 文件  
   - `/scripts` → Python + Hardhat 脚本  
   - `/web` → Vue 前端  
   - `README.md`（一键运行说明）  

2. **演示视频（≤2 分钟）**
   - 买保单 → Python 上传数据 → 点击理赔 → 钱包到账 + NFT 出现  

3. **One-pager**
   - 问题、方案、架构图、Demo 截图、未来计划  

---

## 6. 开发加速技巧

- **先写最小合约**（不要一开始就搞 Merkle tree，先做简单 `mapping(date→value)`）。  
- **用假数据跑通流程**：Python 脚本可以硬编码 `-2000` 作为指数，等前端跑通再接高德 API。  
- **前端只要 3 个按钮**：买保单 / 查看指数 / 理赔。不要花时间做复杂 UI。  
- **NFT 逻辑保持最小**：只记录一个 `carbonScore = payout/1000`，不用做复杂 metadata。  
- **Codex CLI 自动化**：把 Hardhat 脚本、Python 脚本都放进 `scripts/`，用 `process` 调用，一键执行。  
- **演示时用 testnet faucet 代币**：不要浪费时间对接稳定币，ETH 足够。  
- **视频脚本提前写好**：最好有人讲解 + 实际操作。  

---

✅ 总结：  
- **MVP**：Oracle + Insurance + Python 脚本 + 前端按钮  
- **亮点**：赔付后发 ESG NFT  
- **加速点**：假数据跑通 → 再接高德 API → 再加 AA/Redis  
- **交付物**：Repo + 视频 + One-pager  
