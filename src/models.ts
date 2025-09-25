export interface TournamentDay {
  startTime: Date;
  endTime: Date;
  breakStartTime: Date;
  breakEndTime: Date;
}

export interface Player {
  id: number;
  name: string;
  schedule: [Date, Date][]; // Array of [startTime, endTime] tuples
}

export interface Team {
  id: number;
  player1Id: number;
  player2Id: number;
}

export interface Court {
  id: number;
  name: string;
  schedule: [Date, Date][];
}

export class Match {
  public priority: [number, number];

  constructor(
    public id: number,
    public trackId: number,
    public stage: number,
    public team1Id: number | null,
    public team2Id: number | null,
    public estimatedDuration: number,
    public earliestStartTime: Date,
    public prerequisiteMatchIds: Set<number> = new Set(),
    public dependentMatchId: number | null = null,
    public scheduledStartTime: Date | null = null,
    public assignedCourtId: number | null = null
  ) {
    this.priority = [
      this.earliestStartTime.getTime(),
      -(this.estimatedDuration / 1000),
    ];
  }

  getPlayerIds(teams: Map<number, Team>): number[] {
    if (!this.team1Id || !this.team2Id) {
      return [];
    }
    const team1 = teams.get(this.team1Id);
    const team2 = teams.get(this.team2Id);
    if (!team1 || !team2) return [];

    return [team1.player1Id, team1.player2Id, team2.player1Id, team2.player2Id];
  }
}
