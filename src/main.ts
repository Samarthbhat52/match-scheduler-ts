import { runScheduler } from "./core/scheduler";
import { initializeFromDTO } from "./config";
import { printScheduleSummary } from "./reporting";
import { mockSchedulerData } from "./mock";

function main() {
  const ctx = initializeFromDTO(mockSchedulerData);
  const { scheduled, unscheduled } = runScheduler(ctx);
  const tracks = new Map([
    [1, { name: "MS 1" }],
    [2, { name: "MS 2" }],
  ]);

  // Print the summary
  console.log("\nFinal generated schedule:");
  printScheduleSummary(scheduled, ctx.courts, tracks);
}

main();
