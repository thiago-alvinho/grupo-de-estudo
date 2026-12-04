/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

router.on('/').render('pages/home').as('home')

router
  .group(() => {
    router.get('signup', [controllers.NewAccount, 'create'])
    router
      .post('signup', [controllers.NewAccount, 'store'])
      .use(middleware.rateLimit({ maxAttempts: 5, windowMs: 60_000 }))

    router.get('login', [controllers.Session, 'create'])
    router
      .post('login', [controllers.Session, 'store'])
      .use(middleware.rateLimit({ maxAttempts: 5, windowMs: 60_000 }))
  })
  .use(middleware.guest())

router
  .group(() => {
    router.get('/dashboard', [controllers.StudyTracks, 'index']).as('dashboard')

    router.get('/profile', [controllers.Profiles, 'me']).as('profiles.me')
    router.get('/users/:uuid', [controllers.Profiles, 'show']).as('profiles.show')
    router.put('/profile', [controllers.Profiles, 'update']).as('profiles.update')

    router.get('/search', [controllers.Search, 'index']).as('search.index')
    router.get('/search/suggest', [controllers.Search, 'suggest']).as('search.suggest')

    router.get('/tracks', [controllers.StudyTracks, 'index']).as('tracks.index')
    router.get('/explore', [controllers.StudyTracks, 'explore']).as('tracks.explore')
    router.get('/tracks/create', [controllers.StudyTracks, 'create']).as('tracks.create')
    router.post('/tracks', [controllers.StudyTracks, 'store']).as('tracks.store')
    router.get('/tracks/:uuid', [controllers.StudyTracks, 'show']).as('tracks.show')
    router.get('/tracks/:uuid/edit', [controllers.StudyTracks, 'edit']).as('tracks.edit')
    router.put('/tracks/:uuid', [controllers.StudyTracks, 'update']).as('tracks.update')
    router.delete('/tracks/:uuid', [controllers.StudyTracks, 'destroy']).as('tracks.destroy')

    // Acesso compartilhado a trilhas (entrar em pública, senha e solicitação em privada)
    router.post('/tracks/:uuid/join', [controllers.TrackAccess, 'joinPublic']).as('tracks.join')
    router.delete('/tracks/:uuid/leave', [controllers.TrackAccess, 'leave']).as('tracks.leave')
    router
      .post('/tracks/:uuid/transfer-ownership', [controllers.TrackAccess, 'transferOwnership'])
      .as('tracks.transfer_ownership')
    router
      .post('/tracks/:uuid/unlock', [controllers.TrackAccess, 'unlockWithPassword'])
      .use(middleware.rateLimit({ maxAttempts: 5, windowMs: 60_000 }))
      .as('tracks.unlock')
    router
      .post('/tracks/:uuid/request-access', [controllers.TrackAccess, 'requestAccess'])
      .as('tracks.request_access')
    router
      .post('/tracks/:uuid/members/:memberId/approve', [controllers.TrackAccess, 'approve'])
      .as('tracks.members.approve')
    router
      .post('/tracks/:uuid/members/:memberId/reject', [controllers.TrackAccess, 'reject'])
      .as('tracks.members.reject')
    router
      .delete('/tracks/:uuid/members/:memberId', [controllers.TrackAccess, 'removeMember'])
      .as('tracks.members.remove')

    // Eventos em tempo real (SSE)
    router.get('/realtime/events', [controllers.Realtime, 'stream']).as('realtime.events')

    router.post('/tracks/:trackUuid/lessons', [controllers.Lessons, 'store']).as('lessons.store')
    router
      .put('/tracks/:trackUuid/lessons/:uuid', [controllers.Lessons, 'update'])
      .as('lessons.update')
    router
      .delete('/tracks/:trackUuid/lessons/:uuid', [controllers.Lessons, 'destroy'])
      .as('lessons.destroy')
    router
      .post('/tracks/:trackUuid/lessons/:uuid/toggle', [controllers.Lessons, 'toggleProgress'])
      .as('lessons.toggle_progress')
    router
      .post('/tracks/:trackUuid/lessons/:uuid/notes', [controllers.Lessons, 'saveNote'])
      .as('lessons.save_note')

    // Vídeos / Aulas (Buscar, Detalhar e Enviar)
    router.get('/videos', [controllers.VideosCatalog, 'index']).as('videos.index')
    router.get('/videos/create', [controllers.VideosCatalog, 'create']).as('videos.create')
    router.post('/videos', [controllers.VideosCatalog, 'store']).as('videos.store')
    router.get('/videos/:uuid', [controllers.VideosCatalog, 'show']).as('videos.show')

    // Notificações do Usuário
    router.get('/notifications', [controllers.Notifications, 'index']).as('notifications.index')
    router
      .post('/notifications/read-all', [controllers.Notifications, 'markAllAsRead'])
      .as('notifications.mark_all_read')
    router
      .post('/notifications/:id/read', [controllers.Notifications, 'markAsRead'])
      .as('notifications.mark_read')
    router
      .delete('/notifications/:id', [controllers.Notifications, 'destroy'])
      .as('notifications.destroy')

    router.post('logout', [controllers.Session, 'destroy'])
  })
  .use(middleware.auth())

// Rotas administrativas exclusivas para administradores
router
  .group(() => {
    router.get('/admin/users', [controllers.Backoffice, 'users']).as('admin.users')
    router
      .post('/admin/users/:uuid/toggle-role', [controllers.Backoffice, 'toggleRole'])
      .as('admin.users.toggle_role')
    router.get('/admin/videos', [controllers.Backoffice, 'videos']).as('admin.videos')
    router
      .delete('/admin/videos/:uuid', [controllers.Backoffice, 'destroyVideo'])
      .as('admin.videos.destroy')
  })
  .use([middleware.auth(), middleware.admin()])
