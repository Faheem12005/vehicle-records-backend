import {
  VehicleRegReqedModel,
  VehicleRegApprovedModel,
  VehicleRegDeniedModel,
  getLastBlock,
  setLastBlock,
} from "./db.js";
import { publicClient } from "./client.js";
import VehicleRegistryJson from "../abi/VehicleRegistry.json";

// Generic log processor per event
const processLogs = async (eventName, logs) => {
  console.log(`Received ${logs.length} new logs for ${eventName}`);

  for (const log of logs) {
    const blockNo = log.blockNumber;
    const txHash = log.transactionHash;

    console.log(`Processing ${eventName} event in block ${blockNo}, tx ${txHash}`);

    switch (eventName) {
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
      default:
        console.warn("Unknown event type:", eventName);
    }

    // Update last processed block
    await setLastBlock(blockNo);
  }
};

export const startWatcher = async () => {
  console.log("Running startWatcher...");
  const fromBlock = await getLastBlock();
  console.log(fromBlock ? `Starting from block ${fromBlock}` : "Starting from latest block");

  const eventNames = [
    "VehicleRegistrationRequested",
    "VehicleRegistrationApproved",
    "VehicleRegistrationDenied",
  ];

  // Watch all events
  const unwatchers = eventNames.map((eventName) =>
    publicClient.watchContractEvent({
      address: "0xc766710e32112df1Eb266C90F5D8aEd2e58784ea",
      abi: VehicleRegistryJson.abi,
      eventName,
      fromBlock,
      pollingInterval: 10_000,
      onLogs: async (logs) => {
        if (!logs.length) return;
        try {
          await processLogs(eventName, logs);
        } catch (err) {
          console.error(`Error processing ${eventName} logs:`, err);
        }
      },
    })
  );

  // Return a function to unwatch all events
  return () => unwatchers.forEach((unwatch) => unwatch());
};
