import { mediaUrl } from "../../../../api/base";
import { teamInitialTone } from "../../../../lib/teamAvatar";

export function TeamMark({ name, logo }: { name: string; logo: string | null }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      {logo ? (
        <img
          src={mediaUrl(logo)}
          alt=""
          className="h-14 w-14 shrink-0 rounded-full object-cover shadow-card ring-2 ring-surface-1"
        />
      ) : (
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold shadow-card ring-2 ring-surface-1 ${teamInitialTone(name)}`}
        >
          {name.slice(0, 1).toUpperCase()}
        </span>
      )}
      <span className="max-w-[9rem] text-sm font-bold text-primary sm:max-w-[12rem]">{name}</span>
    </div>
  );
}
