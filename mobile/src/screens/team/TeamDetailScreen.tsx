import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { errorMessage } from "../../api/errors";
import { usersApi } from "../../api/people";
import { teamsApi } from "../../api/teams";
import { BottomSheet } from "../../components/BottomSheet";
import { confirm } from "../../components/fields";
import { ScrollScreen } from "../../components/Screen";
import { ErrorState, LoadingView } from "../../components/states";
import { Avatar, Button, IconTile, Meta, Muted, Pill, Row, SectionTitle, Stat, TeamCrest, TextField, Title, type IconName } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useDebouncedValue } from "../../hooks/timers";
import { invalidateQueries, useQuery } from "../../hooks/useQuery";
import type { RootScreenProps } from "../../navigation/types";
import { cardShadow, ff, font, radius, spacing } from "../../theme";
import { makeStyles, useTheme } from "../../theme/ThemeContext";
import type { UserSearchHit } from "../../types/player";
import { fullName } from "../../utils/format";
import type { Visibility } from "../../types/common";
import { championshipPhase, leaguePhase, PHASE_LABEL, PHASE_TONE, visibilityLabel, type CompetitionPhase } from "../../utils/status";

export function TeamDetailScreen({ route, navigation }: RootScreenProps<"TeamDetail">) {
  const { teamId } = route.params;
  const { user, isAdmin } = useAuth();
  const { c } = useTheme();
  const styles = useStyles();
  const toast = useToast();
  const [inviteOpen, setInviteOpen] = useState(false);
  const { data: team, error, loading, refreshing, refresh, reload } = useQuery(`team:${teamId}`, () => teamsApi.get(teamId));

  useEffect(() => {
    if (team) navigation.setOptions({ title: team.name });
  }, [navigation, team]);

  if (loading) return <LoadingView />;
  if (error || !team) return <ErrorState error={error} onRetry={refresh} />;

  const isCaptain = user?.id === team.captainId;

  const removePlayer = async (playerId: number, name: string) => {
    const ok = await confirm({ title: `${name} silinsin?`, confirmLabel: "Sil", destructive: true });
    if (!ok) return;
    try {
      await teamsApi.removePlayer(teamId, playerId);
      toast.success("Oyunçu silindi");
      invalidateQueries("teams:");
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const openCompetition = (kind: "league" | "championship", id: number) => {
    if (kind === "league") {
      navigation.navigate(isAdmin ? "AdminLeagueDetail" : "LeagueDetail", { leagueId: id });
    } else if (isAdmin) {
      navigation.navigate("AdminChampionship", { championshipId: id });
    } else {
      navigation.navigate("ChampionshipDetail", { championshipId: id });
    }
  };

  return (
    <ScrollScreen refreshing={refreshing} onRefresh={refresh}>
      <View style={styles.header}>
        <TeamCrest name={team.name} logo={team.logo} size={80} />
        <Title size={34} style={{ textAlign: "center" }}>
          {team.name}
        </Title>
        <View style={styles.metaRow}>
          {team.city ? <Meta icon="location-outline" text={team.city} /> : null}
          <Meta icon="people-outline" text={`${team.players.length} oyunçu`} />
          {team.captain ? (
            <Text style={styles.metaText}>
              Kapitan: <Text style={styles.captain}>@{team.captain.username}</Text>
            </Text>
          ) : null}
        </View>
        {team.description ? <Text style={styles.desc}>{team.description}</Text> : null}
      </View>

      <Row style={{ marginTop: spacing.lg }}>
        <Stat label="Oyun" value={team.leagueStats.matchesPlayed} />
        <Stat label="Qol" value={team.leagueStats.goals} accent />
        <Stat label="Asist" value={team.leagueStats.assists} />
      </Row>
      <Muted style={{ marginTop: spacing.sm, textAlign: "center", fontSize: 12 }}>Bütün liqalar və çempionatlar üzrə statistika</Muted>

      {team.leagueMemberships.length > 0 ? (
        <CompetitionSection
          title="Liqalar"
          items={team.leagueMemberships.map(({ league }) => ({
            id: league.id,
            name: league.name,
            visibility: league.visibility,
            phase: leaguePhase(league.status),
          }))}
          icon="trophy-outline"
          onOpen={(id) => openCompetition("league", id)}
        />
      ) : null}

      {team.championshipTeams.length > 0 ? (
        <CompetitionSection
          title="Çempionatlar"
          items={team.championshipTeams.map(({ championship }) => ({
            id: championship.id,
            name: championship.name,
            visibility: championship.visibility,
            phase: championshipPhase(championship.status),
          }))}
          icon="medal-outline"
          onOpen={(id) => openCompetition("championship", id)}
        />
      ) : null}

      {isCaptain ? (
        <View style={styles.inviteCard}>
          <Text style={styles.inviteTitle}>Oyunçuya komanda dəvəti göndər</Text>
          <Muted>İstifadəçi adı ilə oyunçu tapın və komandaya dəvət edin.</Muted>
          <Button title="Dəvət göndər" icon="send" size="sm" onPress={() => setInviteOpen(true)} fullWidth />
        </View>
      ) : null}

      <SectionTitle count={team.players.length}>Heyət</SectionTitle>
      <View style={styles.roster}>
        {team.players.map((p, index) => {
          const name = `${p.firstName} ${p.lastName}`.trim();
          const captain = p.userId === team.captainId;
          return (
            <View key={p.id} style={[styles.player, index > 0 && styles.playerBorder]}>
              <Pressable
                style={styles.playerMain}
                // Admins cannot open player profiles (the API answers 403), so the row is read-only for them.
                onPress={isAdmin ? undefined : () => navigation.navigate("PlayerProfile", { playerId: p.id })}
                disabled={isAdmin}
                accessibilityRole={isAdmin ? undefined : "button"}
                accessibilityLabel={isAdmin ? name : `${name} profili`}
              >
                <Avatar uri={p.photo ?? p.user?.image} name={name} size={40} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.playerName} numberOfLines={1}>
                    {name}
                  </Text>
                  <Text style={styles.playerSub}>{p.user?.username ? `@${p.user.username}` : "—"}</Text>
                </View>
                {captain ? <Pill label="Kapitan" tone="lime" /> : null}
              </Pressable>
              {isCaptain && !captain ? (
                <Pressable
                  onPress={() => void removePlayer(p.id, name)}
                  accessibilityRole="button"
                  accessibilityLabel={`${name} oyunçusunu sil`}
                  hitSlop={10}
                  style={styles.remove}
                >
                  <Ionicons name="trash-outline" size={18} color={c.red} />
                </Pressable>
              ) : null}
            </View>
          );
        })}
      </View>

      <InvitePlayerSheet visible={inviteOpen} teamId={teamId} onClose={() => setInviteOpen(false)} />
    </ScrollScreen>
  );
}

const COLLAPSED_COUNT = 3;

type CompetitionItem = { id: number; name: string; visibility: Visibility; phase: CompetitionPhase };

/**
 * A team's leagues or championships as a vertical list (a long horizontal chip
 * row was hard to scan). Shows the first few and expands on demand.
 */
function CompetitionSection({
  title,
  items,
  icon,
  onOpen,
}: {
  title: string;
  items: CompetitionItem[];
  icon: IconName;
  onOpen: (id: number) => void;
}) {
  const { c } = useTheme();
  const styles = useStyles();
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, COLLAPSED_COUNT);
  const hidden = items.length - COLLAPSED_COUNT;

  return (
    <>
      <SectionTitle count={items.length}>{title}</SectionTitle>
      <View style={styles.list}>
        {visible.map((item, index) => (
          <Pressable
            key={item.id}
            onPress={() => onOpen(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${visibilityLabel(item.visibility)}, ${PHASE_LABEL[item.phase]}`}
            style={({ pressed }) => [styles.compRow, index > 0 && styles.playerBorder, pressed && { opacity: 0.7 }]}
          >
            <IconTile icon={icon} tone={PHASE_TONE[item.phase]} size={36} />
            <View style={styles.compBody}>
              <Text style={styles.compName} numberOfLines={1}>
                {item.name}
              </Text>
              <View style={styles.compPills}>
                <Pill
                  label={visibilityLabel(item.visibility)}
                  tone={item.visibility === "PUBLIC" ? "blue" : "violet"}
                  icon={item.visibility === "PUBLIC" ? "globe-outline" : "lock-closed"}
                />
                <Pill label={PHASE_LABEL[item.phase]} tone={PHASE_TONE[item.phase]} />
              </View>
            </View>
            <Ionicons name="chevron-forward" size={17} color={c.textFaint} />
          </Pressable>
        ))}
        {hidden > 0 ? (
          <Pressable
            onPress={() => setExpanded((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            style={[styles.more, styles.playerBorder]}
          >
            <Text style={styles.moreText}>{expanded ? "Daha az göstər" : `Hamısını göstər (${items.length})`}</Text>
            <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={15} color={c.brandInk} />
          </Pressable>
        ) : null}
      </View>
    </>
  );
}

/** Captain invites a user by username; suggestions come from GET /api/users/search. */
function InvitePlayerSheet({ visible, teamId, onClose }: { visible: boolean; teamId: number; onClose: () => void }) {
  const toast = useToast();
  const { c } = useTheme();
  const styles = useStyles();
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [hits, setHits] = useState<UserSearchHit[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounced = useDebouncedValue(username, 350);

  useEffect(() => {
    if (!visible) return;
    setUsername("");
    setMessage("");
    setHits([]);
    setError(null);
  }, [visible]);

  useEffect(() => {
    const q = debounced.trim();
    if (!visible || q.length < 2) {
      setHits([]);
      return;
    }
    const controller = new AbortController();
    usersApi
      .search(q, controller.signal)
      .then(setHits)
      .catch(() => setHits([]));
    return () => controller.abort();
  }, [debounced, visible]);

  const submit = async () => {
    const value = username.trim().replace(/^@/, "").toLowerCase();
    if (!value) {
      setError("İstifadəçi adını yazın");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await teamsApi.invitePlayer(teamId, { username: value, message: message.trim() || undefined });
      toast.success("Oyunçuya komanda dəvəti göndərildi");
      onClose();
    } catch (err) {
      setError(errorMessage(err, "Dəvət göndərilmədi"));
    } finally {
      setBusy(false);
    }
  };

  const exact = hits.some((h) => h.username === username.trim().toLowerCase());

  return (
    <BottomSheet
      visible={visible}
      title="Oyunçuya komanda dəvəti"
      onClose={onClose}
      busy={busy}
      footer={<Button title="Dəvət göndər" icon="send" loading={busy} onPress={() => void submit()} style={{ flex: 1 }} />}
    >
      <TextField
        label="İstifadəçi adı"
        icon="at"
        value={username}
        onChangeText={setUsername}
        placeholder="username"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {!exact && hits.length > 0 ? (
        <View style={styles.hits}>
          {hits.slice(0, 5).map((hit, i) => (
            <Pressable
              key={hit.id}
              style={[styles.hit, i > 0 && styles.playerBorder]}
              onPress={() => setUsername(hit.username)}
              accessibilityRole="button"
              accessibilityLabel={`${fullName(hit)} seç`}
            >
              <Avatar uri={hit.image} name={fullName(hit)} size={32} />
              <View style={{ flex: 1 }}>
                <Text style={styles.playerName}>{fullName(hit)}</Text>
                <Text style={styles.playerSub}>
                  @{hit.username}
                  {hit.teamName ? ` · ${hit.teamName}` : ""}
                </Text>
              </View>
              <Ionicons name="add-circle-outline" size={20} color={c.brandInk} />
            </Pressable>
          ))}
        </View>
      ) : null}
      <TextField label="Dəvət mesajı" value={message} onChangeText={setMessage} placeholder="Komandamıza qoşulmaq istəyirsən?" />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </BottomSheet>
  );
}

const useStyles = makeStyles((c) => ({
  header: { alignItems: "center", gap: 10, paddingTop: spacing.sm },
  metaRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 14, rowGap: 6 },
  metaText: { fontSize: 12.5, fontFamily: ff.regular, color: c.textMuted },
  captain: { fontFamily: ff.bold, color: c.brandInk },
  desc: { fontSize: font.sm, fontFamily: ff.regular, color: c.text, textAlign: "center", lineHeight: 19 },
  list: {
    borderRadius: radius.lg,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 14,
    ...cardShadow(c),
  },
  compRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  compBody: { flex: 1, gap: 6 },
  compName: { fontSize: 14, fontFamily: ff.bold, color: c.ink },
  compPills: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 },
  more: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, height: 46 },
  moreText: { fontFamily: ff.semibold, fontSize: 13, color: c.brandInk },
  inviteCard: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    gap: 10,
    borderRadius: radius.lg,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.border,
    ...cardShadow(c),
  },
  inviteTitle: { fontFamily: ff.bold, fontSize: 14, color: c.ink },
  roster: {
    borderRadius: radius.lg,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 14,
    ...cardShadow(c),
  },
  player: { flexDirection: "row", alignItems: "center", minHeight: 62 },
  playerBorder: { borderTopWidth: 1, borderTopColor: c.border },
  playerMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm },
  playerName: { fontSize: 14, fontFamily: ff.bold, color: c.ink, flexShrink: 1 },
  playerSub: { fontSize: 12, fontFamily: ff.regular, color: c.textFaint, marginTop: 1 },
  remove: { width: 40, height: 44, alignItems: "flex-end", justifyContent: "center" },
  hits: { borderWidth: 1, borderColor: c.border, borderRadius: radius.md, marginBottom: spacing.md, overflow: "hidden", paddingHorizontal: 10 },
  hit: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingVertical: 8, minHeight: 50 },
  error: { color: c.red, fontFamily: ff.semibold },
}));
