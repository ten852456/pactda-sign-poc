# Local Development Network Guide

This guide shows you how to run the DocuSign POC completely locally using Hardhat's built-in blockchain network.

## Prerequisites

- Node.js (v18 or higher)
- MetaMask browser extension
- Git

## 1. Start Local Hardhat Network

```bash
# Navigate to contract directory
cd contract

# Install dependencies (first time only)
npm install

# Start local blockchain network
npx hardhat node
```

**Keep this terminal running!** It provides:
- Local blockchain at `http://localhost:8545`
- Chain ID: `31337`
- 10 test accounts with 10,000 ETH each
- Instant transaction mining
- No gas fees required

## 2. Deploy Smart Contract Locally

In a **new terminal** (keep the first one running):

```bash
# Navigate to contract directory
cd contract

# Deploy the contract to local network
npx hardhat run scripts/deploy-enhanced.ts --network localhost
```

**Copy the contract address** from the output - you'll need it for the frontend.

## 3. Configure Frontend for Local Network

```bash
# Navigate to frontend directory
cd client

# Install dependencies (first time only)
npm install

# Create local environment file
echo "NEXT_PUBLIC_CONTRACT_ADDRESS=YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_NETWORK_NAME=localhost" > .env.local
```

**Replace** `YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE` with the actual contract address from step 2.

## 4. Add Local Network to MetaMask

### Method 1: Manual Setup
1. Open MetaMask
2. Click network dropdown (usually shows "Ethereum Mainnet")
3. Click "Add network" → "Add a network manually"
4. Fill in:
   - **Network name**: `Hardhat Local`
   - **New RPC URL**: `http://localhost:8545`
   - **Chain ID**: `31337`
   - **Currency symbol**: `ETH`
5. Click "Save"

### Method 2: Quick Add Button
When you visit your frontend, there should be a button to automatically add the local network.

## 5. Get Test ETH (Faucet)

### From Hardhat Node Output
When you started `npx hardhat node`, it showed 10 accounts like:
```
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

### Import Test Account to MetaMask
1. Open MetaMask
2. Click account icon → "Import Account"
3. Select "Private Key"
4. Paste any private key from the Hardhat output
5. Click "Import"

**You now have 10,000 ETH for testing!**

## 6. Start Frontend Application

```bash
# In the client directory
cd client

# Start development server
npm run dev
```

Visit `http://localhost:3000` to access the application.

## 7. Test Document Signing Flow

1. **Connect Wallet**: Click "Connect Wallet" and select MetaMask
2. **Switch Network**: MetaMask should prompt to switch to Hardhat Local
3. **Upload PDF**: Upload a test PDF document
4. **Place Signature**: Click where you want the signature field
5. **Generate Link**: Create a shareable signing link
6. **Sign Document**: Access the link and sign with your wallet
7. **Verify**: Check the transaction on your local blockchain

## Common Issues & Solutions

### MetaMask Shows Wrong Network
- Make sure you've added the Hardhat Local network
- Chain ID must be `31337`
- RPC URL must be `http://localhost:8545`

### No ETH in Account
- Import a private key from the Hardhat node output
- Each test account starts with 10,000 ETH

### Contract Not Found Error
- Verify the contract address in `.env.local` matches the deployed address
- Make sure the Hardhat node is still running

### Frontend Won't Start
- Run `npm install` in the client directory
- Check that all environment variables are set correctly

## Restart Instructions

If you need to restart everything:

1. **Stop all processes**: Ctrl+C in all terminals
2. **Restart Hardhat node**: `cd contract && npx hardhat node`
3. **Redeploy contract**: `cd contract && npx hardhat run scripts/deploy-enhanced.ts --network localhost`
4. **Update contract address** in `client/.env.local`
5. **Restart frontend**: `cd client && npm run dev`

## Production Deployment

When ready to deploy to Monad testnet:
1. Update environment variables for Monad network
2. Deploy using: `npx hardhat run scripts/deploy-enhanced.ts --network monad`
3. Update frontend config with Monad contract address

---

**Happy local development!** 🚀

This setup gives you a complete blockchain development environment without any external dependencies or costs.