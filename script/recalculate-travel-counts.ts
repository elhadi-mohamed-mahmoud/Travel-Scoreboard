import "dotenv/config";
import { storage } from "../server/storage";

async function recalculateAllTravelCounts() {
  try {
    console.log("Recalculating travel counts for all users...");
    
    await storage.recalculateAllUsersTravelCounts();
    
    console.log("Travel counts recalculated successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error recalculating travel counts:", error);
    process.exit(1);
  }
}

recalculateAllTravelCounts();
