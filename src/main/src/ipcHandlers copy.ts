import { ipcMain, dialog, shell } from 'electron'
import './ipc/openDirectoryDialogIPC'
import path from 'path'
import { spawn, ChildProcess } from 'child_process'
import { findStereoDevice } from './utils/getStereoDevice'
import { getFfmpegPath } from './utils/getFfmpegPath'
import { getHelpFilePath } from './utils/getHelpFilePath'
import fs from 'fs'

let ffmpegProcess: ChildProcess | null
let isRecording = false
let outputPath = ''
let audioDevice = ''

ipcMain.handle(
  'start-recording',
  async (_event, { recordAudio = false, savePath = '', highFps = false }) => {
    const args: string[] = []
    const ffmpegPath = getFfmpegPath()

    // Definir la ruta de guardado por defecto en Videos/ScarletFrame
    const videosDir = path.join(process.env.USERPROFILE || '', 'Videos')
    const scarletFrameDir = path.join(videosDir, 'ScarletFrame')

    // Crear la carpeta ScarletFrame si no existe
    try {
      if (!fs.existsSync(scarletFrameDir)) {
        fs.mkdirSync(scarletFrameDir, { recursive: true })
      }
    } catch (error) {
      console.error('Error al crear la carpeta ScarletFrame:', error)
      return {
        success: false,
        message: 'No se pudo crear la carpeta de destino para los videos'
      }
    }

    // Usar la carpeta ScarletFrame como destino por defecto
    const finalSavePath = scarletFrameDir || savePath
    outputPath = path.join(finalSavePath, `scarletframe-${Date.now()}.mp4`)

    if (isRecording) {
      return dialog.showMessageBoxSync({
        title: 'Error',
        message: 'Ya hay una grabación en curso.',
        type: 'warning'
      })
    }

    try {
      if (recordAudio) {
        audioDevice = findStereoDevice()?.alternativeNames[0] ?? ''
        if (audioDevice) {
          args.push(
            '-f',
            'gdigrab',
            '-framerate',
            `${highFps ? '60' : '40'}`,
            '-i',
            'desktop',
            '-f',
            'dshow',
            '-i',
            `audio=${audioDevice}`,
            '-r',
            `${highFps ? '60' : '40'}`,
            '-c:v',
            'libx264',
            '-preset',
            'ultrafast',
            '-vf',
            'scale=1280x720',
            '-c:a',
            'copy',
            '-pix_fmt',
            'yuv420p',
            outputPath
          )
          console.log(audioDevice)
          console.log(args)
        } else {
          const result = await dialog.showMessageBox({
            type: 'question',
            title: 'Dispositivo de audio no encontrado',
            message: 'No se encontró "Stereo Mix" para grabar audio del sistema',
            detail: '¿Deseas ver las instrucciones para activarlo o continuar sin audio?',
            buttons: ['Ver ayuda', 'Continuar sin audio', 'Cancelar'],
            defaultId: 0,
            cancelId: 2
          })

          if (result.response === 0) {
            // Abrir ayuda en el navegador
            const helpPath = getHelpFilePath()
            await shell.openPath(helpPath)
            return {
              success: false,
              message: 'Por favor, active Stereo Mix usando la guía de ayuda.'
            }
          } else if (result.response === 2) {
            return {
              success: false,
              message: 'Grabación cancelada.'
            }
          }
        }
      } else {
        args.push(
          '-f',
          'gdigrab',
          '-framerate',
          `${highFps ? '60' : '40'}`,
          '-i',
          'desktop',
          '-r',
          `${highFps ? '60' : '40'}`,
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
          '-vf',
          'scale=1280x720',
          '-c:a',
          'copy',
          '-pix_fmt',
          'yuv420p',
          outputPath
        )
      }

      ffmpegProcess = spawn(ffmpegPath, args, {
        stdio: ['pipe', 'pipe', 'pipe']
      })

      isRecording = true

      ffmpegProcess.on('close', (code) => {
        if (code !== 0 && code !== 255) {
          console.warn(`FFmpeg cerrado con código: ${code}`)
        }
        isRecording = false
      })

      ffmpegProcess.on('error', (err) => {
        console.error('Error en FFmpeg:', err)
        isRecording = false
      })

      return { success: true, outputPath }
    } catch (error) {
      dialog.showMessageBoxSync({
        title: 'ERROR',
        type: 'error',
        message: 'Error al iniciar grabación:'
      })
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Error desconocido'
      }
    }
  }
)

// El resto del código permanece igual...
ipcMain.handle('stop-recording', async () => {
  if (!isRecording || !ffmpegProcess) {
    await dialog.showMessageBox({
      type: 'error',
      title: 'Error al detener grabación',
      message: 'No hay grabación en progreso',
      buttons: ['Aceptar']
    })
    return { success: false }
  }

  try {
    ffmpegProcess.stdin?.write('q')
    ffmpegProcess.stdin?.end()

    // Esperar a que el proceso termine correctamente
    const exitCode = await new Promise<number | null>((resolve) => {
      ffmpegProcess?.on('close', (code) => resolve(code))

      setTimeout(() => {
        if (ffmpegProcess && !ffmpegProcess.killed) {
          ffmpegProcess.kill('SIGKILL')
          resolve(null)
        }
      }, 3000)
    })

    if (exitCode !== 0 && exitCode !== 255 && exitCode !== null) {
      throw new Error(`FFmpeg cerró con código de error: ${exitCode}`)
    }

    const fileName = path.basename(outputPath)
    const folderPath = path.dirname(outputPath)
    await dialog.showMessageBox({
      type: 'info',
      title: 'Grabación guardada',
      message: 'La grabación se guardó correctamente',
      detail: `Archivo: ${fileName}\nCarpeta: ${folderPath}`,
      buttons: ['Aceptar']
    })

    return { success: true, outputPath }
  } catch (error) {
    console.error('Error al detener grabación:', error)
    ffmpegProcess?.kill('SIGKILL')

    await dialog.showMessageBox({
      type: 'error',
      title: 'Error al guardar grabación',
      message: 'Ocurrió un error al guardar la grabación',
      detail: error instanceof Error ? error.message : 'Error desconocido',
      buttons: ['Aceptar']
    })

    return { success: false }
  } finally {
    isRecording = false
    ffmpegProcess = null
  }
})

ipcMain.handle('get-recording-status', () => ({
  isRecording,
  outputPath
}))

ipcMain.handle('get-audio-device', () => {
  return findStereoDevice()
})

ipcMain.handle('open-whatsapp', (_event, url: string) => {
  return shell.openExternal(url)
})
