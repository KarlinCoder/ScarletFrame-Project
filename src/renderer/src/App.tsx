import { useEffect, useState, useRef } from 'react'
import background from './assets/background.jpg'
import { TopBar } from './components/TopBar'
import { BiLoader } from 'react-icons/bi'
import { FaWhatsapp } from 'react-icons/fa'

const buttonClassname =
  'relative bg-[#d2242c] text-neutral-100 w-fit font-[Oswald] -skew-x-5 text-2xl h-[40px] px-[70px] hover:scale-103 transition-transform duration-100 cursor-pointer active:scale-100'

interface Settings {
  highFps: boolean
  recordAudio: boolean
}

const App = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false) // Nuevo estado para procesamiento
  const [statusText, setStatusText] = useState('Detenido')
  const [settings, setSettings] = useState<Settings>({
    highFps: false,
    recordAudio: false
  })
  const [highFps, setHighFps] = useState(false)
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const checkStatus = async () => {
      if (!isRecording && !isProcessing) return

      try {
        const status = await window.recorderAPI.getRecordingStatus()

        // Solo actualizar si el estado cambió
        if (status.isRecording !== isRecording || status.message !== statusText) {
          setIsRecording(status.isRecording)
          setStatusText(status.message)
        }
      } catch (err) {
        console.error('Error al obtener estado:', err)
      }
    }

    // Intervalo más corto para mejor respuesta
    recordingTimerRef.current = setInterval(checkStatus, 300)

    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }
    }
  }, [isRecording, isProcessing, statusText])

  const toggleSystemAudio = () => {
    if (!isRecording && !isProcessing) {
      setSettings((prev) => ({ ...prev, recordAudio: !prev.recordAudio }))
    }
  }

  const startRecording = async () => {
    if (isRecording || isProcessing) return

    try {
      const result = await window.recorderAPI.startRecording({
        fpsRate: settings.highFps ? 60 : 30,
        recordAudio: settings.recordAudio
      })

      if (result.success) {
        setIsRecording(true)
        setIsProcessing(false)
        setStatusText('Grabando...')
      } else {
        alert(result.message)
      }
    } catch (error: any) {
      console.error('Error al iniciar:', error)
      alert(`Error: ${error.message || 'Error desconocido al iniciar grabación'}`)
    }
  }

  const stopRecording = async () => {
    if (!isRecording || isProcessing) return

    // Cambiar estado inmediatamente
    setIsProcessing(true)
    setStatusText('Guardando...')

    try {
      const result = await window.recorderAPI.stopRecording()
      setIsRecording(false)

      if (result.success) {
        setIsProcessing(false)
        setStatusText('Detenido')

        if (result.videoPath) {
          alert(`✅ Grabación guardada en:\n${result.videoPath}`)
        }
      } else {
        setIsProcessing(false)
        alert(result.message)
      }
    } catch (error: any) {
      setIsProcessing(false)
      console.error('Error al detener:', error)
      alert(`Error: ${error.message || 'Error desconocido al detener grabación'}`)
    }
  }

  return (
    <div
      style={{ backgroundImage: `url(${background})` }}
      className="relative bg-cover w-dvw h-dvh bg-amber-300 select-none"
    >
      <TopBar />

      <div className="p-4 flex flex-col gap-2 w-fit">
        <button className="relative h-[40px]">
          <button
            disabled={isProcessing}
            onClick={isRecording ? stopRecording : startRecording}
            className={buttonClassname}
          >
            <span className="absolute inset-x-0 top-1 skew-x-5">
              {isRecording ? 'DETENER' : 'GRABAR'}
            </span>
          </button>

          {isRecording && !isProcessing && (
            <div className="absolute left-38 top-3.5 w-4 h-4 skew-x-5 bg-red-500 animate-pulse rounded-full"></div>
          )}

          {isRecording && isProcessing && (
            <div className="absolute left-37 animate-spin top-3">
              <BiLoader className="w-[22px] h-[22px] text-red-500" />
            </div>
          )}
        </button>
        <button
          onClick={toggleSystemAudio}
          disabled={isRecording}
          className={`${buttonClassname} ${
            settings.recordAudio && !isRecording ? '!bg-green-600 hover:!bg-green-500' : ''
          } disabled:bg-neutral-500 disabled:scale-100 disabled:cursor-default`}
        >
          <span className="absolute inset-x-0 top-1 skew-x-5 flex items-center justify-center gap-1">
            AUDIO
            {settings.recordAudio && (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </span>
        </button>

        <label className="flex gap-2">
          <p className="text-red-300 text-[14px] uppercase font-[Oswald]">TURBO (60 FPS)</p>
          <input
            type="checkbox"
            checked={highFps}
            onChange={(e) => setHighFps(e.target.checked)}
            className="cursor-pointer accent-red-400 h-4 w-4 mt-0.5"
          />
        </label>
      </div>

      <footer className="absolute bottom-2 px-5 mb-2 flex justify-between items-end w-full h-fit">
        <p className="text-white/50 text-[10px]">Developed by KarlinCoder</p>
        <div className="relative">
          <p className="text-[11px] text-white/60 absolute bottom-9 left-[13px]">
            Propiedad de David
          </p>
          <button
            onClick={() => window.electronAPI.openWhatsapp('https://wa.me/5351685773')}
            className="flex items-center gap-1 justify-between text-white bg-green-600 rounded-full w-fit px-3 py-2 hover:scale-104 transition-transform duration-100 cursor-pointer active:scale-100"
          >
            <FaWhatsapp size={20} />
            <p className="text-[12px]">+53 52662128</p>
          </button>
        </div>
      </footer>
    </div>
  )
}

export default App
