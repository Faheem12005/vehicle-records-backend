import { Request, Response } from "express";
import { VehicleRegApprovedModel } from "../src/db.js";

export default async function handler(req: Request, res: Response) {
  try {
    const records = await VehicleRegApprovedModel.findAll({
      order: [["blockNumber", "ASC"]],
    });
    res.status(200).json(records);
  } catch (error) {
    console.error("Error fetching approved events:", error);
    res.status(500).json({ error: "Failed to fetch approved events" });
  }
}
