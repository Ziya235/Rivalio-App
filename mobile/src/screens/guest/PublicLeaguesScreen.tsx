import { FlatList, RefreshControl, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { leaguesApi } from "../../api/leagues";
import { Screen, useRefreshTint } from "../../components/Screen";
import { EmptyState, ErrorState, SkeletonList } from "../../components/states";
import { GuestMenuButton, ThemeToggleButton, TopBar } from "../../components/TopBar";
import { Button, Card, IconTile, Pill, Row, TeamCrest, Title } from "../../components/ui";
import { useQuery } from "../../hooks/useQuery";
import type { RootScreenProps } from "../../navigation/types";
import { ff, font, spacing } from "../../theme";
import { makeStyles, useTheme } from "../../theme/ThemeContext";
import { leaguePhase, PHASE_LABEL, PHASE_TONE } from "../../utils/status";

/** Public leagues for signed-out visitors (web /leagues). */
export function PublicLeaguesScreen({ navigation }: RootScreenProps<"PublicLeagues">) {
  const { c } = useTheme();
  const styles = useStyles();
  const refreshTint = useRefreshTint();
  const query = useQuery("leagues:public", () => leaguesApi.list());
  const leagues = (query.data ?? []).filter((l) => l.visibility === "PUBLIC");

  return (
    <Screen>
      <TopBar
        logo
        right={
          <>
            <ThemeToggleButton />
            <GuestMenuButton current="PublicLeagues" />
          </>
        }
      />
      <FlatList
        data={query.error ? [] : leagues}
        keyExtractor={(l) => String(l.id)}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        refreshControl={<RefreshControl refreshing={query.refreshing} onRefresh={query.refresh} {...refreshTint} />}
        ListHeaderComponent={
          <View style={styles.head}>
            <Title size={40}>Liqalar</Title>
            <Text style={styles.lead}>Hamıya açıq futbol liqaları: cədvəl, oyunlar və nəticələr. Liqaya qoşulmaq üçün daxil olun.</Text>
            <Button title="Daxil ol" size="sm" variant="soft" onPress={() => navigation.navigate("Login")} style={{ alignSelf: "flex-start" }} />
          </View>
        }
        ListEmptyComponent={
          query.loading ? (
            <SkeletonList />
          ) : query.error ? (
            <ErrorState error={query.error} onRetry={query.refresh} />
          ) : (
            <EmptyState icon="trophy-outline" title="Hələ açıq liqa yoxdur" />
          )
        }
        renderItem={({ item }) => {
          const phase = leaguePhase(item.status);
          return (
            <Card onPress={() => navigation.navigate("LeagueDetail", { leagueId: item.id })} accessibilityLabel={item.name}>
              <Row gap={spacing.md}>
                {item.logo ? <TeamCrest name={item.name} logo={item.logo} size={42} /> : <IconTile icon="trophy-outline" tone={PHASE_TONE[phase]} size={42} />}
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Row gap={8}>
                    <Pill label={PHASE_LABEL[phase]} tone={PHASE_TONE[phase]} />
                    <Text style={styles.meta}>
                      {item._count?.teams ?? 0} komanda{item.season ? ` · ${item.season}` : ""}
                    </Text>
                  </Row>
                </View>
                <Ionicons name="chevron-forward" size={17} color={c.textFaint} />
              </Row>
            </Card>
          );
        }}
      />
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  list: { padding: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xxl * 2, flexGrow: 1 },
  head: { gap: spacing.md, marginBottom: spacing.lg },
  lead: { fontFamily: ff.regular, fontSize: 13.5, lineHeight: 20, color: c.textMuted },
  name: { fontSize: font.md, fontFamily: ff.bold, color: c.ink },
  meta: { fontSize: 12, fontFamily: ff.regular, color: c.textMuted },
}));
