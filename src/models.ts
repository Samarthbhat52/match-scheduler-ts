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
  player1: Player;
  player2: Player;
}

export interface Court {
  id: number;
  name: string;
  schedule: [Date, Date][];
}

export class Match {
  public priority: number;

  constructor(
    public id: number,
    public trackId: number,
    public stage: number,
    public team1: Team | null,
    public team2: Team | null,
    public estimatedDuration: number,
    public scheduledStartTime: Date | null = null,
    public assignedCourtId: Court | null = null
  ) {
    this.priority = -(this.estimatedDuration / 1000);
  }

  getPlayers(): Player[] {
    if (!this.team1 || !this.team2) {
      return [];
    }

    return [
      this.team1.player1,
      this.team1.player1,
      this.team2.player1,
      this.team2.player2,
    ];
  }
}

// type matchType = {
//   id: number;
//   trackId: number;
//   stage: number;
//   team1Id: number;
//   team2Id: number;
// };

// type stage = {
//   id: number;
//   matches: matchType[];
// };

// export interface Config {
//   matches: stage[];
// }
