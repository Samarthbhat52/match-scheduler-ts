import type { Court, Track } from "../core/models";
import { Match } from "../core/models";

export function printScheduleSummary(
  matches: Match[],
  courts: Court[],
  tracks: Track[]
): void {
  console.log("\n" + "=".repeat(80));
  console.log(" ".repeat(28) + "TOURNAMENT SCHEDULE SUMMARY");
  console.log("=".repeat(80));

  // Build lookup maps
  const courtMap = new Map(courts.map((c) => [c.id, c.name]));
  const trackMap = new Map(tracks.map((t) => [t.id, t.name]));

  // Group matches by stage
  const stages = new Map<number, Match[]>();
  for (const match of matches) {
    if (!stages.has(match.stage)) stages.set(match.stage, []);
    stages.get(match.stage)!.push(match);
  }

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
        trackMap.get(match.trackId)?.padEnd(18) ?? "N/A".padEnd(18);

      let teamsStr = "TBD vs TBD";
      if (match.team1 && match.team2) {
        const team1Str = match.team1.player2
          ? `${match.team1.player1.name}/${match.team1.player2.name}`
          : match.team1.player1.name;

        const team2Str = match.team2.player2
          ? `${match.team2.player1.name}/${match.team2.player2.name}`
          : match.team2.player1.name;

        teamsStr = `${team1Str} vs ${team2Str}`;
      }

      let dateStr = "UNSCHEDULED";
      let timeStr = "---";
      let courtStr = "---";
      if (match.scheduledStartTime && match.assignedCourtId) {
        const start = match.scheduledStartTime;
        const end = new Date(start.getTime() + match.estimatedDuration);

        const isoStart = start.toISOString().split("T")[0];
        dateStr = isoStart;
        const timeOpts: Intl.DateTimeFormatOptions = {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        };
        timeStr = `${start.toLocaleTimeString(
          "en-US",
          timeOpts
        )} - ${end.toLocaleTimeString("en-US", timeOpts)}`;
        courtStr = courtMap.get(match.assignedCourtId.id) ?? "N/A";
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
