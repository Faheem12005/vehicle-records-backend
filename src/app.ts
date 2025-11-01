import express from "express";
import cors from "cors";
import {
  VehicleRegReqedModel,
  VehicleRegApprovedModel,
  VehicleRegDeniedModel,
  RoleRequestedModel,
  RoleApprovedModel,
  RoleDeniedModel,
} from "./db.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Health check
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

// Get all VehicleRegistrationRequested events
app.get("/api/vehicle-events/requested", async (req, res) => {
  try {
    const records = await VehicleRegReqedModel.findAll({
      order: [["blockNumber", "ASC"]],
    });
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch requested events" });
  }
});

// Get all VehicleRegistrationApproved events
app.get("/api/vehicle-events/approved", async (req, res) => {
  try {
    const records = await VehicleRegApprovedModel.findAll({
      order: [["blockNumber", "ASC"]],
    });
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch approved events" });
  }
});

// Get all VehicleRegistrationDenied events
app.get("/api/vehicle-events/denied", async (req, res) => {
  try {
    const records = await VehicleRegDeniedModel.findAll({
      order: [["blockNumber", "ASC"]],
    });
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch denied events" });
  }
});


app.get("/api/role-events/requested", async (req, res) => {
  try {
    const records = await RoleRequestedModel.findAll({ order: [["blockNumber", "ASC"]] });
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch requested role events" });
  }
});

// Get all RoleApproved events
app.get("/api/role-events/approved", async (req, res) => {
  try {
    const records = await RoleApprovedModel.findAll({ order: [["blockNumber", "ASC"]] });
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch approved role events" });
  }
});

// Get all RoleDenied events
app.get("/api/role-events/denied", async (req, res) => {
  try {
    const records = await RoleDeniedModel.findAll({ order: [["blockNumber", "ASC"]] });
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch denied role events" });
  }
});

export default app;
