import { MapPin, Plus, Users } from "lucide-react";
import { Button, Card } from "../../../components/ui";
import { mediaUrl } from "../../../api/base";
import type { TeamSummary } from "../../../api/teams";

export function TeamTab({
  myTeams,
  userId,
  onCreate,
  onOpenTeam,
}: {
  myTeams: TeamSummary[];
  userId: number;
  onCreate: () => void;
  onOpenTeam: (id: number) => void;
}) {
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="text-sm text-secondary">
          Yaradığınız və ya üzvü olduğunuz komandalar
        </p>
        <Button size="sm" onClick={onCreate}>
          <Plus size={14} />
          Komanda yarat
        </Button>
      </div>

      {myTeams.length === 0 ? (
        <p className="text-center py-10 text-tertiary">
          Hələ komandanız yoxdur. Yeni komanda yaradın.
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {myTeams.map((team) => {
            const captain = team.captainId === userId;
            return (
              <Card
                key={team.id}
                hover
                className="p-5 cursor-pointer"
                onClick={() => onOpenTeam(team.id)}
              >
                <div className="flex items-start gap-3">
                  {team.logo ? (
                    <img
                      src={mediaUrl(team.logo)}
                      alt=""
                      className="w-12 h-12 rounded-md object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-md flex items-center justify-center font-bold shrink-0 bg-brand-muted text-brand">
                      {team.name.slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold truncate text-primary">
                        {team.name}
                      </h3>
                      {captain ? (
                        <span className="text-caption uppercase px-2 py-0.5 rounded-full border text-brand bg-brand-muted border-brand/30">
                          Kapitan
                        </span>
                      ) : (
                        <span className="text-caption uppercase px-2 py-0.5 rounded-full border text-secondary bg-surface-2 border-default">
                          Üzv
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs mt-2 text-secondary">
                      {team.city ? (
                        <span className="flex items-center gap-1">
                          <MapPin size={12} />
                          {team.city}
                        </span>
                      ) : null}
                      <span className="flex items-center gap-1">
                        <Users size={12} />
                        {team._count?.players ?? "—"} oyunçu
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
