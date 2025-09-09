import { network } from "hardhat";
import { formatEther } from "viem";

async function main() {
  const { viem } = await network.connect("monad");
  const publicClient = await viem.getPublicClient();
  const walletClient = await viem.getWalletClient();
  
  console.log("🚀 Deploying DocumentSigner contract to Monad testnet...");
  console.log("🌐 Network:", network.name);
  console.log("📬 Deployer address:", walletClient.account.address);
  
  // Check deployer balance
  const balance = await publicClient.getBalance({
    address: walletClient.account.address,
  });
  console.log("💰 Deployer balance:", formatEther(balance), "MON");
  
  // Get current gas price
  const gasPrice = await publicClient.getGasPrice();
  console.log("⛽ Current gas price:", formatEther(gasPrice), "MON");
  
  // Estimate deployment gas
  const deploymentData = await viem.getContractDeploymentTransaction("DocumentSigner");
  const gasEstimate = await publicClient.estimateGas(deploymentData);
  const estimatedCost = gasEstimate * gasPrice;
  
  console.log("🔍 Gas estimate:", gasEstimate.toString());
  console.log("💸 Estimated deployment cost:", formatEther(estimatedCost), "MON");
  
  // Check if balance is sufficient
  if (balance < estimatedCost) {
    throw new Error(`Insufficient balance. Need ${formatEther(estimatedCost)} MON but have ${formatEther(balance)} MON`);
  }
  
  console.log("\n⏳ Deploying contract...");
  const startTime = Date.now();
  
  // Deploy the DocumentSigner contract
  const documentSigner = await viem.deployContract("DocumentSigner");
  
  const endTime = Date.now();
  const deploymentTime = (endTime - startTime) / 1000;
  
  console.log("✅ DocumentSigner contract deployed successfully!");
  console.log("📄 Contract address:", documentSigner.address);
  console.log("🔗 Transaction hash:", documentSigner.deploymentTransaction?.hash);
  console.log("⏱️  Deployment time:", deploymentTime.toFixed(2), "seconds");
  
  // Get actual gas used
  if (documentSigner.deploymentTransaction?.hash) {
    const receipt = await publicClient.getTransactionReceipt({
      hash: documentSigner.deploymentTransaction.hash,
    });
    const actualCost = receipt.gasUsed * receipt.effectiveGasPrice;
    console.log("⛽ Gas used:", receipt.gasUsed.toString());
    console.log("💰 Actual cost:", formatEther(actualCost), "MON");
  }
  
  // Verify deployment by checking total documents
  console.log("\n🔍 Verifying deployment...");
  const totalDocuments = await documentSigner.read.getTotalDocuments();
  console.log("📊 Total documents after deployment:", totalDocuments.toString());
  
  // Test basic functionality
  console.log("🧪 Testing basic functionality...");
  const testHash = `0x${"a".repeat(64)}`; // Test document hash
  const createTx = await documentSigner.write.createDocument([testHash]);
  const createReceipt = await publicClient.getTransactionReceipt({ hash: createTx });
  
  console.log("✅ Test document created successfully");
  console.log("⛽ Creation gas used:", createReceipt.gasUsed.toString());
  
  // Verify the test document was created
  const totalAfterTest = await documentSigner.read.getTotalDocuments();
  console.log("📊 Total documents after test:", totalAfterTest.toString());
  
  console.log("\n🎉 Contract deployment and verification completed successfully!");
  console.log("📋 Deployment Summary:");
  console.log("  Contract Address:", documentSigner.address);
  console.log("  Network:", network.name);
  console.log("  Deployer:", walletClient.account.address);
  console.log("  Gas Used:", receipt?.gasUsed?.toString() || "N/A");
  console.log("  Deployment Cost:", receipt ? formatEther(receipt.gasUsed * receipt.effectiveGasPrice) : "N/A", "MON");
  
  console.log("\n💡 Frontend Configuration:");
  console.log(`CONTRACT_ADDRESS=${documentSigner.address}`);
  console.log(`NETWORK_CHAIN_ID=41454`);
  console.log(`NETWORK_NAME=monad`);
  
  // Generate ABI export
  console.log("\n📄 Contract ABI available at: ./artifacts/contracts/DocumentSigner.sol/DocumentSigner.json");
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });