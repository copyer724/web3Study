import jwt from "jsonwebtoken"

const SECRET = process.env.NEXT_PUBLIC_JWT_SECRET!
const TTL = process.env.NEXT_PUBLIC_JWT_TTL! 

export const sign = (uid: string) =>
  jwt.sign({ uid }, SECRET, { expiresIn: TTL as any }) // JWT 没有导出 expiresIn 的类型，没办法匹配

export const verify = (token: string) =>
  jwt.verify(token, SECRET) as { uid: string }