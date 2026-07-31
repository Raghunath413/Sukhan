import cron from "node-cron";
import PoetOwnershipRequest from "@/models/poetOwnershipRequest";
import connectDB from "@/config/db";

cron.schedule("0 3 * * *", async () => {
  try {

    await connectDB();

    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const result = await PoetOwnershipRequest.deleteMany({
      status: "rejected",
      createdAt: { $lt: oneMonthAgo }
    });

    console.log(
      `[CRON] Deleted ${result.deletedCount} rejected ownership requests`
    );

  } catch (error) {

    console.error("[CRON] Ownership cleanup failed:", error);

  }
});