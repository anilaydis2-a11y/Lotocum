const L=require('./models.js'), fs=require('fs'),{randomInt}=require('node:crypto'),{execFileSync}=require('node:child_process')
const sources=[['ON-NUMARA-SISAL',11],['SANS-TOPU-SISAL',10],['SUPER-LOTO-SISAL',12],['SAYISAL-LOTO-SISAL',9]]
const read=()=>JSON.parse(fs.readFileSync('data.js','utf8').replace(/^\s*const draws\s*=/,'').replace(/;\s*$/,''))
function fetchText(url){
 return execFileSync('curl',['-fsSL','--max-time','22','--retry','1',url],{maxBuffer:5e6}).toString('latin1')
}
function check(i,r){
 const [,n,k]=L.games[i],v=r.slice(2,2+k)
 if(new Date(r[0]).toISOString().slice(0,10)!==r[0]||!Number.isInteger(r[1])||r[1]<1||new Set(v).size!==k||v.some(x=>!Number.isInteger(x)||x<1||x>n)||r.length!==[25,9,9,11][i])throw Error('Geçersiz kayıt '+r[0])
 if(i===1&&(!Number.isInteger(r[7])||r[7]<1||r[7]>14))throw Error('Ek sayı')
 if(i===3&&(v.includes(r[8])||[r[8],r[9]??1].some(x=>!Number.isInteger(x)||x<1||x>90)))throw Error('Joker / SüperStar')
}
function update(i,rows,today){
 const [slug,id]=sources[i],url='https://www.lototurkiye.com/'+slug+'/CEKILIS-TABLOLARI/'+id
 const html=fetchText(url)
 const latest=Number([...html.matchAll(/menucount[^>]*CEKILIS-SONUCLARI\/\d+\/(\d+)/g)].at(-1)?.[1])
 const count=rows.filter(r=>r[0]>='2020-08-01').length
 if(!latest||latest<count||latest-count>500)throw Error('Kaynak sıra numarası uyumsuz')
 const additions=[]
 for(let end=latest;end>count;end-=10){
  const page=fetchText(url+'/3/'+end)
  for(const text of page.split(/\/CEKILIS-SONUCLARI\/\d+\/\d+"><b>/).slice(1)){
   const [,num,index,d,m,y]=text.match(/^(\d+).*?\[(\d+)\].*?<b>(\d\d)\/(\d\d)\/(\d{4})/)||[]
   if(!index||+index<=count||+index>end)continue
   const vals=[...text.matchAll(/smb(\d+)\.gif/g)].map(m=>+m[1])
   additions[+index-count-1]=[y+'-'+m+'-'+d,+num,...vals,'İncele']
  }
 }
 let last=rows.at(-1)[0]
 for(let j=0;j<latest-count;j++){
  const r=additions[j]
  if(!r||r[0]!==L.next(i,last)||r[0]>today)throw Error('Takvim veya kaynak boşluğu '+last)
  check(i,r);last=r[0]
 }
 rows.push(...additions)
 return additions.length
}
function processGame(i,rows,book,stamp){
 const local=new Date(Date.parse(stamp)+10800000).toISOString(),today=local.slice(0,10)
 const records=book.records
 for(const rec of records){
  const row=rows.find(r=>r[0]===rec.target)
  if(row&&!rec.hits&&rec.created<rec.target+'T09:00:00.000Z'){
   rec.hits=L.score(i,rec,row);rec.result=row.slice(2,-1);rec.evaluated=stamp
  }
 }
 const done=records.filter(r=>r.hits)
 book.stats=L.metrics(i,done)
 const cutoff=rows.at(-1)[0],target=L.next(i,cutoff),w=L.weights(done)
 if(target+'T12:00'>local&&!records.some(r=>r.target===target)){
  records.push({target,created:stamp,cutoff,version:'3.2',weights:w,picks:L.predict(i,rows,w,randomInt)})
 }
 book.next=target
 book.status=target<today?'Sonuç gecikmiş':target===today&&local.slice(11,16)>='12:00'?'Sonuç bekleniyor':'Kontrol edildi'
}
function run(){
 const data=read(),state=fs.existsSync('history.js')?JSON.parse(fs.readFileSync('history.js','utf8').split('const history32 = ')[1]):data.map(()=>({records:[]}))
 let errors=0
 data.forEach((rows,i)=>{
  const b=state[i]
  rows.forEach((r,j)=>{check(i,r);if(j&&r[0]<=rows[j-1][0])throw Error('Tarih sırası')})
  try{
   const added=update(i,rows,new Date(Date.now()+10800000).toISOString().slice(0,10))
   processGame(i,rows,b,new Date().toISOString())
   if(b.status==='Sonuç gecikmiş')errors++
   console.log(L.games[i][0],added,b.status,b.next)
  }catch(e){b.status='Kaynak kontrol edilemedi';errors++;console.error(L.games[i][0],e.message)}
 })
 fs.writeFileSync('data.js','const draws = \n'+JSON.stringify(data))
 fs.writeFileSync('history.js','const history32 = '+JSON.stringify(state))
 if(errors)process.exitCode=2
}
if(require.main===module)run()
module.exports={read,processGame,check}
