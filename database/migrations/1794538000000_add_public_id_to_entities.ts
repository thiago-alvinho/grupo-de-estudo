import { randomUUID } from 'node:crypto'
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tables = ['users', 'study_tracks', 'lessons'] as const

  async up() {
    for (const tableName of this.tables) {
      this.schema.alterTable(tableName, (table) => {
        table.string('public_id', 36).nullable().unique()
      })
    }

    this.defer(async (db) => {
      for (const tableName of this.tables) {
        const rows = await db.from(tableName).select('id').whereNull('public_id')
        for (const row of rows) {
          await db.from(tableName).where('id', row.id).update({ public_id: randomUUID() })
        }
      }
    })
  }

  async down() {
    for (const tableName of [...this.tables].reverse()) {
      this.schema.alterTable(tableName, (table) => {
        table.dropColumn('public_id')
      })
    }
  }
}
