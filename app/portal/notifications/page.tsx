"use client"

import {
  Bell,
  Building2,
  CheckCheck,
  MessageSquare,
  ShieldCheck,
  User,
} from "lucide-react"

import { useNotifications } from "@/components/portal/notifications/NotificationsProvider"
import type { NotificationType } from "@/components/portal/notifications/NotificationsProvider"
import { cn } from "@/lib/utils"

const notificationIcons: Record<
  NotificationType,
  typeof Bell
> = {
  property: Building2,
  project: Building2,
  chat: MessageSquare,
  dealer: User,
  account: ShieldCheck,
  system: Bell,
}

function formatNotificationTime(createdAt: string) {
  const diff =
    Date.now() - new Date(createdAt).getTime()

  const minutes = Math.floor(diff / 60000)

  if (minutes < 1) {
    return "Just now"
  }

  if (minutes < 60) {
    return `${minutes} min ago`
  }

  const hours = Math.floor(minutes / 60)

  if (hours < 24) {
    return `${hours} hours ago`
  }

  const days = Math.floor(hours / 24)

  return `${days} day${days > 1 ? "s" : ""} ago`
}

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotifications()

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Notifications
          </h1>

          <p className="text-sm text-muted-foreground">
            {unreadCount
              ? `${unreadCount} unread notification${
                  unreadCount > 1 ? "s" : ""
                }`
              : "You are all caught up."}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="flex w-fit cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <CheckCheck className="size-4" />
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length ? (
        <div className="flex w-full flex-col gap-4">
          {notifications.map((notification) => {
            const Icon =
              notificationIcons[notification.type]

            return (
              <button
                key={notification.id}
                type="button"
                onClick={() => {
                  if (!notification.isRead) {
                    markAsRead(notification.id)
                  }
                }}
                className={cn(
                  "flex w-full cursor-pointer items-start gap-4 rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:bg-secondary/50",
                  !notification.isRead &&
                    "bg-primary/5"
                )}
              >
                <div
                  className={cn(
                    "mt-1 flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-muted-foreground",
                    !notification.isRead &&
                      "border-primary/20 bg-primary/10 text-primary"
                  )}
                >
                  <Icon className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold text-foreground">
                      {notification.title}
                    </h2>

                    {!notification.isRead && (
                      <span
                        aria-label="Unread notification"
                        className="mt-2 size-2.5 shrink-0 rounded-full bg-primary"
                      />
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {notification.description}
                  </p>

                  <p className="mt-4 text-xs text-muted-foreground">
                    {formatNotificationTime(
                      notification.createdAt
                    )}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="flex min-h-72 w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border text-center">
          <Bell className="size-8 text-muted-foreground" />

          <h2 className="font-semibold text-foreground">
            No notifications yet
          </h2>

          <p className="text-sm text-muted-foreground">
            New updates will appear here.
          </p>
        </div>
      )}
    </div>
  )
}