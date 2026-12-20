import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MapPin, Users, UserPlus, Trophy } from "lucide-react";
import { Avatar, Badge, Button, Input } from "../components/ui";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { TeamCrest } from "../components/TeamCrest";
import {
  fetchTeam,
  invitePlayerToTeam,
  removeTeamPlayer,
  type TeamDetail,
} from "../api/teams";
import { useAuth } from "../context/AuthContext";
import { userFacingChampLabel } from "../lib/championshipUi";
import { SkeletonPage } from "../components/Skeleton";
import { VisibilityBadge } from "../components/CompetitionBadges";

export default function TeamDetailPage() {
  const navigate = useNavigate();
  const { teamId: teamIdParam } = useParams<{ teamId: string }>();
  const teamId = Number(teamIdParam);
  const { user } = useAuth();

  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!Number.isInteger(teamId) || teamId <= 0) {
      setError("Yanlış komanda");
      setLoading(false);
      return;
    }
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTeam(teamId);
      setTeam(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yüklənmədi");
    } finally {
      setLoading(false);
    }
  }, [teamId, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const isCaptain = user && team && team.captainId === user.id;

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setFormError("İstifadəçi adını yaz");
      return;
    }
    setAdding(true);
    setFormError(null);
    setFormSuccess(null);
    try {
      await invitePlayerToTeam(teamId, {
        username: username.trim().toLowerCase(),
        message: message.trim() || undefined,
      });
      setUsername("");
      setMessage("");
      setFormSuccess("Oyunçuya komanda dəvəti göndərildi");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Dəvət göndərilmədi");
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (playerId: number, name: string) => {
    if (!window.confirm(`${name} silinsin?`)) return;
    try {
      await removeTeamPlayer(teamId, playerId);
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Silinmədi");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen pt-24 text-center bg-bg">
        <p className="mb-4 text-secondary">Daxil ol</p>
        <Button onClick={() => navigate("/login")}>Giriş</Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-bg">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6">
          <SkeletonPage />
        </div>
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="min-h-screen pt-24 text-center bg-bg">
        <p className="text-danger mb-4">{error || "Tapılmadı"}</p>
        <Button onClick={() => navigate("/sports/football?tab=team")} variant="outline">
          Geri
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-bg">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6">
        <Breadcrumbs
          className="mb-6"
          items={[
            { label: "Futbol", to: "/sports/football" },
            { label: "Komandalar", to: "/sports/football?tab=team" },
            { label: team.name },
          ]}
        />
        <div className="flex items-start gap-4 mb-8">
          <TeamCrest name={team.name} logo={team.logo} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="[overflow-wrap:anywhere] font-display text-h2 sm:text-h1 text-primary">
              {team.name}
            </h1>
            <div className="flex flex-wrap gap-3 text-sm mt-2 text-secondary">
              {team.city ? (
                <span className="flex items-center gap-1">
                  <MapPin size={12} />
                  {team.city}
                </span>
              ) : null}
              <span className="flex items-center gap-1">
                <Users size={12} />
                {team.players.length} oyunçu
              </span>
              {team.captain ? (
                <span>Kapitan: @{team.captain.username}</span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-secondary">
            Bütün liqalar və çempionatlar üzrə statistika
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Oyun", value: team.leagueStats.matchesPlayed },
              { label: "Qol", value: team.leagueStats.goals, accent: true },
              { label: "Asist", value: team.leagueStats.assists },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border px-4 py-4 text-center border-default bg-surface-1"
              >
                <div
                  className={`font-display text-h2 ${
                    stat.accent ? ("text-brand") : ("text-primary")
                  }`}
                >
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-secondary">{stat.label}</div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-tertiary">
            İctimai və özəl liqalardakı, həmçinin çempionatlardakı bitmiş oyunlar
          </p>
        </div>

        <div className="mb-8 rounded-lg border overflow-hidden border-default bg-surface-1">
          <div className="px-4 py-3 border-b border-default">
            <h2 className="font-semibold text-primary">Heyət</h2>
          </div>
          <ul className="divide-y divide-default">
            {team.players.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 px-4 py-3"
              >
                <Avatar name={`${p.firstName} ${p.lastName}`.trim()} src={p.photo || undefined} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-primary">
                    <Link
                      to={`/players/${p.id}`}
                      className="hover:text-brand"
                    >
                    {p.firstName} {p.lastName}
                    </Link>
                    {p.userId === team.captainId ? (
                      <Badge className="ml-2">Kapitan</Badge>
                    ) : null}
                  </p>
                  <p className="text-xs text-tertiary">
                    {p.user?.username ? `@${p.user.username}` : "—"}
                    {/* {p.position ? ` · ${p.position}` : ""} */}
                  </p>
                </div>
                {isCaptain && p.userId !== team.captainId ? (
                  <button
                    type="button"
                    onClick={() =>
                      void handleRemove(
                        p.id,
                        `${p.firstName} ${p.lastName}`,
                      )
                    }
                    className="text-xs text-danger hover:underline"
                  >
                    Sil
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        {isCaptain ? (
          <form
            onSubmit={(e) => void handleAdd(e)}
            className="mb-8 rounded-lg border p-4 space-y-3 border-default bg-surface-1"
          >
            <h2 className="text-sm font-semibold flex items-center gap-2 text-primary">
              <UserPlus size={14} />
              Oyunçuya komanda dəvəti göndər
            </h2>
            <Input
              label="İstifadəçi adı"
              placeholder="rivalio_ali"
              value={username}
              onChange={setUsername}
            />
            <Input
              label="Dəvət mesajı"
              placeholder="Komandamıza qoşulmaq istəyirsən?"
              value={message}
              onChange={setMessage}
            />
            {formError ? (
              <p className="text-sm text-danger">{formError}</p>
            ) : null}
            {formSuccess ? (
              <p className="text-sm text-success">{formSuccess}</p>
            ) : null}
            <Button type="submit" disabled={adding} size="sm">
              {adding ? "Göndərilir..." : "Dəvət göndər"}
            </Button>
          </form>
        ) : null}

        {team.leagueMemberships.length > 0 ? (
          <div className="mb-8 rounded-lg border p-4 border-default bg-surface-1">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2 text-secondary">
              <Trophy size={14} className="text-brand" />
              Liqalar
            </h2>
            <div className="flex flex-wrap gap-2">
              {team.leagueMemberships.map((m) => (
                <button
                  key={m.league.id}
                  type="button"
                  onClick={() => navigate(`/leagues/${m.league.id}`)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-default bg-surface-2 px-3 py-1.5 text-left text-sm text-primary hover:border-strong"
                >
                  {m.league.name}
                  <VisibilityBadge visibility={m.league.visibility} />
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {(team.championshipTeams ?? []).length > 0 ? (
          <div className="mb-8 rounded-lg border p-4 border-default bg-surface-1">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2 text-secondary">
              <Trophy size={14} className="text-brand" />
              Çempionatlar
            </h2>
            <div className="flex flex-wrap gap-2">
              {team.championshipTeams.map((entry) => (
                <button
                  key={entry.championship.id}
                  type="button"
                  onClick={() =>
                    navigate(`/sports/football/championships/${entry.championship.id}`)
                  }
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-default bg-surface-2 px-3 py-1.5 text-left text-sm text-primary hover:border-strong"
                >
                  {entry.championship.name}
                  <span className="text-xs text-tertiary">
                    {userFacingChampLabel(entry.championship.status)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

      </div>
    </div>
  );
}
