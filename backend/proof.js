const { randomBytes, createPublicKey, verify } = require('node:crypto')

function decode(value, size) {
  if (typeof value !== 'string') throw Error()
  const bytes = Buffer.from(value, 'base64url')
  if (bytes.length !== size || bytes.toString('base64url') !== value) throw Error()
  return bytes
}

module.exports = function proofService(now = Date.now, capacity = 512) {
  const pending = new Map()
  return function handle(path, data) {
    const time = now()
    for (const [id, record] of pending) {
      if (record.expires <= time) pending.delete(id)
    }
    if (path === '/challenge') {
      const {x,y} = data
      decode(x,32)
      decode(y,32)
      const key = createPublicKey({format:'jwk',key:{kty:'EC',crv:'P-256',x,y}})
      if (pending.size >= capacity) return [429,{error:'Retry later'}]
      const id = randomBytes(32).toString('base64url')
      const expires = time + 120000
      const message = ['DIAM local key check v1',x,y,id,expires].join('\n')
      pending.set(id,{key,message,expires})
      return [201,{id,message,expires}]
    }
    const {id,signature} = data
    const record = pending.get(id)
    pending.delete(id)
    const ok = record && verify('sha256',Buffer.from(record.message),
      {key:record.key,dsaEncoding:'ieee-p1363'},decode(signature,64))
    return [ok ? 200 : 401,{keyControl:!!ok,identityVerification:false}]
  }
}
