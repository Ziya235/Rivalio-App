import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, CheckCircle2, X, XCircle } from "lucide-react";
import type { NotificationRowData } from "../lib/notificationRow";
import { NotificationMessage } from "./NotificationMessage";
import { NotificationTime } from "./NotificationTime";
import { Avatar, Button } from "./ui";

/** The link at the bottom stretches over the row; the answer buttons stay above it. */
export function NotificationRow({
  row,
  unread,
  busy,
  onOpen,
  onRespond,
  meta,
  className = "",
}: {
  row: NotificationRowData;
  unread: boolean;
  busy: boolean;
  onOpen?: () => void;
  onRespond: (action: "accept" | "reject") => void;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative flex items-start gap-3 ${className}`}>
      <Avatar name={row.name} src={row.image} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-primary [overflow-wrap:anywhere]">
          {unread ? <span className="sr-only">Oxunmayıb: </span> : null}
          <NotificationMessage parts={row.parts} mutedClass="text-secondary" />
        </p>
        <NotificationTime value={row.time} />
        {meta}

        {row.pending ? (
          <div className="relative z-10 mt-3 flex w-fit flex-wrap gap-2">
            <Button size="sm" disabled={busy} onClick={() => onRespond("accept")}>
              <Check size={14} />
              Qəbul et
            </Button>
            <Button size="sm" variant="danger" disabled={busy} onClick={() => onRespond("reject")}>
              <X size={14} />
              Rədd et
            </Button>
          </div>
        ) : null}

        {row.link || (row.outcome && !row.pending) ? (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            {row.outcome && !row.pending ? (
              <span
                className={`inline-flex items-center gap-1 font-medium ${row.outcome.ok ? "text-success" : "text-danger"}`}
              >
                {row.outcome.ok ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                {row.outcome.label}
              </span>
            ) : null}
            {row.link ? (
              <Link
                to={row.link.to}
                onClick={onOpen}
                className="font-semibold text-brand after:absolute after:inset-0 hover:underline"
              >
                {row.link.label}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
      {unread ? <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" /> : null}
    </div>
  );
}
