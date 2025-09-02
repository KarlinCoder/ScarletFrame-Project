import { app } from 'electron'
import path from 'path'

export const getHelpFilePath = (): string => {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'app.asar.unpacked', 'resources', 'help.html')
    : path.join(__dirname, '../../resources/help.html')
}
