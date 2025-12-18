/**
 * Security utilities for encryption, PIN hashing, and crypto support detection
 */

const CRYPTO_ALGORITHM = 'AES-GCM'
const PBKDF2_ITERATIONS = 100000
const SALT_LENGTH = 16
const IV_LENGTH = 12

/**
 * Check if Web Crypto API is supported
 */
export const isCryptoSupported = () => {
  return typeof window !== 'undefined' && window.crypto && window.crypto.subtle
}

/**
 * Generate a random salt for password hashing
 */
export const generateSalt = () => {
  if (!isCryptoSupported()) {
    throw new Error('Web Crypto API not supported')
  }
  const array = new Uint8Array(SALT_LENGTH)
  window.crypto.getRandomValues(array)
  return arrayToBase64(array)
}

/**
 * Hash a PIN with PBKDF2
 */
export const hashPin = async (pin, salt) => {
  if (!isCryptoSupported()) {
    throw new Error('Web Crypto API not supported')
  }

  const encoder = new TextEncoder()
  const pinData = encoder.encode(pin)
  const saltData = base64ToArray(salt)

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    pinData,
    'PBKDF2',
    false,
    ['deriveBits']
  )

  const hashBuffer = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltData,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  )

  return arrayToBase64(new Uint8Array(hashBuffer))
}

/**
 * Verify a PIN against a hash
 */
export const verifyPinHash = async (pin, salt, hash) => {
  if (!pin || !salt || !hash) {
    return false
  }

  try {
    const computed = await hashPin(pin, salt)
    return computed === hash
  } catch (error) {
    console.error('PIN verification failed', error)
    return false
  }
}

/**
 * Encrypt backup data with a passphrase
 */
export const encryptBackupPayload = async (data, passphrase) => {
  if (!isCryptoSupported()) {
    throw new Error('Web Crypto API not supported')
  }

  const encoder = new TextEncoder()
  const plaintext = encoder.encode(JSON.stringify(data))

  // Generate random salt and IV
  const salt = new Uint8Array(SALT_LENGTH)
  window.crypto.getRandomValues(salt)

  const iv = new Uint8Array(IV_LENGTH)
  window.crypto.getRandomValues(iv)

  // Derive key from passphrase
  const passphraseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  )

  const key = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    passphraseKey,
    { name: CRYPTO_ALGORITHM, length: 256 },
    false,
    ['encrypt']
  )

  // Encrypt the data
  const ciphertext = await window.crypto.subtle.encrypt(
    {
      name: CRYPTO_ALGORITHM,
      iv,
    },
    key,
    plaintext
  )

  // Return encrypted payload with metadata
  return {
    encrypted: true,
    algorithm: CRYPTO_ALGORITHM,
    iterations: PBKDF2_ITERATIONS,
    salt: arrayToBase64(salt),
    iv: arrayToBase64(iv),
    ciphertext: arrayToBase64(new Uint8Array(ciphertext)),
  }
}

/**
 * Decrypt backup data with a passphrase
 */
export const decryptBackupPayload = async (encryptedData, passphrase) => {
  if (!isCryptoSupported()) {
    throw new Error('Web Crypto API not supported')
  }

  if (!encryptedData?.encrypted || !encryptedData?.ciphertext) {
    throw new Error('Invalid encrypted payload')
  }

  const encoder = new TextEncoder()
  const salt = base64ToArray(encryptedData.salt)
  const iv = base64ToArray(encryptedData.iv)
  const ciphertext = base64ToArray(encryptedData.ciphertext)

  // Derive key from passphrase
  const passphraseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  )

  const key = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: encryptedData.iterations || PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    passphraseKey,
    { name: CRYPTO_ALGORITHM, length: 256 },
    false,
    ['decrypt']
  )

  // Decrypt the data
  const plaintext = await window.crypto.subtle.decrypt(
    {
      name: CRYPTO_ALGORITHM,
      iv,
    },
    key,
    ciphertext
  )

  const decoder = new TextDecoder()
  const jsonString = decoder.decode(plaintext)
  return JSON.parse(jsonString)
}

/**
 * Convert Uint8Array to Base64 string
 */
const arrayToBase64 = (array) => {
  return btoa(String.fromCharCode(...array))
}

/**
 * Convert Base64 string to Uint8Array
 */
const base64ToArray = (base64) => {
  const binary = atob(base64)
  const array = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i)
  }
  return array
}
