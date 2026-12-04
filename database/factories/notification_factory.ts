import factory from '@adonisjs/lucid/factories'
import Notification from '#models/notification'
import { UserFactory } from '#database/factories/user_factory'

const SAMPLE_NOTIFICATIONS = [
  {
    title: 'Nova trilha pública disponível!',
    message: 'Uma nova trilha oficial de estudos foi publicada pelos professores.',
    link: '/explore',
  },
  {
    title: 'Acesso aprovado!',
    message: 'Sua solicitação para participar de uma trilha privada foi aprovada.',
    link: '/tracks',
  },
  {
    title: 'Lembrete de revisão',
    message: 'Continue de onde parou e conclua as videoaulas pendentes da semana.',
    link: '/tracks',
  },
]

export const NotificationFactory = factory
  .define(Notification, async ({ faker }) => {
    const template = faker.helpers.arrayElement(SAMPLE_NOTIFICATIONS)

    return {
      title: template.title,
      message: template.message,
      link: template.link,
      isRead: false,
    }
  })
  .state('read', (notification) => {
    notification.isRead = true
  })
  .state('unread', (notification) => {
    notification.isRead = false
  })
  .relation('user', () => UserFactory)
  .build()
