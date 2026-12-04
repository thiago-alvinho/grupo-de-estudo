import factory from '@adonisjs/lucid/factories'
import User from '#models/user'
import { StudyTrackFactory } from '#database/factories/study_track_factory'

const STUDENT_STATUSES = [
  'Estudando Ciência da Computação — foco em Desenvolvimento Web.',
  'Revisando Cálculo I e Estruturas de Dados para a P1.',
  'Montando trilhas colaborativas de JavaScript e TypeScript.',
  'Praticando Python, SQL e arquitetura de software.',
  'Buscando grupos de estudo para preparação de provas finais.',
  'Focado em Git, Linux e boas práticas de backend.',
]

export const UserFactory = factory
  .define(User, async ({ faker }) => {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const fullName = `${firstName} ${lastName}`

    return {
      fullName,
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      password: 'senha12345',
      role: 'student',
      status: faker.helpers.arrayElement(STUDENT_STATUSES),
      avatarUrl: null,
    }
  })
  .state('admin', (user) => {
    user.role = 'admin'
    user.status = 'Docente e curador de trilhas públicas oficiais da plataforma.'
  })
  .state('student', (user) => {
    user.role = 'student'
  })
  .relation('studyTracks', () => StudyTrackFactory)
  .build()
