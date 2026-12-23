import type { LinkingOptions, PathConfig } from "@react-navigation/native";
import type { RootStackParamList, SportsStackParamList } from "./types";

export type LinkMode = "guest" | "user" | "admin";

const num = (value: string) => Number(value);

/** The sports list stays under a linked football hub, so back returns to it. */
const sportsTab: PathConfig<SportsStackParamList> = {
  initialRouteName: "SportsHome",
  screens: { SportsHome: "sports", Football: "sports/football" },
};

/**
 * Path → screen map per session mode (kept free of native imports so it can be
 * unit-tested). `initialRouteName` puts the tab navigator under any screen opened
 * from a link, so a deep-linked league/team/match always has a back button that
 * returns to the app, whether the app was cold-started by the link or running.
 */
export function linkingConfig(mode: LinkMode): NonNullable<LinkingOptions<RootStackParamList>["config"]> {
  if (mode === "guest") {
    return {
      initialRouteName: "Landing",
      screens: { Landing: "", GuestSports: "sports", About: "about-us", Faq: "faq", Login: "login", Register: "register" },
    };
  }
  if (mode === "admin") {
    return {
      initialRouteName: "AdminTabs",
      screens: {
        AdminTabs: { screens: { Notifications: "notifications" } },
        AdminLeagueDetail: { path: "league/:leagueId", parse: { leagueId: num } },
        AdminChampionship: { path: "championship/:championshipId", parse: { championshipId: num } },
        AdminMatch: { path: "match/:kind/:matchId", parse: { matchId: num } },
        TeamDetail: { path: "team/:teamId", parse: { teamId: num } },
      },
    };
  }
  return {
    initialRouteName: "UserTabs",
    screens: {
      UserTabs: {
        screens: {
          Home: "home",
          // PathConfigMap cannot infer a nested stack's route names from the tab's params type.
          Sports: sportsTab as PathConfig<object>,
          Chats: "chat",
          Notifications: "notifications",
        },
      },
      LeagueDetail: { path: "league/:leagueId", parse: { leagueId: num } },
      ChampionshipDetail: { path: "championship/:championshipId", parse: { championshipId: num } },
      MatchDetail: { path: "match/:kind/:matchId", parse: { matchId: num } },
      TeamDetail: { path: "team/:teamId", parse: { teamId: num } },
      PlayerProfile: { path: "player/:playerId", parse: { playerId: num } },
      ChatThread: { path: "chat/:conversationId", parse: { conversationId: num } },
    },
  };
}
