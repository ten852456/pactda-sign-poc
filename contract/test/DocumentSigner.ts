import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { keccak256, toBytes } from "viem";

import { network } from "hardhat";

describe("DocumentSigner", async function () {
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();
  const walletClient = await viem.getWalletClient();

  // Helper function to generate document hash
  const generateDocumentHash = (content: string) => {
    return keccak256(toBytes(content));
  };

  it("Should deploy successfully", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    
    // Check that the contract is deployed and total documents is 0
    const totalDocuments = await documentSigner.read.getTotalDocuments();
    assert.equal(totalDocuments, 0n);
  });

  it("Should create a document and emit DocumentCreated event", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Test document content");

    // Create document and check that it emits an event
    const txHash = await documentSigner.write.createDocument([documentHash]);
    const receipt = await publicClient.getTransactionReceipt({ hash: txHash });
    
    // Verify event was emitted (logs should have at least one entry)
    assert.ok(receipt.logs.length > 0, "DocumentCreated event should be emitted");
    
    // Verify document was created
    const totalDocuments = await documentSigner.read.getTotalDocuments();
    assert.equal(totalDocuments, 1n);
  });

  it("Should create and retrieve a document", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentContent = "Test PDF document content";
    const documentHash = generateDocumentHash(documentContent);

    // Create document
    const txHash = await documentSigner.write.createDocument([documentHash]);
    const receipt = await publicClient.getTransactionReceipt({ hash: txHash });
    
    // Verify document was created
    const totalDocuments = await documentSigner.read.getTotalDocuments();
    assert.equal(totalDocuments, 1n);

    // Retrieve document
    const document = await documentSigner.read.getDocument([1n]);
    assert.equal(document.documentHash, documentHash);
    // Note: We can't easily predict the exact address, so just verify other fields
    assert.equal(document.isComplete, false);
    assert.equal(document.signerCount, 0n);
  });

  it("Should allow signing a document", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Document to be signed");

    // Create document
    await documentSigner.write.createDocument([documentHash]);

    // Sign document and verify event emission
    const txHash = await documentSigner.write.signDocument([1n]);
    const receipt = await publicClient.getTransactionReceipt({ hash: txHash });
    
    // Verify event was emitted
    assert.ok(receipt.logs.length > 0, "DocumentSigned event should be emitted");

    // Check signer count
    const signerCount = await documentSigner.read.getSignerCount([1n]);
    assert.equal(signerCount, 1n);
  });

  it("Should prevent double signing", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Document to be signed once");

    // Create and sign document
    await documentSigner.write.createDocument([documentHash]);
    await documentSigner.write.signDocument([1n]);

    // Try to sign again - should revert
    try {
      await documentSigner.write.signDocument([1n]);
      assert.fail("Should have reverted for double signing");
    } catch (error: any) {
      assert.ok(error.message.includes("DocumentAlreadySigned"));
    }
  });

  it("Should verify document integrity correctly", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const originalContent = "Original document content";
    const documentHash = generateDocumentHash(originalContent);

    // Create document
    await documentSigner.write.createDocument([documentHash]);

    // Verify with correct hash
    const isValidCorrect = await documentSigner.read.verifyDocument([1n, documentHash]);
    assert.equal(isValidCorrect, true);

    // Verify with incorrect hash
    const wrongHash = generateDocumentHash("Modified content");
    const isValidWrong = await documentSigner.read.verifyDocument([1n, wrongHash]);
    assert.equal(isValidWrong, false);
  });

  it("Should allow creator to complete document", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Document to complete");

    // Create document
    await documentSigner.write.createDocument([documentHash]);

    // Complete document and verify event emission
    const txHash = await documentSigner.write.completeDocument([1n]);
    const receipt = await publicClient.getTransactionReceipt({ hash: txHash });
    
    // Verify event was emitted
    assert.ok(receipt.logs.length > 0, "DocumentCompleted event should be emitted");

    // Verify document is complete
    const document = await documentSigner.read.getDocument([1n]);
    assert.equal(document.isComplete, true);
  });

  it("Should prevent operations on non-existent documents", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");

    // Try to sign non-existent document
    try {
      await documentSigner.write.signDocument([999n]);
      assert.fail("Should have reverted for non-existent document");
    } catch (error: any) {
      assert.ok(error.message.includes("DocumentNotFound"));
    }
  });

  it("Should reject invalid document hashes", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");

    // Try to create document with zero hash
    try {
      await documentSigner.write.createDocument([`0x${'0'.repeat(64)}`]);
      assert.fail("Should have reverted for zero hash");
    } catch (error: any) {
      assert.ok(error.message.includes("InvalidDocumentHash"));
    }
  });

  it("Should handle multiple signers correctly", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Multi-signer document");

    // Create document
    await documentSigner.write.createDocument([documentHash]);

    // Get multiple wallet clients for different signers
    const [deployer, signer1, signer2] = await viem.getWalletClients();
    
    // Sign with signer1
    await documentSigner.write.signDocument([1n], { account: signer1.account });
    
    // Sign with signer2  
    await documentSigner.write.signDocument([1n], { account: signer2.account });

    // Verify both signatures
    const signerCount = await documentSigner.read.getSignerCount([1n]);
    assert.equal(signerCount, 2n);

    // Check if each address signed
    const signer1Signed = await documentSigner.read.hasSignedDocument([1n, signer1.account.address]);
    const signer2Signed = await documentSigner.read.hasSignedDocument([1n, signer2.account.address]);
    
    assert.equal(signer1Signed, true);
    assert.equal(signer2Signed, true);
  });

  it("Should get all document signers", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Document with multiple signers");

    // Create document
    await documentSigner.write.createDocument([documentHash]);

    // Get multiple signers
    const [deployer, signer1, signer2] = await viem.getWalletClients();
    
    // Sign with multiple accounts
    await documentSigner.write.signDocument([1n], { account: signer1.account });
    await documentSigner.write.signDocument([1n], { account: signer2.account });

    // Get all signers
    const signers = await documentSigner.read.getDocumentSigners([1n]);
    assert.equal(signers.length, 2);
    
    // Convert addresses to lowercase for comparison
    const signersLowerCase = signers.map(addr => addr.toLowerCase());
    assert.ok(signersLowerCase.includes(signer1.account.address.toLowerCase()));
    assert.ok(signersLowerCase.includes(signer2.account.address.toLowerCase()));
  });

  it("Should track signature timestamps correctly", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Timestamp test document");

    // Create document
    await documentSigner.write.createDocument([documentHash]);

    // Sign document
    const [deployer] = await viem.getWalletClients();
    await documentSigner.write.signDocument([1n]);

    // Get signature timestamp
    const timestamp = await documentSigner.read.getSignatureTimestamp([1n, deployer.account.address]);
    assert.ok(timestamp > 0n, "Timestamp should be greater than 0");
  });

  it("Should prevent signing completed documents", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Document to complete then try to sign");

    // Create and complete document
    await documentSigner.write.createDocument([documentHash]);
    await documentSigner.write.completeDocument([1n]);

    // Try to sign completed document - should revert
    try {
      await documentSigner.write.signDocument([1n]);
      assert.fail("Should have reverted for signing completed document");
    } catch (error: any) {
      assert.ok(error.message.includes("DocumentNotComplete"));
    }
  });

  it("Should prevent non-creator from completing document", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Creator-only completion test");

    // Create document
    await documentSigner.write.createDocument([documentHash]);

    // Try to complete document from different account
    const [deployer, other] = await viem.getWalletClients();
    
    try {
      await documentSigner.write.completeDocument([1n], { account: other.account });
      assert.fail("Should have reverted for unauthorized completion");
    } catch (error: any) {
      assert.ok(error.message.includes("UnauthorizedAccess"));
    }
  });

  it("Should handle zero address checks correctly", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Zero address test document");

    // Create document
    await documentSigner.write.createDocument([documentHash]);

    // Try to check signature for zero address
    try {
      await documentSigner.read.hasSignedDocument([1n, `0x${'0'.repeat(40)}`]);
      assert.fail("Should have reverted for zero address");
    } catch (error: any) {
      assert.ok(error.message.includes("ZeroAddress"));
    }
  });

  it("Should verify document integrity with zero hash rejection", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Document for verification test");

    // Create document
    await documentSigner.write.createDocument([documentHash]);

    // Try to verify with zero hash
    try {
      await documentSigner.read.verifyDocument([1n, `0x${'0'.repeat(64)}`]);
      assert.fail("Should have reverted for zero hash verification");
    } catch (error: any) {
      assert.ok(error.message.includes("InvalidDocumentHash"));
    }
  });

  it("Should handle gas-efficient operations", async function () {
    const documentSigner = await viem.deployContract("DocumentSigner");
    const documentHash = generateDocumentHash("Gas efficiency test document");

    // Create document and measure gas
    const createTx = await documentSigner.write.createDocument([documentHash]);
    const createReceipt = await publicClient.getTransactionReceipt({ hash: createTx });
    
    // Sign document and measure gas
    const signTx = await documentSigner.write.signDocument([1n]);
    const signReceipt = await publicClient.getTransactionReceipt({ hash: signTx });
    
    // Verify gas usage is reasonable (should be under 200k gas each)
    assert.ok(createReceipt.gasUsed < 200000n, "Document creation should use less than 200k gas");
    assert.ok(signReceipt.gasUsed < 150000n, "Document signing should use less than 150k gas");
  });
});
