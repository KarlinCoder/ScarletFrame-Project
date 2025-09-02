import { useEffect, useState } from 'react'
import logo from '../assets/icon.png'
import { HiOutlineMinus, HiOutlineX } from 'react-icons/hi'
import { motion, AnimatePresence } from 'framer-motion'

export const TopBar = () => {
  // const { closeApp, minimizeApp } = window.electron
  const [showExitModal, setShowExitModal] = useState(false)

  const handleConfirmQuit = () => window.electronAPI.closeApp()
  const handleCancelQuit = () => setShowExitModal(false)

  const handleMinimize = () => {
    window.electronAPI.minimizeApp()
  }

  const handleQuit = () => {
    setShowExitModal(true)
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F4' && e.altKey) {
        e.preventDefault()
        setShowExitModal(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
  return (
    <>
      <div className="draggable-bar-cm w-full bg-black/80 text-neutral-100 flex justify-between items-center py-1 border-b border-white/20">
        <div className="flex px-4 gap-1 items-center">
          <img src={logo} className="h-5 w-5 border-red-50 mt-0.5" />
          <div className="font-[Oswald] text-lg tracking-wide">
            Scarlet<span className="text-red-400 font-semibold">Frame</span>
          </div>
        </div>
        <div className="flex items-center gap-1 pr-2">
          <button
            onClick={handleMinimize}
            className="text-neutral-300 hover:bg-white/10 rounded-sm p-1 transition-colors duration-150 cursor-pointer"
          >
            <HiOutlineMinus size={18} />
          </button>
          <button
            onClick={handleQuit}
            className="text-neutral-300 hover:bg-red-500/80 rounded-sm p-1 transition-colors duration-150 cursor-pointer"
          >
            <HiOutlineX size={20} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showExitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
          >
            <div className="fixed inset-0" onClick={handleCancelQuit} aria-hidden="true" />

            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="relative bg-[#0d0d0d] border border-[#1f1f1f] p-6 rounded-lg max-w-sm w-full mx-4 shadow-xl shadow-red-900/10"
            >
              <div className="text-center mb-1">
                <h3 className="text-2xl font-bold text-white font-[Oswald] tracking-wide">
                  SCARLET<span className="text-red-500">FRAME</span>
                </h3>
              </div>

              <div className="text-center mb-6">
                <p className="text-gray-300">¿Estás seguro que deseas salir?</p>
              </div>

              <div className="flex justify-center gap-2">
                <button
                  onClick={handleCancelQuit}
                  className="px-5 py-2 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-gray-300 border border-[#2a2a2a] rounded-md transition-all duration-200 hover:border-gray-600"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmQuit}
                  className="px-5 py-2 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-md transition-all duration-200 shadow-md shadow-red-900/30 hover:shadow-red-900/40 border border-red-800"
                >
                  Salir
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
