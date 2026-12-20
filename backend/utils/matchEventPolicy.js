export const EVENT_ERRORS = {
  PLAYER_NOT_IN_TEAM: "Oyunçu seçilmiş komandanın heyətində deyil",
  ASSIST_SELF: "Oyunçu öz qoluna asist edə bilməz",
  SUB_REQUIRED: "Dəyişiklik üçün daxil olan və çıxan oyunçu seçilməlidir",
  SUB_SAME_PLAYER: "Daxil olan və çıxan oyunçu eyni ola bilməz",
  PLAYER_SENT_OFF: "Qırmızı kart alan oyunçu sonrakı hadisədə iştirak edə bilməz",
  ALREADY_SENT_OFF: "Oyunçu artıq qırmızı kart alıb",
  RED_BEFORE_EVENTS:
    "Oyunçunun bu dəqiqədən sonra hadisəsi var, qırmızı kart ondan əvvəl ola bilməz",
};

const PLAYER_FIELDS = [
  "playerId",
  "assistPlayerId",
  "playerInId",
  "playerOutId",
];

export const eventPlayerIds = (event) => [
  ...new Set(PLAYER_FIELDS.map((field) => event[field]).filter(Boolean)),
];

/**
 * Keeps only the player fields that belong to the event type, so a card can't
 * carry an assist and a goal can't carry substitution players.
 */
export function normalizeEventPlayers(type, ids) {
  const none = {
    playerId: null,
    assistPlayerId: null,
    playerInId: null,
    playerOutId: null,
  };
  switch (type) {
    case "GOAL":
      return {
        ...none,
        playerId: ids.playerId ?? null,
        assistPlayerId: ids.assistPlayerId ?? null,
      };
    case "SUBSTITUTION":
      return {
        ...none,
        playerInId: ids.playerInId ?? null,
        playerOutId: ids.playerOutId ?? null,
      };
    default:
      return { ...none, playerId: ids.playerId ?? null };
  }
}

/** Timeline order is (minute, id); an event without an id is the newest one. */
const happensAfter = (a, b) =>
  a.minute !== b.minute
    ? a.minute > b.minute
    : (a.id ?? Infinity) > (b.id ?? Infinity);

/** Returns an error message, or null when the event is valid. */
export function checkEventPlayers({ event, players, otherEvents }) {
  if (
    event.type === "GOAL" &&
    event.assistPlayerId &&
    event.assistPlayerId === event.playerId
  ) {
    return EVENT_ERRORS.ASSIST_SELF;
  }
  if (event.type === "SUBSTITUTION") {
    if (!event.playerInId || !event.playerOutId) return EVENT_ERRORS.SUB_REQUIRED;
    if (event.playerInId === event.playerOutId) return EVENT_ERRORS.SUB_SAME_PLAYER;
  }

  const ids = eventPlayerIds(event);
  const teamByPlayer = new Map(players.map((p) => [p.id, p.teamId]));
  if (ids.some((id) => !event.teamId || teamByPlayer.get(id) !== event.teamId)) {
    return EVENT_ERRORS.PLAYER_NOT_IN_TEAM;
  }

  for (const other of otherEvents) {
    if (other.type === "RED_CARD" && ids.includes(other.playerId)) {
      if (event.type === "RED_CARD") return EVENT_ERRORS.ALREADY_SENT_OFF;
      if (happensAfter(event, other)) return EVENT_ERRORS.PLAYER_SENT_OFF;
    }
    if (
      event.type === "RED_CARD" &&
      eventPlayerIds(other).includes(event.playerId) &&
      happensAfter(other, event)
    ) {
      return EVENT_ERRORS.RED_BEFORE_EVENTS;
    }
  }
  return null;
}
