declare module '*.jpg' {
  const src: string
  export default src
}
declare module '*.png' {
  const src: string
  export default src
}

interface RecordingOptions {
  fps?: number
  recordSystemAudio?: boolean
}

interface RecordingResponse {
  success: boolean
  message?: string
  videoPath?: string
  error?: string
}

interface RecordingStatus {
  isRecording: boolean
  message: string
}

interface ElectronAPI {
  // Funciones de ventana
  closeApp: () => Promise<void>
  minimizeApp: () => Promise<void>

  // Funciones de grabación
  startRecording: (options?: RecordingOptions) => Promise<RecordingResponse>
  stopRecording: () => Promise<RecordingResponse>
  getRecordingStatus: () => Promise<RecordingStatus>

  // Comunicación básica
  ping: () => Promise<void>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
    videoBuffer: any
  }
}
