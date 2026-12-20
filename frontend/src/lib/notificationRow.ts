import type { AppNotification } from "../api/notifications";
import type {
  ChallengeNotificationRequest,
  PlayerSearchNotificationRequest,
} from "../api/social";
import type { TeamPlayerInvite } from "../api/teams";
import {
  challengeParts,
  isAcceptedNotification,
  isPendingChampionshipInvite,
  isPendingChampionshipJoinRequest,
  isPendingFriendRequest,
  isPendingJoinRequest,
  isPendingLeagueInvite,
  isRejectedNotification,
  notificationParts,
  personName,
  playerSearchParts,
  teamPlayerInviteParts,
  type MessagePart,
} from "./notificationDisplay";

export type NotificationEntry = { key: string; at: number } & (
  | { kind: "social"; notification: AppNotification }
  | { kind: "player"; request: PlayerSearchNotificationRequest; incoming: boolean }
  | { kind: "challenge"; request: ChallengeNotificationRequest; incoming: boolean }
  | { kind: "team"; invite: TeamPlayerInvite; incoming: boolean }
);

export type NotificationLink = { to: string; label: string };

export type NotificationRowData = {
  name: string;
  image?: string;
  parts: MessagePart[];
  time: string;
  link: NotificationLink | null;
  pending: boolean;
  outcome: { ok: boolean; label: string } | null;
};

const outcomeOf = (status: string, cancelled = "Rədd edildi"): NotificationRowData["outcome"] => {
  if (status === "ACCEPTED") return { ok: true, label: "Qəbul edildi" };
  if (status === "REJECTED") return { ok: false, label: "Rədd edildi" };
  if (status === "CANCELLED") return { ok: false, label: cancelled };
  return null;
};

const teamLink = (id: number): NotificationLink => ({ to: `/teams/${id}`, label: "Komandaya bax" });

function socialLink(notification: AppNotification, isAdmin: boolean): NotificationLink | null {
  const { type, actor, entityId } = notification;

  if (type === "FRIEND_ACCEPTED" && actor) return { to: `/chat?user=${actor.id}`, label: "Mesaj yaz" };
  if (type === "FRIEND_REQUEST" && actor) return { to: `/users/${actor.id}`, label: "Profilə bax" };
  if (type === "NEW_MESSAGE" && entityId) return { to: `/chat?conversation=${entityId}`, label: "Mesaja keç" };

  const championship =
    type === "CHAMPIONSHIP_INVITE"
      ? { id: notification.championshipInvite?.championship.id, status: notification.championshipInviteStatus }
      : type === "CHAMPIONSHIP_JOIN_REQUEST"
        ? {
            id: notification.championshipJoinRequest?.championship.id,
            status: notification.championshipJoinRequestStatus,
          }
        : null;
  if (championship?.id) {
    if (isAdmin) return { to: `/admin/football/championships/${championship.id}`, label: "Çempionata keç" };
    // A private competition opens only for its members, so before that the list is the safe target.
    return championship.status === "ACCEPTED"
      ? { to: `/sports/football/championships/${championship.id}`, label: "Çempionata keç" }
      : { to: "/sports/football?tab=championships", label: "Çempionatlara bax" };
  }

  const league =
    type === "LEAGUE_INVITE"
      ? { id: notification.leagueInvite?.league.id, status: notification.leagueInviteStatus }
      : type === "JOIN_REQUEST"
        ? { id: notification.joinRequest?.league.id, status: notification.joinRequestStatus }
        : null;
  if (league?.id) {
    if (isAdmin) return { to: `/admin/football/leagues/${league.id}`, label: "Liqaya keç" };
    return league.status === "ACCEPTED"
      ? { to: `/leagues/${league.id}`, label: "Liqaya keç" }
      : { to: "/sports/football?tab=all-leagues", label: "Liqalara bax" };
  }
  return null;
}

/** One description for the bell menu and the notifications page, so both rows read the same. */
export function describeNotification(entry: NotificationEntry, isAdmin: boolean): NotificationRowData {
  if (entry.kind === "player") {
    const { request, incoming } = entry;
    const host = request.playerSearch.hostTeam;
    const pending = incoming && request.status === "PENDING";
    return {
      name: incoming ? personName(request.user) : host.name,
      image: (incoming ? request.user?.image : host.logo) || undefined,
      parts: playerSearchParts(request, incoming),
      time: request.createdAt,
      link:
        incoming && request.user
          ? { to: `/users/${request.user.id}`, label: "Profilə bax" }
          : teamLink(host.id),
      pending,
      outcome: outcomeOf(request.status, "Bağlandı"),
    };
  }

  if (entry.kind === "challenge") {
    const { request, incoming } = entry;
    const team = incoming ? request.team : request.challenge.team;
    return {
      name: team.name,
      image: (incoming ? request.requestedBy?.image || team.logo : team.logo) || undefined,
      parts: challengeParts(request, incoming),
      time: request.createdAt,
      link: teamLink(team.id),
      pending: incoming && request.status === "PENDING",
      outcome: outcomeOf(request.status),
    };
  }

  if (entry.kind === "team") {
    const { invite, incoming } = entry;
    const person = incoming ? invite.invitedBy : invite.invitedUser;
    return {
      name: personName(person),
      image: person.image || undefined,
      parts: teamPlayerInviteParts(invite, incoming),
      time: invite.respondedAt || invite.createdAt,
      link: teamLink(invite.team.id),
      pending: incoming && invite.status === "PENDING",
      outcome: outcomeOf(invite.status, "Ləğv edildi"),
    };
  }

  const { notification } = entry;
  return {
    name: personName(notification.actor),
    image: notification.actor?.image || undefined,
    parts: notificationParts(notification),
    time: notification.createdAt,
    link: socialLink(notification, isAdmin),
    pending:
      Boolean(notification.entityId) &&
      (isPendingFriendRequest(notification) ||
        isPendingChampionshipInvite(notification) ||
        isPendingLeagueInvite(notification) ||
        (isAdmin &&
          (isPendingJoinRequest(notification) || isPendingChampionshipJoinRequest(notification)))),
    outcome: isAcceptedNotification(notification)
      ? { ok: true, label: "Qəbul edildi" }
      : isRejectedNotification(notification)
        ? {
            ok: false,
            label: notification.joinRequestStatus === "CANCELLED" ? "Ləğv edildi" : "Rədd edildi",
          }
        : null,
  };
}
