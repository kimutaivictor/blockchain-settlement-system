import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const EscrowModule = buildModule("EscrowModule", (m) => {
  // Tell Hardhat to look for "EscrowSettlement" and deploy it
  const escrow = m.contract("EscrowSettlement");

  return { escrow };
});

export default EscrowModule;
