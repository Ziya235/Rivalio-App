import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, Clock, MapPin } from "lucide-react";
import { Button, EmptyState } from "../components/ui";
import { NotificationRow } from "../components/NotificationRow";
import {
  respondChampionshipInvite,
  respondChampionshipJoinRequest,
} from "../api/championships";
import {
  fetchMyTeamPlayerInviteNotifications,
  respondTeamPlayerInvite,
  respondTeamInvite,
  respondLeagueJoinRequest,
  type TeamPlayerInvite,
} from "../api/teams";
import {
  fetchMyChallengeNotifications,
  fetchMyPlayerSearchNotifications,
  respondChallengeRequest,
  respondPlayerSearchRequest,
  type ChallengeNotificationRequest,
  type PlayerSearchNotificationRequest,
} from "../api/social";
import {
  acceptFriendRequest,
  rejectFriendRequest,
} from "../api/friends";
import {
  markNotificationRead,
  type AppNotification,
} from "../api/notifications";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { subscribeSocketEvent } from "../services/socket";
import { useLocation, useNavigate } from "react-router-dom";
import {
  isPendingChampionshipInvite,
  isPendingChampionshipJoinRequest,
  isPendingJoinRequest,
  isPendingLeagueInvite,
} from "../lib/notificationDisplay";
import { describeNotification, type NotificationEntry } from "../lib/notificationRow";
import { loadSeenKeys } from "../lib/notificationSeen";
import { SkeletonTable } from "../components/Skeleton";

export default function NotificationsPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminView = location.pathname.startsWith("/admin");
  const bg = "bg-bg";
  const title = "text-primary";
  const muted = "text-secondary";
  const [incoming, setIncoming] = useState<PlayerSearchNotificationRequest[]>(
    [],
  );
  const [outcomes, setOutcomes] = useState<PlayerSearchNotificationRequest[]>(
    [],
  );
  const [challengeIncoming, setChallengeIncoming] = useState<
    ChallengeNotificationRequest[]
  >([]);
  const [challengeOutcomes, setChallengeOutcomes] = useState<
    ChallengeNotificationRequest[]
  >([]);
  const [teamPlayerIncoming, setTeamPlayerIncoming] = useState<
    TeamPlayerInvite[]
  >([]);
  const [teamPlayerOutcomes, setTeamPlayerOutcomes] = useState<
    TeamPlayerInvite[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const {
    isConnected,
    notifications,
    refreshNotifications,
    patchNotification,
    markLocalNotificationRead,
  } = useSocket();

  // The context only refreshes on socket events; a missed one would leave
  // answered invites with their buttons.
  useEffect(() => {
    refreshNotifications().catch(() => {});
  }, [refreshNotifications]);

  const loadExtras = useCallback(async () => {
    // Player-search, challenge and team-invite lists are player features.
    if (!user || isAdmin) {
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const [playerSearch, challenges, teamPlayer] = await Promise.all([
        fetchMyPlayerSearchNotifications(),
        fetchMyChallengeNotifications(),
        fetchMyTeamPlayerInviteNotifications(),
      ]);
      setIncoming(playerSearch.incoming);
      setOutcomes(playerSearch.outcomes);
      setChallengeIncoming(challenges.incoming);
      setChallengeOutcomes(challenges.outcomes);
      setTeamPlayerIncoming(teamPlayer.incoming);
      setTeamPlayerOutcomes(teamPlayer.outcomes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yüklənmədi");
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    void loadExtras();
  }, [loadExtras, notifications]);

  useEffect(() => {
    if (!user || !isConnected) return;
    return subscribeSocketEvent("social_requests_changed", () => {
      void loadExtras();
    });
  }, [user, isConnected, loadExtras]);

  const entries = useMemo<NotificationEntry[]>(() => {
    return [
      ...notifications.map((notification) => ({
        key: `social-${notification.id}`,
        at: Date.parse(notification.createdAt) || 0,
        kind: "social" as const,
        notification,
      })),
      ...incoming.map((request) => ({
        key: `player-in-${request.id}`,
        at: Date.parse(request.createdAt) || 0,
        kind: "player" as const,
        request,
        incoming: true,
      })),
      ...outcomes.map((request) => ({
        key: `player-out-${request.id}`,
        at: Date.parse(request.respondedAt || request.createdAt) || 0,
        kind: "player" as const,
        request,
        incoming: false,
      })),
      ...challengeIncoming.map((request) => ({
        key: `challenge-in-${request.id}`,
        at: Date.parse(request.createdAt) || 0,
        kind: "challenge" as const,
        request,
        incoming: true,
      })),
      ...challengeOutcomes.map((request) => ({
        key: `challenge-out-${request.id}`,
        at: Date.parse(request.respondedAt || request.createdAt) || 0,
        kind: "challenge" as const,
        request,
        incoming: false,
      })),
      ...teamPlayerIncoming.map((invite) => ({
        key: `team-in-${invite.id}`,
        at: Date.parse(invite.createdAt) || 0,
        kind: "team" as const,
        invite,
        incoming: true,
      })),
      ...teamPlayerOutcomes.map((invite) => ({
        key: `team-out-${invite.id}`,
        at: Date.parse(invite.respondedAt || invite.createdAt) || 0,
        kind: "team" as const,
        invite,
        incoming: false,
      })),
    ].sort((a, b) => b.at - a.at);
  }, [
    notifications,
    incoming,
    outcomes,
    challengeIncoming,
    challengeOutcomes,
    teamPlayerIncoming,
    teamPlayerOutcomes,
  ]);

  // Read again whenever the lists change: the bell menu marks entries as seen.
  const seenKeys = useMemo(
    () => (entries.length > 0 && user ? loadSeenKeys(user.id) : new Set<string>()),
    [entries, user],
  );

  const openEntry = (entry: NotificationEntry) => {
    if (entry.kind !== "social" || entry.notification.isRead) return;
    markLocalNotificationRead(entry.notification.id);
    void markNotificationRead(entry.notification.id).catch(() => {});
  };

  const respondExtra = (key: string, request: () => Promise<unknown>) => {
    setBusyKey(key);
    void request()
      .then(() => loadExtras())
      .catch((err) => alert(err instanceof Error ? err.message : "Əməliyyat alınmadı"))
      .finally(() => setBusyKey(null));
  };

  const respond = (entry: NotificationEntry, action: "accept" | "reject") => {
    if (entry.kind === "social") return void respondSocial(entry.notification, action);
    respondExtra(entry.key, () =>
      entry.kind === "player"
        ? respondPlayerSearchRequest(entry.request.id, action)
        : entry.kind === "challenge"
          ? respondChallengeRequest(entry.request.id, action)
          : respondTeamPlayerInvite(entry.invite.id, action),
    );
  };

  const respondSocial = async (
    notification: AppNotification,
    action: "accept" | "reject",
  ) => {
    if (!notification.entityId) return;
    const champPending = isPendingChampionshipInvite(notification);
    const leaguePending = isPendingLeagueInvite(notification);
    const joinPending = isPendingJoinRequest(notification) && isAdmin;
    const champJoinPending =
      isPendingChampionshipJoinRequest(notification) && isAdmin;
    setBusyKey(`social-${notification.id}`);
    try {
      if (champPending) {
        await respondChampionshipInvite(Number(notification.entityId), action);
        patchNotification(notification.id, {
          championshipInviteStatus: action === "accept" ? "ACCEPTED" : "REJECTED",
          isRead: true,
        });
      } else if (leaguePending) {
        await respondTeamInvite(Number(notification.entityId), action);
        patchNotification(notification.id, {
          leagueInviteStatus: action === "accept" ? "ACCEPTED" : "REJECTED",
          isRead: true,
        });
      } else if (joinPending) {
        await respondLeagueJoinRequest(Number(notification.entityId), action);
        patchNotification(notification.id, {
          joinRequestStatus: action === "accept" ? "ACCEPTED" : "REJECTED",
          isRead: true,
        });
      } else if (champJoinPending) {
        await respondChampionshipJoinRequest(
          Number(notification.entityId),
          action,
        );
        patchNotification(notification.id, {
          championshipJoinRequestStatus:
            action === "accept" ? "ACCEPTED" : "REJECTED",
          isRead: true,
        });
      } else {
        if (action === "accept") {
          await acceptFriendRequest(Number(notification.entityId));
        } else {
          await rejectFriendRequest(Number(notification.entityId));
        }
        patchNotification(notification.id, {
          friendRequestStatus: action === "accept" ? "ACCEPTED" : "REJECTED",
          isRead: true,
        });
      }
      if (!notification.isRead) markLocalNotificationRead(notification.id);
      await markNotificationRead(notification.id);
      await refreshNotifications();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Əməliyyat alınmadı");
    } finally {
      setBusyKey(null);
    }
  };

  if (!user) {
    return (
      <div className={`${bg} min-h-screen ${isAdminView ? "pt-8" : "pt-24"} text-center`}>
        <p className={`${muted} mb-4`}>Daxil ol</p>
        <Button onClick={() => navigate("/login")}>Giriş</Button>
      </div>
    );
  }

  return (
    <div
      className={`${isAdminView ? "" : bg} ${
        isAdminView ? "pb-8" : "min-h-screen pt-24 pb-20"
      }`}
    >
      <div className={`mx-auto px-4 sm:px-6 ${isAdminView ? "max-w-3xl" : "max-w-[700px]"}`}>
        <div className="mb-8">
          <h1
            className={
              isAdminView
                ? "font-display text-h2 text-primary"
                : `font-display text-h1 ${title}`
            }
          >
            Bildirişlər
          </h1>
          <p className={`${muted} text-sm mt-1`}>
            Bütün bildirişlər tarixə görə, ən yenilər üstdə
          </p>
        </div>

        {loading && entries.length === 0 ? (
          <SkeletonTable rows={6} />
        ) : error ? (
          <p className="text-danger text-center py-12">{error}</p>
        ) : entries.length === 0 ? (
          <div className={"rounded-lg border border-default bg-surface-1"}>
            <EmptyState icon={<Bell />} title="Bildiriş yoxdur" text="Dəvət, sorğu və mesajların burada görünəcək." />
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => {
              const row = describeNotification(entry, isAdmin);
              const search = entry.kind === "player" ? entry.request.playerSearch : null;
              return (
                <NotificationRow
                  key={entry.key}
                  row={row}
                  unread={entry.kind === "social" ? !entry.notification.isRead : !seenKeys.has(entry.key)}
                  busy={busyKey === entry.key}
                  onOpen={() => openEntry(entry)}
                  onRespond={(action) => respond(entry, action)}
                  className={`rounded-lg border bg-surface-1 p-4 ${row.pending ? "border-brand/30" : "border-default"} ${row.link ? "hover-card" : ""}`}
                  meta={
                    search?.venue ? (
                      <p className="mt-2 flex flex-wrap gap-3 text-xs text-tertiary">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} />
                          {search.venue}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(search.scheduledAt).toLocaleString()}
                        </span>
                      </p>
                    ) : null
                  }
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
