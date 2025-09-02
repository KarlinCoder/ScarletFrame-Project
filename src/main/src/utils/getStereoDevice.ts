import { execSync } from 'child_process'
import { getFfmpegPath } from './getFfmpegPath'

export interface IFfmpegDevice {
  name: string
  type: 'video' | 'audio' | 'none'
  alternativeNames: string[]
}

export const getAudioDevices = (): IFfmpegDevice[] | [] => {
  const ffmpegPath = getFfmpegPath()

  const outputFromFFMPEG = execSync(
    `${ffmpegPath} -list_devices true -f dshow -i dummy 2>&1`
  ).toString()
  const lines = outputFromFFMPEG.split('\n')
  const devices: IFfmpegDevice[] = []

  let currentDevice: IFfmpegDevice | null = null

  for (const line of lines) {
    const deviceMatch = line.match(/\[dshow @ [0-9a-f]+\] "(.*?)" \((video|audio|none)\)/)

    if (deviceMatch) {
      currentDevice = {
        name: deviceMatch[1],
        type: deviceMatch[2] as 'video' | 'audio' | 'none',
        alternativeNames: []
      }

      devices.push(currentDevice)
    } else if (currentDevice && line.includes('Alternative name')) {
      const altNameMatch = line.match(/Alternative name "(.*)"/)

      if (altNameMatch) {
        currentDevice.alternativeNames.push(altNameMatch[1])
      }
    }
  }

  if (devices.length > 0) {
    return devices
  } else {
    return []
  }
}

export const findStereoDevice = (): IFfmpegDevice | null => {
  const stereoMixNames = [
    'Stereo Mix',
    'Mezcla estéreo',
    'What U Hear',
    'Wave Out Mix',
    'Mono Mix',
    'Entrada de línea',
    'Line Input',
    'Mix',
    'Loopback'
  ]

  const devices = getAudioDevices()

  for (const device of devices) {
    if (stereoMixNames.some((name) => device.name.includes(name))) {
      return device
    }
  }

  for (const device of devices) {
    for (const altName of device.alternativeNames) {
      if (stereoMixNames.some((name) => altName.includes(name))) {
        return device
      }
    }
  }

  return null
}
