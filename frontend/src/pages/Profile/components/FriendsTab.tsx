import { MessageCircle, UserMinus, Users } from 'lucide-react'
import { Avatar, Badge, Button, EmptyState } from '../../../components/ui'
import type { FriendListItem, FriendRequest } from '../../../api/friends'
import { SkeletonCards } from '../../../components/Skeleton'
import { buttonClass } from '../../../components/controls'
import { Link } from 'react-router-dom'

function personName(user: { firstName: string; lastName: string; username: string }) {
  return `${user.firstName} ${user.lastName}`.trim() || user.username
}

export function FriendsTab({
  loading,
  error,
  friends,
  incoming,
  busyId,
  onOpenProfile,
  onMessage,
  onRemove,
  onAccept,
  onReject,
}: {
  loading: boolean
  error: string | null
  friends: FriendListItem[]
  incoming: FriendRequest[]
  busyId: number | null
  onOpenProfile: (userId: number) => void
  onMessage: (userId: number) => void
  onRemove: (userId: number) => void
  onAccept: (requestId: number) => void
  onReject: (requestId: number) => void
}) {
  const cardCls = 'bg-surface-1 border border-default shadow-card'

  if (loading) {
    return <SkeletonCards count={4} className="grid gap-3 sm:grid-cols-2" />
  }
  if (error) {
    return <p className="text-sm text-danger">{error}</p>
  }

  return (
    <div className="space-y-8">
      {incoming.length > 0 ? (
        <div>
          <h3 className="text-h3 mb-3 flex items-center gap-2 text-primary">
            Gələn sorğular
            <Badge variant="brand">{incoming.length}</Badge>
          </h3>
          <div className="space-y-3">
            {incoming.map((req) => {
              const name = personName(req.sender)
              return (
                <div key={req.id} className={`rounded-lg p-4 flex items-center gap-3 ${cardCls}`}>
                  <button type="button" onClick={() => onOpenProfile(req.sender.id)}>
                    <Avatar src={req.sender.image || undefined} name={name} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(req.sender.id)}
                      className="font-medium truncate text-left text-primary hover:text-brand"
                    >
                      {name}
                    </button>
                    <div className="text-xs text-tertiary">
                      @{req.sender.username}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" disabled={busyId === req.id} onClick={() => onAccept(req.id)}>
                      Qəbul et
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busyId === req.id}
                      onClick={() => onReject(req.id)}
                    >
                      Rədd et
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}

      <div>
        <h3 className="text-h3 mb-3 text-primary">
          Dostlar ({friends.length})
        </h3>
        {friends.length === 0 ? (
          <EmptyState
            icon={<Users />}
            title="Hələ dostun yoxdur"
            text="Oyunçuları tap, dostluq sorğusu göndər və birlikdə oyna."
            action={
              <Link to="/sports/football?tab=players" className={buttonClass()}>
                Oyunçu tap
              </Link>
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {friends.map((item) => {
              const name = personName(item.friend)
              return (
                <div key={item.friendshipId} className={`rounded-lg p-4 flex items-center gap-3 ${cardCls}`}>
                  <button type="button" onClick={() => onOpenProfile(item.friend.id)}>
                    <Avatar src={item.friend.image || undefined} name={name} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(item.friend.id)}
                      className="font-medium truncate text-left text-primary hover:text-brand"
                    >
                      {name}
                    </button>
                    <div className="text-xs text-tertiary">
                      @{item.friend.username}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onMessage(item.friend.id)}
                      disabled={busyId === item.friend.id}
                      aria-label="Mesaj yaz"
                      className="p-2 rounded-md transition-all text-tertiary hover:text-brand hover:bg-brand-muted"
                    >
                      <MessageCircle size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.friend.id)}
                      disabled={busyId === item.friend.id}
                      aria-label="Dostluqdan çıxar"
                      className="p-2 rounded-md transition-all text-tertiary hover:text-danger hover:bg-danger-muted"
                    >
                      <UserMinus size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
