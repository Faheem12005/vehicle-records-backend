import app from "./app.js";
import { initDB } from "./db.js";
import { startWatcher } from "./watcher.js";

const PORT = process.env.PORT || 4000;

const main = async () => {
  try {
    await initDB();
    await startWatcher();
    console.log("✅ Watcher started");

    // 3️⃣ Start the Express server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Error starting server:", err);
    process.exit(1);
  }
};

main();
