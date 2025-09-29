import { runScheduler } from "./scheduler";
import { initializeFromConfig } from "./config";
import { schedulerConfig } from "./generate";
import { printScheduleSummary } from "./reporting";

function main() {
  const ctx = initializeFromConfig(schedulerConfig);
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
