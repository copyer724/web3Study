import { SignJWT, jwtVerify } from 'jose' 

const JWT_SECRET = process.env.NEXT_PUBLIC_JWT_SECRET!
const JWT_TTL = process.env.NEXT_PUBLIC_JWT_TTL!

/**
 * 将时间字符串转换为 jose 支持的格式
 * jose 支持: '1h', '1d', '1w' 等格式
 */
function normalizeExpiresIn(ttl: string): string {
  return ttl.toLowerCase()
}

const normalizedTTL = normalizeExpiresIn(JWT_TTL)

/**
 * 将字符串密钥转换为 Uint8Array（jose 要求）
 */
const transformSecretKey = (secretKey: string): Uint8Array => {
  return new TextEncoder().encode(secretKey)
}

/**
 * 签名 token
 */
export async function sign(uid: string): Promise<string> {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET 未设置')
  }
  try {
    const secretKey = transformSecretKey(JWT_SECRET)
    const jwt = await new SignJWT({ uid })
      .setProtectedHeader({ alg: 'HS256' }) // 算法
      .setIssuedAt() // 签发时间 (iat)
      .setExpirationTime(normalizedTTL)
      .sign(secretKey)
    return jwt
  } catch (error: any) {
    console.error('JWT 签名失败:', error.message)
    throw error
  }
}

/**
 * 验证 token
 */
export async function verify(token: string): Promise<{ uid: string }> {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET 未设置')
  }
  try {
    const secretKey = transformSecretKey(JWT_SECRET)
    const { payload } = await jwtVerify(token, secretKey)
    return payload as { uid: string }
  } catch (error: any) {
    console.error('JWT 验证失败:', error.message)
    throw error
  }
}