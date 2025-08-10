// src/app/core/utils/aes.util.ts
import { environment } from '../../../environments/environment';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export const AesUtil = () => {
  async function getKey(): Promise<CryptoKey> {
    return crypto.subtle.importKey(
      'raw',
      textEncoder.encode(environment.aes.key), // must be 32 bytes for AES-256
      { name: 'AES-CBC' },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encrypt(plainText: string): Promise<string> {
    const key = await getKey();
    const iv = textEncoder.encode(environment.aes.vec); // must be 16 bytes
    const encryptedBuffer = await crypto.subtle.encrypt(
      { name: 'AES-CBC', iv },
      key,
      textEncoder.encode(plainText)
    );
    return btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer))); // Base64
  }

  async function decrypt(base64Cipher: string | null): Promise<string> {
    if (!base64Cipher) {
      throw new Error('No cipher text provided for decryption');
    }

    const key = await getKey();
    const iv = textEncoder.encode(environment.aes.vec);
    const encryptedBytes = Uint8Array.from(
      atob(base64Cipher),
      c => c.charCodeAt(0)
    );
    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: 'AES-CBC', iv },
      key,
      encryptedBytes
    );
    return textDecoder.decode(decryptedBuffer);
  }

  return { encrypt, decrypt };
};
