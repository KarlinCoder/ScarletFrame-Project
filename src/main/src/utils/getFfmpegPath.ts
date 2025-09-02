import { app } from 'electron'
import path from 'path'

export const getFfmpegPath = (): string => {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'app.asar.unpacked', 'resources', 'bin', 'ffmpeg.exe')
    : path.join(__dirname, '../../resources/bin/ffmpeg.exe')
}
