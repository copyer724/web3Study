import CryptoJS from "crypto-js";

const AES_KEY = CryptoJS.enc.Utf8.parse('1234567890123456'); // 16/24/32 字节
const AES_IV  = CryptoJS.enc.Utf8.parse('1234567890123456'); // 16 字节

/**
 * aes encrypt
 * @param plain 
 * @returns 
 */
export function aesEncrypt(plain: string): string {
  const data = CryptoJS.enc.Utf8.parse(plain);
  const encrypted = CryptoJS.AES.encrypt(data, AES_KEY, {
    iv: AES_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });
  return encrypted.toString();
}

/**
 * aes decrypt
 * @param cipher 
 * @returns 
 */
export function aesDecrypt(cipher: string): string {
  const decrypt = CryptoJS.AES.decrypt(cipher, AES_KEY, {
    iv: AES_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });
  return CryptoJS.enc.Utf8.stringify(decrypt);
}