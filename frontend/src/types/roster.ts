export type RosterStatus = "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
export type RosterOrigin = "INITIAL" | "ADDED";
export type RosterChangeType =
  | "INITIAL_REGISTRATION"
  | "PLAYER_ADDED"
  | "PLAYER_REMOVED"
  | "PLAYER_APPROVED"
  | "PLAYER_REJECTED";

export type RosterPerson = {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
};

/** One player's place on one team's roster in one league. */
export type RosterEntry = {
  id: number;
  leagueId: number;
  teamId: number;
  /** Null once the player has left the team. */
  playerId: number | null;
  userId: number | null;
  firstName: string;
  lastName: string;
  position: string | null;
  shirtNumber: number | null;
  photo: string | null;
  origin: RosterOrigin;
  status: RosterStatus;
  addedAt: string;
  reviewedAt: string | null;
  removedAt: string | null;
  addedById: number | null;
  addedBy: RosterPerson | null;
  reviewedBy: RosterPerson | null;
  removedBy: RosterPerson | null;
  user: { id: number; username: string; image: string | null } | null;
};

export type RosterChange = {
  id: number;
  type: RosterChangeType;
  entryId: number | null;
  playerName: string | null;
  createdAt: string;
  actor: (RosterPerson & { role: "USER" | "ADMIN" }) | null;
};

export type RosterCounts = {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  added: number;
  removed: number;
};

export type TeamRoster = {
  counts: RosterCounts;
  players: RosterEntry[];
  removed: RosterEntry[];
};

export type TeamRosterWithHistory = TeamRoster & {
  leagueId: number;
  teamId: number;
  joinedAt: string;
  history: RosterChange[];
};

export type RosterTeam = {
  id: number;
  name: string;
  shortName: string | null;
  logo: string | null;
};

export type LeagueRosters = {
  league: { id: number; name: string; status: string };
  teams: Array<TeamRoster & { team: RosterTeam & { captainId: number }; joinedAt: string }>;
};

export type MatchRosters = {
  matchId: number;
  leagueId: number;
  official: boolean;
  home: TeamRoster & { team: RosterTeam };
  away: TeamRoster & { team: RosterTeam };
};

export type RosterEntryDetail = RosterEntry & {
  team: { id: number; name: string; logo: string | null; captainId: number };
  league: { id: number; name: string };
  user: {
    id: number;
    username: string;
    image: string | null;
    dateOfBirth: string | null;
    bio: string | null;
    workplace: string | null;
    school: string | null;
  } | null;
  changes: RosterChange[];
};
