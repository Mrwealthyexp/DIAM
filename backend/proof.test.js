const test = require('node:test')
const assert = require('node:assert/strict')
const {subtle} = require('node:crypto')
const service = require('./proof')

test('HTTP proof with Web Crypto and single-use challenges',async t=>{
  const server = require('./server')
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const post = (path,data,type='application/json')=>fetch('http://127.0.0.1:'+server.address().port+path,
    {method:'POST',headers:{'Content-Type':type},body:JSON.stringify(data)})
  const generate = ()=>subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify'])
  const pair = await generate()
  const {x,y} = await subtle.exportKey('jwk',pair.publicKey)
  for (const signer of [pair,await generate()]) {
    const challenge = await post('/challenge',{x,y})
    assert.equal(challenge.status,201)
    const {id,message} = await challenge.json()
    const raw = await subtle.sign({name:'ECDSA',hash:'SHA-256'},signer.privateKey,Buffer.from(message))
    const payload = {id,signature:Buffer.from(raw).toString('base64url')}
    const result = await post('/verify',payload)
    assert.equal(result.status,signer===pair?200:401)
    assert.deepEqual(await result.json(),{keyControl:signer===pair,identityVerification:false})
    assert.equal((await post('/verify',payload)).status,401)
  }
  assert.equal((await post('/challenge',{})).status,400)
  assert.equal((await post('/challenge',{},'text/plain')).status,415)
  assert.equal((await post('/challenge','a'.repeat(2049))).status,413)
  let clock=0
  const run=service(()=>clock,1)
  const first=run('/challenge',{x,y})[1]
  assert.equal(run('/challenge',{x,y})[0],429)
  clock=first.expires
  assert.equal(run('/verify',{id:first.id})[0],401)
  assert.equal(run('/challenge',{x,y})[0],201)
})
