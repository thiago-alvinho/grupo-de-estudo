import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'home': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'profiles.me': { paramsTuple?: []; params?: {} }
    'profiles.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'profiles.update': { paramsTuple?: []; params?: {} }
    'search.index': { paramsTuple?: []; params?: {} }
    'search.suggest': { paramsTuple?: []; params?: {} }
    'tracks.index': { paramsTuple?: []; params?: {} }
    'tracks.explore': { paramsTuple?: []; params?: {} }
    'tracks.create': { paramsTuple?: []; params?: {} }
    'tracks.store': { paramsTuple?: []; params?: {} }
    'tracks.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.edit': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.update': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.destroy': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.join': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.leave': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.transfer_ownership': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.unlock': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.request_access': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.members.approve': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'memberId': ParamValue} }
    'tracks.members.reject': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'memberId': ParamValue} }
    'tracks.members.remove': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'memberId': ParamValue} }
    'realtime.events': { paramsTuple?: []; params?: {} }
    'lessons.store': { paramsTuple: [ParamValue]; params: {'trackUuid': ParamValue} }
    'lessons.update': { paramsTuple: [ParamValue,ParamValue]; params: {'trackUuid': ParamValue,'uuid': ParamValue} }
    'lessons.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'trackUuid': ParamValue,'uuid': ParamValue} }
    'lessons.toggle_progress': { paramsTuple: [ParamValue,ParamValue]; params: {'trackUuid': ParamValue,'uuid': ParamValue} }
    'lessons.save_note': { paramsTuple: [ParamValue,ParamValue]; params: {'trackUuid': ParamValue,'uuid': ParamValue} }
    'videos.index': { paramsTuple?: []; params?: {} }
    'videos.create': { paramsTuple?: []; params?: {} }
    'videos.store': { paramsTuple?: []; params?: {} }
    'videos.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'notifications.index': { paramsTuple?: []; params?: {} }
    'notifications.mark_all_read': { paramsTuple?: []; params?: {} }
    'notifications.mark_read': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'notifications.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'admin.users': { paramsTuple?: []; params?: {} }
    'admin.users.toggle_role': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'admin.videos': { paramsTuple?: []; params?: {} }
    'admin.videos.destroy': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
  }
  GET: {
    'home': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'profiles.me': { paramsTuple?: []; params?: {} }
    'profiles.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'search.index': { paramsTuple?: []; params?: {} }
    'search.suggest': { paramsTuple?: []; params?: {} }
    'tracks.index': { paramsTuple?: []; params?: {} }
    'tracks.explore': { paramsTuple?: []; params?: {} }
    'tracks.create': { paramsTuple?: []; params?: {} }
    'tracks.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.edit': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'realtime.events': { paramsTuple?: []; params?: {} }
    'videos.index': { paramsTuple?: []; params?: {} }
    'videos.create': { paramsTuple?: []; params?: {} }
    'videos.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'notifications.index': { paramsTuple?: []; params?: {} }
    'admin.users': { paramsTuple?: []; params?: {} }
    'admin.videos': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'home': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'profiles.me': { paramsTuple?: []; params?: {} }
    'profiles.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'search.index': { paramsTuple?: []; params?: {} }
    'search.suggest': { paramsTuple?: []; params?: {} }
    'tracks.index': { paramsTuple?: []; params?: {} }
    'tracks.explore': { paramsTuple?: []; params?: {} }
    'tracks.create': { paramsTuple?: []; params?: {} }
    'tracks.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.edit': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'realtime.events': { paramsTuple?: []; params?: {} }
    'videos.index': { paramsTuple?: []; params?: {} }
    'videos.create': { paramsTuple?: []; params?: {} }
    'videos.show': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'notifications.index': { paramsTuple?: []; params?: {} }
    'admin.users': { paramsTuple?: []; params?: {} }
    'admin.videos': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'new_account.store': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'tracks.store': { paramsTuple?: []; params?: {} }
    'tracks.join': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.transfer_ownership': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.unlock': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.request_access': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.members.approve': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'memberId': ParamValue} }
    'tracks.members.reject': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'memberId': ParamValue} }
    'lessons.store': { paramsTuple: [ParamValue]; params: {'trackUuid': ParamValue} }
    'lessons.toggle_progress': { paramsTuple: [ParamValue,ParamValue]; params: {'trackUuid': ParamValue,'uuid': ParamValue} }
    'lessons.save_note': { paramsTuple: [ParamValue,ParamValue]; params: {'trackUuid': ParamValue,'uuid': ParamValue} }
    'videos.store': { paramsTuple?: []; params?: {} }
    'notifications.mark_all_read': { paramsTuple?: []; params?: {} }
    'notifications.mark_read': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'admin.users.toggle_role': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
  }
  PUT: {
    'profiles.update': { paramsTuple?: []; params?: {} }
    'tracks.update': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'lessons.update': { paramsTuple: [ParamValue,ParamValue]; params: {'trackUuid': ParamValue,'uuid': ParamValue} }
  }
  DELETE: {
    'tracks.destroy': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.leave': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
    'tracks.members.remove': { paramsTuple: [ParamValue,ParamValue]; params: {'uuid': ParamValue,'memberId': ParamValue} }
    'lessons.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'trackUuid': ParamValue,'uuid': ParamValue} }
    'notifications.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.videos.destroy': { paramsTuple: [ParamValue]; params: {'uuid': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}