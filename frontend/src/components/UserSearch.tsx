import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Search, X } from "lucide-react";
import { Avatar } from "./ui";
import { searchUsers, type UserSearchHit } from "../api/users";

type UserSearchProps = {
};

export function UserSearch({ }: UserSearchProps) {
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UserSearchHit[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    const q = query.trim().replace(/^@+/, "");
    abortRef.current?.abort();

    if (q.length < 1) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    setOpen(true);

    const timer = window.setTimeout(async () => {
      try {
        const data = await searchUsers(q, controller.signal);
        if (controller.signal.aborted) return;
        setResults(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof Error && err.name === "AbortError") return;
        setResults([]);
        setError(err instanceof Error ? err.message : "Axtarış alınmadı");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const goToUser = (hit: UserSearchHit) => {
    setOpen(false);
    setQuery("");
    setResults([]);
    if (hit.playerId) {
      navigate(`/players/${hit.playerId}`);
      return;
    }
    navigate(`/users/${hit.id}`);
  };

  const showPanel = open && query.trim().length > 0;
  const panel = "border-default bg-surface-2 shadow-overlay";
  const hoverRow = "hover:bg-surface-3";
  const nameText = "text-primary";
  const muted = "text-secondary";
  const inputClass = "bg-surface-2 border-default text-primary placeholder:text-tertiary focus:border-brand/30";

  return (
    <div ref={rootRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tertiary"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (query.trim()) setOpen(true);
          }}
          aria-label="İstifadəçi axtar"
          placeholder="İstifadəçi axtar..."
          autoComplete="off"
          className={`w-full rounded-md border py-2.5 pl-10 pr-10 text-sm outline-none transition-all ${inputClass}`}
        />
        {query ? (
          <button
            type="button"
            aria-label="Təmizlə"
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-tertiary hover:bg-surface-3 hover:text-primary"
          >
            <X size={14} />
          </button>
        ) : null}
      </div>

      {showPanel ? (
        <div
          className={`absolute z-40 mt-2 w-full overflow-hidden rounded-lg border ${panel}`}
        >
          {loading ? (
            <div className={`flex items-center gap-2 px-4 py-3.5 text-sm ${muted}`}>
              <Loader2 size={14} className="animate-spin" />
              Axtarılır...
            </div>
          ) : error ? (
            <p className="px-4 py-3.5 text-sm text-danger">{error}</p>
          ) : results.length === 0 ? (
            <p className={`px-4 py-3.5 text-sm ${muted}`}>Nəticə tapılmadı</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-1.5">
              {results.map((hit) => {
                const fullName = `${hit.firstName} ${hit.lastName}`.trim();
                return (
                  <li key={hit.id}>
                    <button
                      type="button"
                      onClick={() => goToUser(hit)}
                      className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left ${hoverRow}`}
                    >
                      <Avatar src={hit.image || undefined} name={fullName || hit.username} />
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm font-semibold ${nameText}`}>
                          {fullName || hit.username}
                        </span>
                        <span className={`block truncate text-xs ${muted}`}>
                          @{hit.username}
                          {hit.teamName ? ` · ${hit.teamName}` : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
