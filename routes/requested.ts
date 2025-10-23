import { VehicleRegReqedModel } from "../src/db.js";
import { Request, Response } from "express";

export default async function handler(req: Request, res: Response) {
  try {
    const records = await VehicleRegReqedModel.findAll({
      order: [["blockNumber", "ASC"]],
    });
    res.status(200).json(records);
  } catch (error) {
    console.error("Error fetching requested events:", error);
    res.status(500).json({ error: "Failed to fetch requested events" });
  }
}
