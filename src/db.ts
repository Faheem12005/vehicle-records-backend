import { Sequelize, DataTypes } from "sequelize";
import { publicClient } from "./client.js";

export const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./db.sqlite",
});

// State table for tracking last processed block
export const SyncState = sequelize.define("SyncState", {
  key: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  value: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

// Event: VehicleRegistrationRequested
export const VehicleRegReqedModel = sequelize.define(
  "VehicleRegistrationRequested",
  {
    requestId: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    requester: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    owner: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    regIpfsHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    blockNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    txHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }
);

// Event: VehicleRegistrationApproved
export const VehicleRegApprovedModel = sequelize.define(
  "VehicleRegistrationApproved",
  {
    requestId: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    tokenId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    owner: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    certIpfsHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    blockNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    txHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }
);

// Event: VehicleRegistrationDenied
export const VehicleRegDeniedModel = sequelize.define(
  "VehicleRegistrationDenied",
  {
    requestId: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    auditor: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    owner: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    blockNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    txHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }
);

// Event: RoleRequested
export const RoleRequestedModel = sequelize.define("RoleRequested", {
  requestId: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  requester: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.STRING, // store bytes32 as string (e.g. 0x...)
    allowNull: false,
  },
  blockNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  txHash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

// Event: RoleApproved
export const RoleApprovedModel = sequelize.define("RoleApproved", {
  requestId: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  requester: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  blockNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  txHash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

// Event: RoleDenied
export const RoleDeniedModel = sequelize.define("RoleDenied", {
  requestId: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  requester: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  blockNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  txHash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});


// Helper functions for tracking last block
const getDeploymentBlock = async () => {
  const deploymentTxHash =
    "0x76e938672a5735fbc3cf36320a33d2a68c25c14ca9d8dd942c9afd9604bc61ca";
  const receipt = await publicClient.getTransactionReceipt({
    hash: deploymentTxHash,
  });
  return receipt.blockNumber;
};

export const getLastBlock = async () => {
  const entry = await SyncState.findByPk("lastBlock");
  return entry ? BigInt(entry.value) : await getDeploymentBlock();
};

export const setLastBlock = async (blockNumber) => {
  await SyncState.upsert({
    key: "lastBlock",
    value: blockNumber.toString(),
  });
};

// Initialize DB
export async function initDB() {
  await sequelize.sync({ alter: true });
  console.log("✅ Database initialized");
}
