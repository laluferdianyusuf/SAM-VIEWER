import cron from "node-cron";
import DataServices from "../services/dataServices";
import logger from "../utils/logger";

cron.schedule("48 10 * * *", async () => {
  logger.info("[DailySendEmail] Running daily email report delivery...");
  try {
    await DataServices.sendYesterdayReport();
    logger.info("[DailySendEmail] Report delivered");
  } catch (error) {
    logger.error({ err: error }, "[DailySendEmail] Failed sending report");
  }
});
