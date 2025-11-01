import {
  VehicleRegReqedModel,
  VehicleRegApprovedModel,
  VehicleRegDeniedModel,
  RoleRequestedModel,
  RoleApprovedModel,
  RoleDeniedModel,
  getLastBlock,
  setLastBlock,
} from "./db.js";
import { publicClient } from "./client.js";
import VehicleRegistryJson from "../abi/VehicleRegistry.json";
import RoleRequestManagerJson from "../abi/RoleRequestManager.json";

const processLogs = async (eventName, logs) => {
  console.log(`Received ${logs.length} new logs for ${eventName}`);

  for (const log of logs) {
    const blockNo = log.blockNumber;
    const txHash = log.transactionHash;

    console.log(`Processing ${eventName} in block ${blockNo}, tx ${txHash}`);

    switch (eventName) {
      // ---- Vehicle Registry Events ----
      case "VehicleRegistrationRequested": {
        const { requestId, requester, owner, regIpfsHash } = log.args;
        await VehicleRegReqedModel.create({
          requestId: requestId.toString(),
          requester,
          owner,
          regIpfsHash,
          blockNumber: Number(blockNo),
          txHash,
          timestamp: new Date(),
        });
        break;
      }

      case "VehicleRegistrationApproved": {
        const { requestId, tokenId, owner, certIpfsHash } = log.args;
        await VehicleRegApprovedModel.create({
          requestId: requestId.toString(),
          tokenId: tokenId.toString(),
          owner,
          certIpfsHash,
          blockNumber: Number(blockNo),
          txHash,
          timestamp: new Date(),
        });
        break;
      }

      case "VehicleRegistrationDenied": {
        const { requestId, auditor, owner, reason } = log.args;
        await VehicleRegDeniedModel.create({
          requestId: requestId.toString(),
          auditor,
          owner,
          reason,
          blockNumber: Number(blockNo),
          txHash,
          timestamp: new Date(),
        });
        break;
      }

      // ---- Role Request Manager Events ----
      case "RoleRequested": {
        const { requestId, requester, role } = log.args;
        await RoleRequestedModel.create({
          requestId: requestId.toString(),
          requester,
          role,
          blockNumber: Number(blockNo),
          txHash,
          timestamp: new Date(),
        });
        break;
      }

      case "RoleApproved": {
        const { requestId, requester, role } = log.args;
        await RoleApprovedModel.create({
          requestId: requestId.toString(),
          requester,
          role,
          blockNumber: Number(blockNo),
          txHash,
          timestamp: new Date(),
        });
        break;
      }

      case "RoleDenied": {
        const { requestId, requester, role } = log.args;
        await RoleDeniedModel.create({
          requestId: requestId.toString(),
          requester,
          role,
          blockNumber: Number(blockNo),
          txHash,
          timestamp: new Date(),
        });
        break;
      }

      default:
        console.warn("⚠️ Unknown event type:", eventName);
    }

    // Update last processed block
    await setLastBlock(blockNo);
  }
};

export const startWatcher = async () => {
  console.log("Running startWatcher...");
  const fromBlock = await getLastBlock();
  console.log(fromBlock ? `Starting from block ${fromBlock}` : "Starting from latest block");

  // Vehicle Registry contract events
  const vehicleContract = {
    address: "0xc766710e32112df1Eb266C90F5D8aEd2e58784ea", // VehicleRegistry contract
    abi: VehicleRegistryJson.abi,
    events: [
      "VehicleRegistrationRequested",
      "VehicleRegistrationApproved",
      "VehicleRegistrationDenied",
    ],
  };

  // Role Request Manager contract events
  const roleContract = {
    address: "0xc5F4DE9938a519489e51D1d2a9B64610244901a3", // 👈 replace with your actual deployed address
    abi: RoleRequestManagerJson.abi,
    events: ["RoleRequested", "RoleApproved", "RoleDenied"],
  };

  // Watch all events across both contracts
  const watchContracts = [vehicleContract, roleContract];
  const unwatchers = [];

  for (const { address, abi, events } of watchContracts) {
    for (const eventName of events) {
      const unwatch = publicClient.watchContractEvent({
        address,
        abi,
        eventName,
        fromBlock,
        pollingInterval: 10_000,
        onLogs: async (logs) => {
          if (!logs.length) return;
          try {
            await processLogs(eventName, logs);
          } catch (err) {
            console.error(`❌ Error processing ${eventName} logs:`, err);
          }
        },
      });
      unwatchers.push(unwatch);
    }
  }

  // Return cleanup function
  return () => unwatchers.forEach((unwatch) => unwatch());
};
