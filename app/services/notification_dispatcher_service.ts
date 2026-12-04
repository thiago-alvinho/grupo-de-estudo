import Notification from '#models/notification'
import realtimeService from '#services/realtime_service'

export interface DispatchNotificationInput {
  userId: number
  title: string
  message: string
  link: string
  realtime?: {
    type: 'access_request' | 'access_response'
    trackId: number
  }
}

/**
 * Persists a notification in the database and pushes a real-time SSE event
 * with the updated unread count for the target user.
 */
class NotificationDispatcherService {
  async notifyUser(input: DispatchNotificationInput) {
    await Notification.create({
      userId: input.userId,
      title: input.title,
      message: input.message,
      link: input.link,
      isRead: false,
    })

    if (!input.realtime) {
      return
    }

    const unreadResult = await Notification.query()
      .where('userId', input.userId)
      .where('isRead', false)
      .count('* as total')

    realtimeService.emitToUser(input.userId, {
      type: input.realtime.type,
      title: input.title,
      message: input.message,
      link: input.link,
      trackId: input.realtime.trackId,
      unreadCount: Number(unreadResult[0]?.$extras.total || 0),
    })
  }
}

export default new NotificationDispatcherService()
