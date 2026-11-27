"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import {
  useAuthUser,
} from "@/hooks/use-auth-user"

import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
  watchUserNotifications,
  type FirebaseNotification,
  type FirebaseNotificationType,
} from "@/lib/firebase/notifications"

export type NotificationType =
  FirebaseNotificationType

export interface PortalNotification {
  id: string

  type:
    NotificationType

  title: string

  description: string

  createdAt: string

  href?: string

  isRead: boolean
}

interface NotificationsContextValue {
  notifications:
    PortalNotification[]

  unreadCount: number

  loading: boolean

  markAsRead: (
    id: string
  ) => void

  markAllAsRead:
    () => void
}

interface NotificationsProviderProps {
  children:
    ReactNode
}

const NotificationsContext =
  createContext<NotificationsContextValue | null>(
    null
  )

function toPortalNotification(
  notification:
    FirebaseNotification
): PortalNotification {
  return {
    id:
      notification.id,

    type:
      notification.type,

    title:
      notification.title,

    description:
      notification.message,

    createdAt:
      notification.createdAt,

    href:
      notification.href,

    isRead:
      notification.isRead,
  }
}

const EMPTY_NOTIFICATIONS: FirebaseNotification[] = []

const NotificationsProvider = ({
  children,
}: NotificationsProviderProps) => {
  const {
    user,
    loading:
      authLoading,
  } =
    useAuthUser()

  const [
    storedFirebaseNotifications,
    setFirebaseNotifications,
  ] =
    useState<
      FirebaseNotification[]
    >([])

  const [
    storedLoading,
    setLoading,
  ] =
    useState(true)

  const [notificationUserId, setNotificationUserId] = useState<string | null>(null)

  useEffect(() => {
    if (
      authLoading
    ) {
      return
    }

    if (!user) { return }

    const unsubscribe =
      watchUserNotifications(
        user.uid,

        (
          notifications
        ) => {
          setFirebaseNotifications(notifications)
          setNotificationUserId(user.uid)

          setLoading(
            false
          )
        },

        (
          error
        ) => {
          console.error(
            "NotificationsProvider: unable to load notifications",
            error
          )

          setFirebaseNotifications([])
          setNotificationUserId(user.uid)
          setLoading(false)
        }
      )

    return unsubscribe
  }, [
    user,
    authLoading,
  ])

  const firebaseNotifications =
    !authLoading && user && notificationUserId === user.uid
      ? storedFirebaseNotifications
      : EMPTY_NOTIFICATIONS

  const loading =
    authLoading ||
    Boolean(user && (storedLoading || notificationUserId !== user.uid))
  const notifications =
    useMemo(
      () =>
        firebaseNotifications.map(
          toPortalNotification
        ),

      [
        firebaseNotifications,
      ]
    )

  const unreadCount =
    useMemo(
      () =>
        firebaseNotifications.filter(
          (
            notification
          ) =>
            !notification.isRead
        ).length,

      [
        firebaseNotifications,
      ]
    )

  const markAsRead =
    useCallback(
      (
        id: string
      ) => {
        if (
          !user
        ) {
          return
        }

        setFirebaseNotifications(
          (
            current
          ) =>
            current.map(
              (
                notification
              ) =>
                notification.id ===
                id
                  ? {
                      ...notification,

                      isRead:
                        true,
                    }
                  : notification
            )
        )

        void markNotificationAsRead(
          user.uid,
          id
        ).catch(
          (
            error
          ) => {
            console.error(
              "Unable to mark notification as read:",
              error
            )
          }
        )
      },

      [
        user,
      ]
    )

  const markAllAsRead =
    useCallback(
      () => {
        if (
          !user
        ) {
          return
        }

        const currentNotifications =
          firebaseNotifications

        setFirebaseNotifications(
          (
            current
          ) =>
            current.map(
              (
                notification
              ) => ({
                ...notification,

                isRead:
                  true,
              })
            )
        )

        void markAllNotificationsAsRead(
          user.uid,
          currentNotifications
        ).catch(
          (
            error
          ) => {
            console.error(
              "Unable to mark all notifications as read:",
              error
            )
          }
        )
      },

      [
        user,
        firebaseNotifications,
      ]
    )

  const value =
    useMemo(
      () => ({
        notifications,

        unreadCount,

        loading,

        markAsRead,

        markAllAsRead,
      }),

      [
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
      ]
    )

  return (
    <NotificationsContext.Provider
      value={
        value
      }
    >
      {children}
    </NotificationsContext.Provider>
  )
}

export function useNotifications() {
  const context =
    useContext(
      NotificationsContext
    )

  if (
    !context
  ) {
    throw new Error(
      "useNotifications must be used inside NotificationsProvider"
    )
  }

  return context
}

export default NotificationsProvider
