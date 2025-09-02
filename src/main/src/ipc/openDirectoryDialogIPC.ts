import { ipcMain, dialog } from 'electron'

ipcMain.handle('open-directory-dialog', async () => {
  try {
    const result = await dialog.showOpenDialog({
      defaultPath: 'C:/',
      title: 'Elija un directorio para almacenar sus grabaciones',
      buttonLabel: 'Seleccionar directorio',
      properties: ['openDirectory']
    })

    // Retornar un objeto que coincida con lo que espera tu frontend
    return {
      canceled: result.canceled,
      filePaths: result.filePaths,
      // Para compatibilidad con el código existente
      path: result.filePaths[0] || ''
    }
  } catch (error) {
    console.error('Error en el diálogo de directorio:', error)
    return {
      canceled: true,
      filePaths: [],
      path: ''
    }
  }
})
