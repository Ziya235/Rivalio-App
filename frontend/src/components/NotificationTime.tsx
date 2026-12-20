import { formatNotificationDate } from "../lib/notificationDisplay";

type NotificationTimeProps = {
  value: string;
  className?: string;
};

export function NotificationTime({
  value,
  className = "",
}: NotificationTimeProps) {
  const formatted = formatNotificationDate(value);
  if (!formatted) return null;
  const [day, time] = formatted.split("  ");

  return (
    <time
      dateTime={value}
      className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs tabular-nums tracking-wide bg-surface-3 text-secondary ${className}`}
    >
      <span>{day}</span>
      <span className="text-tertiary">·</span>
      <span className="text-primary">{time}</span>
    </time>
  );
}
