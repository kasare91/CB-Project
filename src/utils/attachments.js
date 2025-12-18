import { generateId } from '@/utils/ids'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png']

export const createAttachment = async (file) => {
  if (!file) {
    throw new Error('No file selected.')
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Only JPEG and PNG files are supported.')
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Files must be 5MB or smaller.')
  }
  const objectURL = URL.createObjectURL(file)
  const dataUrl = await readFileAsDataURL(file)
  return {
    id: generateId(),
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    objectURL,
    dataUrl,
    uploadedAt: new Date().toISOString(),
    __temp: true,
  }
}

export const revokeAttachments = (attachments = []) => {
  attachments.forEach((attachment) => {
    if (attachment?.objectURL && attachment.objectURL.startsWith('blob:')) {
      URL.revokeObjectURL(attachment.objectURL)
    }
  })
}

export const hydrateAttachments = (attachments = []) =>
  attachments
    .filter((attachment) => attachment && typeof attachment === 'object')
    .map((attachment) => ({
      ...attachment,
      dataUrl: attachment.dataUrl || attachment.objectURL || '',
      __temp: false,
    }))

export const prepareAttachmentsForSave = (attachments = []) =>
  attachments
    .filter((attachment) => attachment && typeof attachment === 'object')
    .map((attachment) => ({
      id: attachment.id,
      fileName: attachment.fileName,
      fileSize: attachment.fileSize,
      fileType: attachment.fileType,
      objectURL: attachment.objectURL || attachment.dataUrl || '',
      dataUrl: attachment.dataUrl || attachment.objectURL || '',
      uploadedAt: attachment.uploadedAt || new Date().toISOString(),
    }))

const readFileAsDataURL = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
    reader.onerror = () => reject(new Error('Failed to read file.'))
    reader.readAsDataURL(file)
  })
