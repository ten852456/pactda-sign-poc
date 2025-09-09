import { network } from "hardhat";

async function main() {
  console.log("Deploying DocumentSigner to", network.name, "network...");
  
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();
  const walletClient = await viem.getWalletClient();

  // Get deployer account
  const [deployer] = await walletClient.getAddresses();
  console.log("Deploying with account:", deployer);

  // Check balance
  const balance = await publicClient.getBalance({ address: deployer });
  console.log("Account balance:", balance.toString(), "wei");

  if (balance === 0n) {
    console.error("❌ Deployer account has no funds!");
    process.exit(1);
  }

  try {
    // Deploy the DocumentSigner contract
    console.log("📝 Deploying DocumentSigner contract...");
    const documentSigner = await viem.deployContract("DocumentSigner");
    
    console.log("✅ DocumentSigner deployed successfully!");
    console.log("📍 Contract address:", documentSigner.address);
    
    // The deployment is successful, transaction hash might not be immediately available
    // in Hardhat's viem plugin for local networks, but that's normal
    console.log("📦 Deployment completed on local network");
    
    // Verify deployment by calling contract methods
    console.log("🔍 Verifying deployment...");
    try {
      const totalDocuments = await documentSigner.read.getTotalDocuments();
      console.log("Total documents:", totalDocuments.toString());
      console.log("✅ Contract is responding correctly");
    } catch (verifyError) {
      console.log("⚠️ Contract verification failed:", verifyError);
    }

    console.log("🎉 Deployment completed successfully!");
    console.log("\n📋 Contract Information:");
    console.log("Network:", network.name || "localhost");
    console.log("Contract Address:", documentSigner.address);
    console.log("Deployer:", deployer);

    // Save deployment information
    const currentBlockNumber = await publicClient.getBlockNumber();
    const deploymentInfo = {
      network: network.name || "localhost",
      contractAddress: documentSigner.address,
      deployer: deployer,
      timestamp: new Date().toISOString(),
      blockNumber: currentBlockNumber.toString() // Convert BigInt to string
    };

    console.log("\n💾 Deployment info to save:");
    console.log(JSON.stringify(deploymentInfo, null, 2));

  } catch (error) {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  }
}

// Handle errors
main().catch((error) => {
  console.error("❌ Script failed:", error);
  process.exitCode = 1;
});