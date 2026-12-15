// Trae la tasa de elTOQUE, la firma y escribe tasas.json. Las llaves vienen de secretos del repositorio.
const nacl=require('tweetnacl'),fs=require('fs');
const b=u=>Buffer.from(u).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub=s=>Uint8Array.from(Buffer.from(s.replace(/-/g,'+').replace(/_/g,'/'),'base64'));
(async()=>{
  const tok=process.env.ELTOQUE_TOKEN,sk=process.env.RATE_SK;
  if(!tok||!sk){console.log('Faltan secretos');process.exit(1)}
  const r=await fetch('https://tasas.eltoque.com/v1/trmi',{headers:{Authorization:'Bearer '+tok}});
  if(!r.ok){console.log('HTTP',r.status);process.exit(1)}
  const j=await r.json(),t=j.tasas||j.rates||j,u=parseFloat(t.USD),e=parseFloat(t.ECU!=null?t.ECU:t.EUR);
  if(!(u>0)||u>100000){console.log('formato raro');process.exit(1)}
  const pb=Buffer.from(JSON.stringify(['T',u,e>0?e:0,Math.floor(Date.now()/60000)]));
  fs.writeFileSync('tasas.json',JSON.stringify({t:'MK1T.'+b(pb)+'.'+b(nacl.sign.detached(pb,ub(sk)))})+'\n');
  console.log('tasas.json actualizado');
})();
