import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("DocumentSignerModule", (m) => {
  const documentSigner = m.contract("DocumentSigner");

  return { documentSigner };
});
