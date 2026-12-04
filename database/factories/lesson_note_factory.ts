import factory from '@adonisjs/lucid/factories'
import LessonNote from '#models/lesson_note'
import { UserFactory } from '#database/factories/user_factory'
import { LessonFactory } from '#database/factories/lesson_factory'

const SAMPLE_NOTES = [
  'Pontos-chave da aula:\n- Revisar os exemplos práticos no final do vídeo.\n- Refazer o exercício 2 sem consultar a solução.',
  'Resumo rápido:\n1. Entender bem a definição formal antes de aplicar as regras.\n2. Anotar dúvidas para discutir no grupo de estudos.',
  'Checklist de revisão:\n- Testar o código localmente.\n- Comparar a abordagem apresentada com a bibliografia da disciplina.',
]

export const LessonNoteFactory = factory
  .define(LessonNote, async ({ faker }) => {
    return {
      content: faker.helpers.arrayElement(SAMPLE_NOTES),
    }
  })
  .relation('user', () => UserFactory)
  .relation('lesson', () => LessonFactory)
  .build()
