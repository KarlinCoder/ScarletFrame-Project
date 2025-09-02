import { electronAPI } from '@electron-toolkit/preload'
import { contextBridge, ipcRenderer } from 'electron'

interface RecordingOptions {
  fpsRate?: number
  recordAudio?: boolean
}

interface RecordingResponse {
  success: boolean
  message: string
  videoPath?: string
}

interface RecordingStatus {
  isRecording: boolean
  message: string
  outputPath?: string
}

interface DirectoryDialogResult {
  canceled: boolean
  filePaths: string[]
  path?: string
}

interface AppSettings {
  customPath: string
  highFps: boolean
  recordAudio: boolean
}

declare global {
  interface Window {
    recorderAPI: {
      startRecording: (options: RecordingOptions) => Promise<RecordingResponse>
      stopRecording: () => Promise<RecordingResponse>
      getRecordingStatus: () => Promise<RecordingStatus>
    }
    electronAPI: {
      closeApp: () => void
      minimizeApp: () => void
      getSettings: () => Promise<AppSettings>
      saveSettings: (settings: AppSettings) => Promise<void>
      openDirectoryDialog: () => Promise<DirectoryDialogResult>
      openWhatsapp: (url: string) => Promise<void>
    }
  }
}

const api = {}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('recorderAPI', {
      startRecording: (options: RecordingOptions) => ipcRenderer.invoke('start-recording', options),
      stopRecording: () => ipcRenderer.invoke('stop-recording'),
      getRecordingStatus: () => ipcRenderer.invoke('get-recording-status')
    })

    contextBridge.exposeInMainWorld('electronAPI', {
      closeApp: () => ipcRenderer.invoke('close-app'),
      minimizeApp: () => ipcRenderer.invoke('minimize-app'),
      openWhatsapp: (url: string) => ipcRenderer.invoke('open-whatsapp', url)
    })
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
