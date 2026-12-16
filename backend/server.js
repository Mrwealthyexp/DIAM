const http = require('node:http')
const proof = require('./proof')()
const server = http.createServer({requestTimeout:10000}, async (req,res)=>{
  res.setHeader('Content-Type','application/json')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  function send(status,data) {
    res.writeHead(status)
    res.end(JSON.stringify(data))
  }
  if (req.method==='GET' && req.url==='/health') {
    return send(200,{status:'ok',service:'DIAM',identityVerification:false})
  }
  if (req.method!=='POST' || !['/challenge','/verify'].includes(req.url)) {
    return send(404,{error:'Not found'})
  }
  if (req.headers['content-type']?.split(';')[0].trim()!=='application/json') {
    return send(415,{error:'Expected JSON'})
  }
  try {
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > 2048) return send(413,{error:'Body too large'})
      chunks.push(chunk)
    }
    send(...proof(req.url,JSON.parse(Buffer.concat(chunks).toString())))
  } catch {
    send(400,{error:'Invalid request'})
  }
})
if (require.main===module) server.listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1')
module.exports=server
