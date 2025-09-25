import { runScheduler } from "./scheduler";
import { printScheduleSummary } from "./reporting";
import { initialMatches, courts, players, teams, tracks } from "./generate";

function main() {
  const { success, scheduledMatches } = runScheduler(
    initialMatches,
    courts,
    players,
    teams,
  );

  // Print the summary
  if (success) {
    console.log("\nFinal generated schedule:");
  } else {
    console.log("\nCould not generate a complete schedule.");
  }
  printScheduleSummary(scheduledMatches, players, courts, tracks, teams);
}

main();
