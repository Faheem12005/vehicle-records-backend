import { Request, Response } from "express";
import { VehicleRegDeniedModel } from "../src/db.js";

export default async function handler(req: Request, res: Response) {
  try {
    const records = await VehicleRegDeniedModel.findAll({
      order: [["blockNumber", "ASC"]],
    });
    res.status(200).json(records);
  } catch (error) {
    console.error("Error fetching denied events:", error);
    res.status(500).json({ error: "Failed to fetch denied events" });
  }
}
