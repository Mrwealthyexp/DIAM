// Minimal service foundation; identity verification is deliberately not implemented.
const http = require('node:http');
const port = Number(process.env.PORT || 3000);
const server = http.createServer((req,res)=>{
  res.setHeader('Content-Type','application/json');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method==='GET' && req.url==='/health'){
    res.end(JSON.stringify({status:'ok',service:'DIAM',identityVerification:false}));
  } else {
    res.statusCode=404;
    res.end(JSON.stringify({error:'Not found'}));
  }
});
if(require.main===module) server.listen(port,process.env.HOST || '127.0.0.1');
module.exports=server;
