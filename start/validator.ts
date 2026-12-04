/*
|--------------------------------------------------------------------------
| Validator file
|--------------------------------------------------------------------------
|
| The validator file is used for configuring global transforms for VineJS.
| The transform below converts all VineJS date outputs from JavaScript
| Date objects to Luxon DateTime instances, so that validated dates are
| ready to use with Lucid models and other parts of the app that expect
| Luxon DateTime.
|
*/

import { DateTime } from 'luxon'
import vine, { SimpleMessagesProvider, VineDate } from '@vinejs/vine'

declare module '@vinejs/vine/types' {
  interface VineGlobalTransforms {
    date: DateTime
  }
}

VineDate.transform((value) => DateTime.fromJSDate(value))

vine.convertEmptyStringsToNull = true

vine.messagesProvider = new SimpleMessagesProvider(
  {
    'required': 'O campo {{ field }} é obrigatório.',
    'string': 'O campo {{ field }} deve ser um texto válido.',
    'email': 'Informe um endereço de e-mail válido para {{ field }}.',
    'minLength': 'O campo {{ field }} deve ter pelo menos {{ min }} caracteres.',
    'maxLength': 'O campo {{ field }} deve ter no máximo {{ max }} caracteres.',
    'sameAs': 'O campo {{ field }} deve ser igual ao campo {{ otherField }}.',
    'confirmed': 'A confirmação de {{ field }} não confere.',
    'number': 'O campo {{ field }} deve ser um número válido.',
    'positive': 'O campo {{ field }} deve ser um número positivo.',
    'withoutDecimals': 'O campo {{ field }} deve ser um número inteiro.',
    'boolean': 'O campo {{ field }} deve ser verdadeiro ou falso.',
    'uuid': 'O campo {{ field }} deve ser um identificador UUID válido.',
    'database.unique': 'Este {{ field }} já está em uso.',
    'database.exists': 'O {{ field }} selecionado não existe.',
  },
  {
    fullName: 'nome completo',
    email: 'e-mail',
    password: 'senha',
    passwordConfirmation: 'confirmação de senha',
    status: 'status',
    removeAvatar: 'remover foto de perfil',
    title: 'título',
    description: 'descrição',
    isPublic: 'visibilidade pública',
    accessPassword: 'senha de acesso',
    removePassword: 'remover senha',
    youtubeUrl: 'link do YouTube',
    studyTrackId: 'trilha de estudo',
    newOwnerId: 'novo proprietário',
    newOwnerEmail: 'e-mail do novo proprietário',
    leaveAfterTransfer: 'sair após transferir',
    content: 'anotação',
    activeLessonId: 'aula ativa',
    id: 'identificador',
    uuid: 'identificador público',
    trackUuid: 'identificador da trilha',
    trackId: 'identificador da trilha',
    memberId: 'identificador do membro',
  }
)
