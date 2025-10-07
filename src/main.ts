import { runScheduler } from "./core/scheduler";
import { initializeFromDTO } from "./config";
import { printScheduleSummary } from "./reporting";
import { mockSchedulerData } from "./mock";

function main() {
  const ctx = initializeFromDTO(mockSchedulerData);
  const { scheduled } = runScheduler(ctx);

  // Print the summary
  console.log("\nFinal generated schedule:");
  printScheduleSummary(scheduled, ctx.courts, ctx.tracks);
}

main();
