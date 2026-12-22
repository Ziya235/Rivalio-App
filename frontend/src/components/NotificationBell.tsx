import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { NotificationRow } from "./NotificationRow";
import { subscribeSocketEvent } from "../services/socket";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { acceptFriendRequest, rejectFriendRequest } from "../api/friends";
import {
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from "../api/notifications";
import { respondChampionshipInvite, respondChampionshipJoinRequest } from "../api/championships";
import {
  fetchMyTeamPlayerInviteNotifications,
  respondLeagueJoinRequest,
  respondTeamInvite,
  respondTeamPlayerInvite,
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
  isPendingChampionshipInvite,
  isPendingChampionshipJoinRequest,
  isPendingJoinRequest,
  isPendingLeagueInvite,
} from "../lib/notificationDisplay";
import { describeNotification, type NotificationEntry } from "../lib/notificationRow";
import { loadSeenKeys, saveSeenKeys } from "../lib/notificationSeen";

type NotificationBellProps = {
};

export default function NotificationBell({
}: NotificationBellProps) {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const {
    isConnected,
    notifications,
    unreadCount,
    refreshNotifications,
    markLocalNotificationRead,
    markAllLocalNotificationsRead,
    patchNotification,
  } = useSocket();
  const [open, setOpen] = useState(false);
  // Opening the menu marks everything as read; this remembers what was new at that moment.
  const [freshKeys, setFreshKeys] = useState<Set<string>>(new Set());
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [seenKeys, setSeenKeys] = useState<Set<string>>(() =>
    user ? loadSeenKeys(user.id) : new Set(),
  );
  const [playerIncoming, setPlayerIncoming] = useState<
    PlayerSearchNotificationRequest[]
  >([]);
  const [playerOutcomes, setPlayerOutcomes] = useState<
    PlayerSearchNotificationRequest[]
  >([]);
  const [challengeIncoming, setChallengeIncoming] = useState<
    ChallengeNotificationRequest[]
  >([]);
  const [challengeOutcomes, setChallengeOutcomes] = useState<
    ChallengeNotificationRequest[]
  >([]);
  const [teamIncoming, setTeamIncoming] = useState<TeamPlayerInvite[]>([]);
  const [teamOutcomes, setTeamOutcomes] = useState<TeamPlayerInvite[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  const iconButton = "text-secondary hover:text-primary hover:bg-surface-2";
  const panel = "bg-surface-1 border-default";
  const strongText = "text-primary";
  const mutedText = "text-secondary";

  const loadExtraNotifications = useCallback(async () => {
    // Player-search, challenge and team-invite lists are player features.
    if (isAdmin) return;
    try {
      const [playerSearch, challenges, teamInvites] = await Promise.all([
        fetchMyPlayerSearchNotifications(),
        fetchMyChallengeNotifications(),
        fetchMyTeamPlayerInviteNotifications(),
      ]);
      setPlayerIncoming(playerSearch.incoming);
      setPlayerOutcomes(playerSearch.outcomes);
      setChallengeIncoming(challenges.incoming);
      setChallengeOutcomes(challenges.outcomes);
      setTeamIncoming(teamInvites.incoming);
      setTeamOutcomes(teamInvites.outcomes);
    } catch {
      // Keep previously loaded extra notifications if a refresh fails.
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!user) {
      setSeenKeys(new Set());
      return;
    }
    setSeenKeys(loadSeenKeys(user.id));
  }, [user]);

  useEffect(() => {
    void loadExtraNotifications();
    const onFocus = () => {
      void loadExtraNotifications();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadExtraNotifications]);

  useEffect(() => {
    if (!user || !isConnected) return;
    return subscribeSocketEvent("social_requests_changed", () => {
      void loadExtraNotifications();
    });
  }, [user, isConnected, loadExtraNotifications]);

  useEffect(() => {
    if (!open) return;
    void (async () => {
      await markAllNotificationsRead();
      await refreshNotifications();
      await loadExtraNotifications();
    })();
  }, [open, refreshNotifications, loadExtraNotifications]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const extraKeys = useMemo(
    () => [
      ...playerIncoming.map((request) => `player-in-${request.id}`),
      ...playerOutcomes.map((request) => `player-out-${request.id}`),
      ...challengeIncoming.map((request) => `challenge-in-${request.id}`),
      ...challengeOutcomes.map((request) => `challenge-out-${request.id}`),
      ...teamIncoming.map((invite) => `team-in-${invite.id}`),
      ...teamOutcomes.map((invite) => `team-out-${invite.id}`),
    ],
    [
      playerIncoming,
      playerOutcomes,
      challengeIncoming,
      challengeOutcomes,
      teamIncoming,
      teamOutcomes,
    ],
  );

  useEffect(() => {
    if (!open || !user || extraKeys.length === 0) return;
    setSeenKeys((prev) => {
      const missing = extraKeys.filter((key) => !prev.has(key));
      if (missing.length === 0) return prev;
      const next = new Set(prev);
      missing.forEach((key) => next.add(key));
      saveSeenKeys(user.id, next);
      return next;
    });
  }, [open, user, extraKeys]);

  const extraUnread = extraKeys.filter((key) => !seenKeys.has(key)).length;
  const totalUnread = unreadCount + extraUnread;
  const hasItems =
    notifications.length > 0 ||
    playerIncoming.length > 0 ||
    playerOutcomes.length > 0 ||
    challengeIncoming.length > 0 ||
    challengeOutcomes.length > 0 ||
    teamIncoming.length > 0 ||
    teamOutcomes.length > 0;

  const handleRead = async (notification: AppNotification) => {
    if (notification.isRead) return;
    markLocalNotificationRead(notification.id);
    await markNotificationRead(notification.id);
  };

  const handleAccept = async (notification: AppNotification) => {
    if (!notification.entityId) return;
    setBusyKey(`social-${notification.id}`);
    try {
      await acceptFriendRequest(Number(notification.entityId));
      patchNotification(notification.id, {
        friendRequestStatus: "ACCEPTED",
        isRead: true,
      });
      if (!notification.isRead) {
        markLocalNotificationRead(notification.id);
      }
      await refreshNotifications();
    } finally {
      setBusyKey(null);
    }
  };

  const handleReject = async (notification: AppNotification) => {
    if (!notification.entityId) return;
    setBusyKey(`social-${notification.id}`);
    try {
      await rejectFriendRequest(Number(notification.entityId));
      patchNotification(notification.id, {
        friendRequestStatus: "REJECTED",
        isRead: true,
      });
      if (!notification.isRead) {
        markLocalNotificationRead(notification.id);
      }
      await refreshNotifications();
    } finally {
      setBusyKey(null);
    }
  };

  const handleChampionshipRespond = async (
    notification: AppNotification,
    action: "accept" | "reject",
  ) => {
    if (!notification.entityId) return;
    setBusyKey(`social-${notification.id}`);
    try {
      await respondChampionshipInvite(Number(notification.entityId), action);
      patchNotification(notification.id, {
        championshipInviteStatus: action === "accept" ? "ACCEPTED" : "REJECTED",
        isRead: true,
      });
      if (!notification.isRead) {
        markLocalNotificationRead(notification.id);
      }
      await refreshNotifications();
    } finally {
      setBusyKey(null);
    }
  };

  const handleLeagueInviteRespond = async (
    notification: AppNotification,
    action: "accept" | "reject",
  ) => {
    if (!notification.entityId) return;
    setBusyKey(`social-${notification.id}`);
    try {
      await respondTeamInvite(Number(notification.entityId), action);
      patchNotification(notification.id, {
        leagueInviteStatus: action === "accept" ? "ACCEPTED" : "REJECTED",
        isRead: true,
      });
      if (!notification.isRead) {
        markLocalNotificationRead(notification.id);
      }
      await refreshNotifications();
    } finally {
      setBusyKey(null);
    }
  };

  const handleJoinRequestRespond = async (
    notification: AppNotification,
    action: "accept" | "reject",
  ) => {
    if (!notification.entityId) return;
    setBusyKey(`social-${notification.id}`);
    try {
      await respondLeagueJoinRequest(Number(notification.entityId), action);
      patchNotification(notification.id, {
        joinRequestStatus: action === "accept" ? "ACCEPTED" : "REJECTED",
        isRead: true,
      });
      if (!notification.isRead) {
        markLocalNotificationRead(notification.id);
      }
      await refreshNotifications();
    } finally {
      setBusyKey(null);
    }
  };

  const handleChampionshipJoinRespond = async (
    notification: AppNotification,
    action: "accept" | "reject",
  ) => {
    if (!notification.entityId) return;
    setBusyKey(`social-${notification.id}`);
    try {
      await respondChampionshipJoinRequest(Number(notification.entityId), action);
      patchNotification(notification.id, {
        championshipJoinRequestStatus:
          action === "accept" ? "ACCEPTED" : "REJECTED",
        isRead: true,
      });
      if (!notification.isRead) {
        markLocalNotificationRead(notification.id);
      }
      await refreshNotifications();
    } finally {
      setBusyKey(null);
    }
  };

  const handlePlayerRespond = async (
    request: PlayerSearchNotificationRequest,
    action: "accept" | "reject",
  ) => {
    setBusyKey(`player-in-${request.id}`);
    try {
      await respondPlayerSearchRequest(request.id, action);
      await loadExtraNotifications();
    } finally {
      setBusyKey(null);
    }
  };

  const handleChallengeRespond = async (
    request: ChallengeNotificationRequest,
    action: "accept" | "reject",
  ) => {
    setBusyKey(`challenge-in-${request.id}`);
    try {
      await respondChallengeRequest(request.id, action);
      await loadExtraNotifications();
    } finally {
      setBusyKey(null);
    }
  };

  const handleTeamPlayerRespond = async (
    invite: TeamPlayerInvite,
    action: "accept" | "reject",
  ) => {
    setBusyKey(`team-in-${invite.id}`);
    try {
      await respondTeamPlayerInvite(invite.id, action);
      await loadExtraNotifications();
    } finally {
      setBusyKey(null);
    }
  };

  const respond = (entry: NotificationEntry, action: "accept" | "reject") => {
    if (entry.kind === "player") return void handlePlayerRespond(entry.request, action);
    if (entry.kind === "challenge") return void handleChallengeRespond(entry.request, action);
    if (entry.kind === "team") return void handleTeamPlayerRespond(entry.invite, action);
    const { notification } = entry;
    if (isPendingChampionshipInvite(notification)) return void handleChampionshipRespond(notification, action);
    if (isPendingLeagueInvite(notification)) return void handleLeagueInviteRespond(notification, action);
    if (isAdmin && isPendingJoinRequest(notification)) return void handleJoinRequestRespond(notification, action);
    if (isAdmin && isPendingChampionshipJoinRequest(notification)) {
      return void handleChampionshipJoinRespond(notification, action);
    }
    if (action === "accept") void handleAccept(notification);
    else void handleReject(notification);
  };

  const entries: NotificationEntry[] = [
    ...notifications.map((notification) => ({
      key: `social-${notification.id}`,
      at: Date.parse(notification.createdAt) || 0,
      kind: "social" as const,
      notification,
    })),
    ...playerIncoming.map((request) => ({
      key: `player-in-${request.id}`,
      at: Date.parse(request.createdAt) || 0,
      kind: "player" as const,
      request,
      incoming: true,
    })),
    ...playerOutcomes.map((request) => ({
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
    ...teamIncoming.map((invite) => ({
      key: `team-in-${invite.id}`,
      at: Date.parse(invite.createdAt) || 0,
      kind: "team" as const,
      invite,
      incoming: true,
    })),
    ...teamOutcomes.map((invite) => ({
      key: `team-out-${invite.id}`,
      at: Date.parse(invite.respondedAt || invite.createdAt) || 0,
      kind: "team" as const,
      invite,
      incoming: false,
    })),
  ].sort((a, b) => b.at - a.at);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => {
          if (!open) {
            setFreshKeys(
              new Set([
                ...notifications.filter((item) => !item.isRead).map((item) => `social-${item.id}`),
                ...extraKeys.filter((key) => !seenKeys.has(key)),
              ]),
            );
            markAllLocalNotificationsRead();
            if (user) {
              setSeenKeys((prev) => {
                const next = new Set(prev);
                extraKeys.forEach((key) => next.add(key));
                saveSeenKeys(user.id, next);
                return next;
              });
            }
          }
          setOpen(!open);
        }}
        className={`relative flex h-9 w-9 items-center justify-center rounded-md transition-colors ${iconButton}`}
        aria-expanded={open}
        aria-label="Bildirişlər"
      >
        <Bell size={18} />
        {totalUnread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-on-brand text-xs font-bold flex items-center justify-center">
            {totalUnread > 99 ? "99+" : totalUnread}
          </span>
        )}
      </button>

      {open && (
        <div
          className={`fixed inset-x-3 top-[68px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[360px] rounded-lg border shadow-overlay overflow-hidden z-50 ${panel}`}
        >
          <div
            className="flex items-center px-4 py-3 border-b border-default"
          >
            <p className={`text-sm font-semibold ${strongText}`}>Bildirişlər</p>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {!hasItems ? (
              <p className={`px-4 py-8 text-center text-sm ${mutedText}`}>
                Bildiriş yoxdur
              </p>
            ) : (
              entries.map((entry) => {
                const row = describeNotification(entry, isAdmin);
                return (
                  <NotificationRow
                    key={entry.key}
                    row={row}
                    unread={freshKeys.has(entry.key)}
                    busy={busyKey === entry.key}
                    onOpen={() => {
                      if (entry.kind === "social") void handleRead(entry.notification);
                      setOpen(false);
                    }}
                    onRespond={(action) => respond(entry, action)}
                    className={`border-b border-default px-4 py-3 last:border-b-0 ${row.link ? "hover:bg-bg" : ""}`}
                  />
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate(isAdmin ? "/admin/notifications" : "/notifications");
            }}
            className="w-full px-4 py-3 text-xs font-medium border-t border-default text-secondary hover:bg-surface-2"
          >
            Bütün bildirişlərə bax
          </button>
        </div>
      )}
    </div>
  );
}
