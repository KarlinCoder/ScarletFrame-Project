import { electronApi } from './index'

interface IApi {
  getDir: () => Promise<void>
  texto: string
}

declare global {
  interface Window {
    electron: electronApi
    api: unknown
  }
}
