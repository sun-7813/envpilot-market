import { createHash, sign } from "node:crypto"
import assert from "node:assert/strict"
export const magic=Buffer.from("EPP3\r\n")
export const directory=Buffer.from("EPM3\r\n")
export const digest=data=>createHash("sha256").update(data).digest("hex")
// Ed25519 over the exact wire payload and an independent domain for each purpose.
export function seal(body,key,header=magic) {
  assert(key.asymmetricKeyType==="ed25519" && key.type==="private")
  const payload=Buffer.from(JSON.stringify(body))
  assert(payload.length<=1024*1024)
  const publicKey=Buffer.from(key.export({format:"jwk"}).x,"base64url")
  const signature=sign(null,Buffer.concat([header,payload]),key)
  return Buffer.concat([header,publicKey,signature,payload])
}
