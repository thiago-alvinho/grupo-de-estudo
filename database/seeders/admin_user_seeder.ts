import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'

export default class extends BaseSeeder {
  async run() {
    await User.updateOrCreate(
      { email: 'admin@grupodeestudo.com' },
      {
        fullName: 'Professor Administrador',
        email: 'admin@grupodeestudo.com',
        password: 'admin12345',
        role: 'admin',
        status: 'Coordenador da plataforma e curador das trilhas públicas oficiais.',
      }
    )

    await User.updateOrCreate(
      { email: 'prof.clara@grupodeestudo.com' },
      {
        fullName: 'Profa. Clara Mendes',
        email: 'prof.clara@grupodeestudo.com',
        password: 'admin12345',
        role: 'admin',
        status: 'Docente de Desenvolvimento Web, Algoritmos e Bancos de Dados.',
      }
    )
  }
}
