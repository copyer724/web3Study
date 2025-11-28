import { SignJWT, jwtVerify } from 'jose' 
// jsonwebtoken 不支持 Edge Runtime，所以使用 jose, Edge Runtime 中的 node 不是完整版

const SECRET = process.env.NEXT_PUBLIC_JWT_SECRET!
const TTL = process.env.NEXT_PUBLIC_JWT_TTL!

/**
 * 将时间字符串转换为 jose 支持的格式
 * jose 支持: '1h', '1d', '1w' 等格式
 */
function normalizeExpiresIn(ttl: string): string {
  return ttl.toLowerCase()
}

const normalizedTTL = normalizeExpiresIn(TTL)

// 将字符串密钥转换为 Uint8Array（jose 要求）
function getSecretKey(): Uint8Array {
  const encoder = new TextEncoder()
  return encoder.encode(SECRET)
}

/**
 * 签名 JWT token
 * 支持 Edge Runtime
 */
export async function sign(uid: string): Promise<string> {
  if (!SECRET) {
    throw new Error('JWT_SECRET 未设置')
  }
  try {
    const secretKey = getSecretKey()
    const jwt = await new SignJWT({ uid })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(normalizedTTL)
      .sign(secretKey)
    
    return jwt
  } catch (error: any) {
    console.error('JWT 签名失败:', error.message)
    throw error
  }
}

/**
 * 验证 JWT token
 * 支持 Edge Runtime
 */
export async function verify(token: string): Promise<{ uid: string }> {
  if (!SECRET) {
    throw new Error('JWT_SECRET 未设置')
  }
  try {
    const secretKey = getSecretKey()
    const { payload } = await jwtVerify(token, secretKey)
    return payload as { uid: string }
  } catch (error: any) {
    // 输出详细错误信息，方便调试
    console.error('JWT 验证失败:', {
      name: error.name,
      message: error.message,
      code: error.code,
    })
    throw error
  }
}