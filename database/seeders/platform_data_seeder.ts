import { BaseSeeder } from '@adonisjs/lucid/seeders'
import hash from '@adonisjs/core/services/hash'
import { DateTime } from 'luxon'
import User from '#models/user'
import StudyTrack from '#models/study_track'
import Lesson from '#models/lesson'
import StudyTrackMember from '#models/study_track_member'
import LessonProgress from '#models/lesson_progress'
import LessonNote from '#models/lesson_note'
import Notification from '#models/notification'
import { UserFactory } from '#database/factories/user_factory'
import { StudyTrackFactory } from '#database/factories/study_track_factory'
import { NotificationFactory } from '#database/factories/notification_factory'
import { getVideosByCategory, type SeedVideoItem } from '#database/factories/youtube_catalog'

export default class extends BaseSeeder {
  private async upsertTrackWithLessons(params: {
    owner: User
    title: string
    description: string
    isPublic: boolean
    plainPassword?: string
    videos: SeedVideoItem[]
  }) {
    const existing = await StudyTrack.query()
      .where('userId', params.owner.id)
      .where('title', params.title)
      .first()

    const hashedPassword =
      !params.isPublic && params.plainPassword ? await hash.make(params.plainPassword) : null

    const track =
      existing ||
      (await StudyTrack.create({
        userId: params.owner.id,
        title: params.title,
        description: params.description,
        isPublic: params.isPublic,
        accessPassword: hashedPassword,
      }))

    const lessons: Lesson[] = []
    for (const [index, video] of params.videos.entries()) {
      const lesson = await Lesson.updateOrCreate(
        {
          studyTrackId: track.id,
          youtubeVideoId: video.youtubeVideoId,
        },
        {
          studyTrackId: track.id,
          title: video.title,
          youtubeUrl: video.youtubeUrl,
          youtubeVideoId: video.youtubeVideoId,
          position: index + 1,
        }
      )
      lessons.push(lesson)
    }

    return { track, lessons }
  }

  async run() {
    // 1. Ensure administrators exist
    const admin = await User.updateOrCreate(
      { email: 'admin@grupodeestudo.com' },
      {
        fullName: 'Professor Administrador',
        email: 'admin@grupodeestudo.com',
        password: 'admin12345',
        role: 'admin',
        status: 'Coordenador da plataforma e curador das trilhas públicas oficiais.',
      }
    )

    const profClara = await User.updateOrCreate(
      { email: 'prof.clara@grupodeestudo.com' },
      {
        fullName: 'Profa. Clara Mendes',
        email: 'prof.clara@grupodeestudo.com',
        password: 'admin12345',
        role: 'admin',
        status: 'Docente de Desenvolvimento Web, Algoritmos e Bancos de Dados.',
      }
    )

    // 2. Curated demo students with known credentials (senha12345)
    const ana = await User.updateOrCreate(
      { email: 'ana@estudante.com' },
      {
        fullName: 'Ana Beatriz Costa',
        email: 'ana@estudante.com',
        password: 'senha12345',
        role: 'student',
        status: 'Estudando Desenvolvimento Web, HTML5/CSS3 e Git em grupo.',
      }
    )

    const bruno = await User.updateOrCreate(
      { email: 'bruno@estudante.com' },
      {
        fullName: 'Bruno Henrique Lima',
        email: 'bruno@estudante.com',
        password: 'senha12345',
        role: 'student',
        status: 'Focado em JavaScript Moderno, Algoritmos e Cálculo I.',
      }
    )

    const carla = await User.updateOrCreate(
      { email: 'carla@estudante.com' },
      {
        fullName: 'Carla Fernandes Souza',
        email: 'carla@estudante.com',
        password: 'senha12345',
        role: 'student',
        status: 'Praticando SQL, Node.js e TypeScript para projetos da graduação.',
      }
    )

    const diego = await User.updateOrCreate(
      { email: 'diego@estudante.com' },
      {
        fullName: 'Diego Martins Rocha',
        email: 'diego@estudante.com',
        password: 'senha12345',
        role: 'student',
        status: 'Revisando Python 3, Linux e Física Básica.',
      }
    )

    // 3. Official PUBLIC tracks created by administrators
    const htmlTrack = await this.upsertTrackWithLessons({
      owner: profClara,
      title: 'Desenvolvimento Web — HTML5 & CSS3',
      description:
        'Disciplina pública oficial cobrindo fundamentos da web, estrutura semântica em HTML5, estilização com CSS3 e desafios práticos.',
      isPublic: true,
      videos: getVideosByCategory('html_css'),
    })

    const jsTrack = await this.upsertTrackWithLessons({
      owner: profClara,
      title: 'JavaScript Moderno na Prática',
      description:
        'Trilha pública oficial para dominar variáveis, tipos primitivos, ECMAScript e interatividade no navegador.',
      isPublic: true,
      videos: getVideosByCategory('javascript'),
    })

    const pythonTrack = await this.upsertTrackWithLessons({
      owner: admin,
      title: 'Python 3 — Fundamentos de Programação',
      description:
        'Trilha pública oficial introdutória de Python 3: configuração do ambiente, operadores aritméticos e exercícios comentados.',
      isPublic: true,
      videos: getVideosByCategory('python'),
    })

    const calculoTrack = await this.upsertTrackWithLessons({
      owner: admin,
      title: 'Cálculo I — Limites e Derivadas',
      description:
        'Disciplina pública oficial com aulas selecionadas para construir a intuição de limites e coeficientes de derivadas.',
      isPublic: true,
      videos: getVideosByCategory('calculo'),
    })

    // 4. PRIVATE tracks created by students (with and without password)
    const gitTrack = await this.upsertTrackWithLessons({
      owner: ana,
      title: 'Grupo de Estudos: Git & GitHub para Trabalhos',
      description:
        'Trilha privada da nossa equipe para alinhar commits, branches e pull requests antes da entrega final. (Senha: git2026)',
      isPublic: false,
      plainPassword: 'git2026',
      videos: getVideosByCategory('git'),
    })

    const algoritmosTrack = await this.upsertTrackWithLessons({
      owner: bruno,
      title: 'Lógica de Programação e Algoritmos — Revisão P1',
      description:
        'Seleção privada de aulas de revisão sobre lógica e construção dos primeiros algoritmos.',
      isPublic: false,
      videos: getVideosByCategory('algoritmos'),
    })

    const backendTrack = await this.upsertTrackWithLessons({
      owner: carla,
      title: 'Banco de Dados Relacional & Backend Node/TS',
      description:
        'Trilha privada com senha para estudar modelagem MySQL e construção de APIs em Node.js com TypeScript e TDD. (Senha: sql2026)',
      isPublic: false,
      plainPassword: 'sql2026',
      videos: getVideosByCategory('backend'),
    })

    await this.upsertTrackWithLessons({
      owner: diego,
      title: 'Estudos Pessoais: Linux e Mecânica Clássica',
      description:
        'Playlist privada para revisar comandos iniciais de Linux e conceitos fundamentais das Leis de Newton.',
      isPublic: false,
      videos: getVideosByCategory('geral'),
    })

    // 5. Memberships: students enrolled in public tracks & shared private tracks
    const memberships: Array<{ trackId: number; userId: number; status: 'approved' | 'pending' }> =
      [
        // Public track enrollments
        { trackId: htmlTrack.track.id, userId: ana.id, status: 'approved' },
        { trackId: jsTrack.track.id, userId: ana.id, status: 'approved' },
        { trackId: jsTrack.track.id, userId: bruno.id, status: 'approved' },
        { trackId: calculoTrack.track.id, userId: bruno.id, status: 'approved' },
        { trackId: htmlTrack.track.id, userId: carla.id, status: 'approved' },
        { trackId: pythonTrack.track.id, userId: carla.id, status: 'approved' },
        { trackId: pythonTrack.track.id, userId: diego.id, status: 'approved' },
        { trackId: calculoTrack.track.id, userId: diego.id, status: 'approved' },

        // Shared private track memberships (approved + pending request)
        { trackId: gitTrack.track.id, userId: bruno.id, status: 'approved' },
        { trackId: gitTrack.track.id, userId: carla.id, status: 'pending' },
        { trackId: algoritmosTrack.track.id, userId: ana.id, status: 'approved' },
        { trackId: backendTrack.track.id, userId: diego.id, status: 'approved' },
      ]

    for (const item of memberships) {
      await StudyTrackMember.updateOrCreate(
        { studyTrackId: item.trackId, userId: item.userId },
        { status: item.status }
      )
    }

    // 6. Lesson Progress (mix of completed and in-progress tracks)
    const completedPairs: Array<{ userId: number; lessonId: number }> = [
      // Ana completed 3/5 of HTML5 & CSS3 and 2/3 of Git
      ...htmlTrack.lessons.slice(0, 3).map((l) => ({ userId: ana.id, lessonId: l.id })),
      ...gitTrack.lessons.slice(0, 2).map((l) => ({ userId: ana.id, lessonId: l.id })),
      // Bruno completed 100% of Cálculo I and 2/5 of JavaScript
      ...calculoTrack.lessons.map((l) => ({ userId: bruno.id, lessonId: l.id })),
      ...jsTrack.lessons.slice(0, 2).map((l) => ({ userId: bruno.id, lessonId: l.id })),
      // Carla completed 2/5 of Python 3 and 1/2 of Backend
      ...pythonTrack.lessons.slice(0, 2).map((l) => ({ userId: carla.id, lessonId: l.id })),
      ...backendTrack.lessons.slice(0, 1).map((l) => ({ userId: carla.id, lessonId: l.id })),
      // Diego completed 1/5 of Python 3
      ...pythonTrack.lessons.slice(0, 1).map((l) => ({ userId: diego.id, lessonId: l.id })),
    ]

    for (const pair of completedPairs) {
      await LessonProgress.updateOrCreate(
        { userId: pair.userId, lessonId: pair.lessonId },
        { completedAt: DateTime.now() }
      )
    }

    // 7. Personal Lesson Notes saved in DB
    const sampleNotes = [
      {
        userId: ana.id,
        lessonId: htmlTrack.lessons[0].id,
        content:
          'Resumo HTML5:\n- Sempre usar tags semânticas (<header>, <main>, <article>, <footer>).\n- Validar acessibilidade com atributos aria-label e contraste adequado.',
      },
      {
        userId: ana.id,
        lessonId: gitTrack.lessons[0].id,
        content:
          'Fluxo Git da equipe:\n1. Criar branch por feature (git checkout -b feat/...)\n2. Fazer commits pequenos e descritivos.\n3. Abrir PR para revisão antes de fazer merge na main.',
      },
      {
        userId: bruno.id,
        lessonId: calculoTrack.lessons[0].id,
        content:
          'Anotações de Limites:\n- O limite analisa o comportamento da função na vizinhança de x -> a, não necessariamente em x = a.\n- Verificar limites laterais esquerdo e direito.',
      },
      {
        userId: carla.id,
        lessonId: backendTrack.lessons[0].id,
        content:
          'Modelagem Relacional:\n- Chaves primárias (PK) garantem unicidade.\n- Tabelas pivô (N:N) como study_track_members resolvem associações entre usuários e trilhas.',
      },
    ]

    for (const note of sampleNotes) {
      await LessonNote.updateOrCreate(
        { userId: note.userId, lessonId: note.lessonId },
        { content: note.content }
      )
    }

    // 8. Curated Notifications (only created if user has none yet)
    const anaNotifCount = await Notification.query().where('userId', ana.id).count('* as total')
    if (Number(anaNotifCount[0]?.$extras.total || 0) === 0) {
      await Notification.createMany([
        {
          userId: ana.id,
          title: 'Nova solicitação de acesso',
          message: `${carla.fullName} solicitou acesso à sua trilha privada "${gitTrack.track.title}".`,
          link: `/tracks/${gitTrack.track.publicId}#access-requests`,
          isRead: false,
        },
        {
          userId: ana.id,
          title: 'Nova trilha pública disponível!',
          message: `${profClara.fullName} publicou a trilha "${htmlTrack.track.title}".`,
          link: `/tracks/${htmlTrack.track.publicId}`,
          isRead: true,
        },
      ])
    }

    const brunoNotifCount = await Notification.query().where('userId', bruno.id).count('* as total')
    if (Number(brunoNotifCount[0]?.$extras.total || 0) === 0) {
      await Notification.create({
        userId: bruno.id,
        title: 'Acesso aprovado!',
        message: `Sua solicitação para a trilha privada "${gitTrack.track.title}" foi aprovada.`,
        link: `/tracks/${gitTrack.track.publicId}`,
        isRead: false,
      })
    }

    // 9. Generate additional realistic students & private tracks via Lucid Factories
    //    (keeps total seeded users around 12+ to exercise pagination and search)
    const totalUsersResult = await User.query().count('* as total')
    const currentUserCount = Number(totalUsersResult[0]?.$extras.total || 0)

    if (currentUserCount < 12) {
      const usersToCreate = 12 - currentUserCount
      const generatedStudents = await UserFactory.apply('student').createMany(usersToCreate)

      for (const [idx, student] of generatedStudents.entries()) {
        // Every generated student owns a private study track with 2 real verified YouTube lessons
        const trackBuilder =
          idx % 2 === 0
            ? StudyTrackFactory.apply('withPassword')
            : StudyTrackFactory.apply('private')

        await trackBuilder.merge({ userId: student.id }).with('lessons', 2).create()

        // Enroll generated students in at least one official public track
        const targetPublicTrack = idx % 2 === 0 ? htmlTrack.track : pythonTrack.track
        await StudyTrackMember.updateOrCreate(
          { studyTrackId: targetPublicTrack.id, userId: student.id },
          { status: 'approved' }
        )

        // Add one sample notification via NotificationFactory
        await NotificationFactory.merge({ userId: student.id }).create()
      }
    }
  }
}
