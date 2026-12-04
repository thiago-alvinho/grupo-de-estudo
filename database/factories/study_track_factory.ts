import factory from '@adonisjs/lucid/factories'
import hash from '@adonisjs/core/services/hash'
import StudyTrack from '#models/study_track'
import { UserFactory } from '#database/factories/user_factory'
import { LessonFactory } from '#database/factories/lesson_factory'
import { StudyTrackMemberFactory } from '#database/factories/study_track_member_factory'

const TRACK_TEMPLATES = [
  {
    title: 'Revisão de Algoritmos e Estruturas de Dados',
    description:
      'Coletânea de videoaulas selecionadas para revisar complexidade, lógica e implementação prática.',
  },
  {
    title: 'Fundamentos de Desenvolvimento Web Full-Stack',
    description:
      'Estudo guiado de HTML semântico, estilização moderna e JavaScript assíncrono para projetos acadêmicos.',
  },
  {
    title: 'Prática de Banco de Dados Relacionais e SQL',
    description: 'Modelagem ER, normalização e consultas SQL aplicadas a sistemas web reais.',
  },
  {
    title: 'Introdução a Linux e Ferramentas de Produtividade',
    description:
      'Comandos essenciais de terminal, versionamento com Git e organização de ambiente de desenvolvimento.',
  },
  {
    title: 'Maratona de Cálculo e Física Básica',
    description:
      'Lista de aulas curtas com resolução de exercícios de limites, derivadas e mecânica clássica.',
  },
  {
    title: 'Estudos de Python para Análise e Automação',
    description:
      'Trilha pessoal com aulas introdutórias de Python 3, operadores e exercícios comentados.',
  },
]

export const StudyTrackFactory = factory
  .define(StudyTrack, async ({ faker }) => {
    const template = faker.helpers.arrayElement(TRACK_TEMPLATES)
    const suffix = faker.number.int({ min: 1, max: 99 })

    return {
      title: `${template.title} #${suffix}`,
      description: template.description,
      isPublic: false,
      accessPassword: null,
    }
  })
  .state('public', (track) => {
    track.isPublic = true
    track.accessPassword = null
  })
  .state('private', (track) => {
    track.isPublic = false
  })
  .state('withPassword', async (track) => {
    track.isPublic = false
    track.accessPassword = await hash.make('estudo2026')
  })
  .relation('user', () => UserFactory)
  .relation('lessons', () => LessonFactory)
  .relation('members', () => StudyTrackMemberFactory)
  .build()
