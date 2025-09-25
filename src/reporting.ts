import type { Player, Court } from "./models";
import { Match } from "./models";

type TrackInfo = { name: string }; // Simplified for this example

export function printScheduleSummary(
  matches: Match[],
  players: Map<number, Player>,
  courts: Court[],
  tracks: Map<number, TrackInfo>,
  teams: Map<number, any> // Using 'any' for simplicity, could be typed
): void {
  console.log("\n" + "=".repeat(80));
  console.log(" ".repeat(28) + "TOURNAMENT SCHEDULE SUMMARY");
  console.log("=".repeat(80));

  const courtMap = new Map(courts.map((c) => [c.id, c.name]));

  // ✅ Group by stage
  const stages = new Map<number, Match[]>();
  for (const match of matches) {
    if (!stages.has(match.stage)) stages.set(match.stage, []);
    stages.get(match.stage)!.push(match);
  }

  // ✅ Print sorted stage by stage
  const sortedStageNumbers = [...stages.keys()].sort((a, b) => a - b);

  for (const stage of sortedStageNumbers) {
    console.log(`\n>>> STAGE ${stage} <<<\n`);

    const stageMatches = stages.get(stage)!;

    stageMatches.sort((a, b) => {
      const timeA = a.scheduledStartTime?.getTime() ?? Infinity;
      const timeB = b.scheduledStartTime?.getTime() ?? Infinity;
      return timeA - timeB || a.id - b.id;
    });

    const header = `ID   | Track              | Teams                                 | Date         | Time                 | Court       `;
    console.log(header);
    console.log("-".repeat(header.length));

    for (const match of stageMatches) {
      const trackName =
        tracks.get(match.trackId)?.name.padEnd(18) ?? "N/A".padEnd(18);

      let teamsStr = "TBD vs TBD";
      if (match.team1Id && match.team2Id) {
        const t1 = teams.get(match.team1Id);
        const t2 = teams.get(match.team2Id);
        const p1 = players.get(t1.player1Id)!.name;
        const p2 = players.get(t1.player2Id)!.name;
        const p3 = players.get(t2.player1Id)!.name;
        const p4 = players.get(t2.player2Id)!.name;
        teamsStr = `${p1}/${p2} vs ${p3}/${p4}`;
      }

      let dateStr = "UNSCHEDULED";
      let timeStr = "---";
      let courtStr = "---";
      if (match.scheduledStartTime && match.assignedCourtId) {
        const start = match.scheduledStartTime;
        const end = new Date(start.getTime() + match.estimatedDuration);
        dateStr = start.toISOString().split("T")[0];
        const timeOpts: Intl.DateTimeFormatOptions = {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        };
        timeStr = `${start.toLocaleTimeString(
          "en-US",
          timeOpts
        )} - ${end.toLocaleTimeString("en-US", timeOpts)}`;
        courtStr = courtMap.get(match.assignedCourtId) ?? "N/A";
      }

      console.log(
        `${String(match.id).padEnd(4)} | ${trackName} | ${teamsStr.padEnd(
          37
        )} | ${dateStr.padEnd(12)} | ${timeStr.padEnd(20)} | ${courtStr.padEnd(
          12
        )}`
      );
    }

    console.log("-".repeat(header.length));
  }

  console.log("\n" + "=".repeat(80) + "\n");
}
