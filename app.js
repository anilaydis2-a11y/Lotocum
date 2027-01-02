const $=s=>document.querySelector(s)
const games=[
 ['On Numara',80,22,10],['Şans Topu',34,5,5],
 ['Süper Loto',60,6,6],['Çılgın Sayısal Loto',90,6,6]
]
let game=0, rows=[], limit, current
const date=d=>d.split('-').reverse().join('.')
const decimal=x=>x.toFixed(2).replace('.',',')
const pad=n=>String(n).padStart(2,'0')
function rank(end,size,start,count,method){
 const stats=Array.from({length:size},(_,i)=>({n:i+1,total:0,recent:0,last:-1}))
 for(let j=0;j<end;j++){
  for(let k=start;k<start+count;k++){
   const s=stats[rows[j][k]-1]
   s.total++
   if(j>=end-50)s.recent++
   s.last=j
  }
 }
 const score=s=>[3*s.total*Math.min(end,50)+2*s.recent*end,s.total,-s.last][method]
 return stats.sort((a,b)=>score(b)-score(a)||a.n-b.n)
}
function render(){
 const [name,size,count,picks]=games[game], method=$('select').selectedIndex
 rows=draws[game].filter(r=>!$('input').checked||r.at(-1)==='Eşleşti')
 const end=rows.length
 const cutoff=rows.at(-1)?.[0]
 const latest=draws[game].at(-1)?.[0]
 $('section small').textContent='●  ARŞİV SONUNA GÖRE TAHMİN'
 let note=$('#cutoff')
 if(!note){
  note=document.createElement('p')
  note.id='cutoff'
  note.setAttribute('aria-live','polite')
  $('#balls').after(note)
 }
 note.textContent='Kullanılan son çekiliş '+date(cutoff)+' · '+($('input').checked?'Yalnızca eşleşen kayıtlar':'Tüm kayıtlar')+
  (latest!==cutoff?' · Filtre, '+date(latest)+' tarihli son kaydı dışarıda bıraktı.':'')
 document.querySelectorAll('nav button').forEach((b,i)=>{b.classList.toggle('active',i===game);b.setAttribute('aria-pressed',i===game)})
 $('h1').textContent=name+' tahmini'
 const b=history32[game],rec=b.records.find(r=>!r.hits&&r.cutoff===latest&&r.target===Lotto.next(game,latest))
 const saved=rec&&!$('input').checked
 const now=new Date(Date.now()+10800000).toISOString()
 const live=saved&&now.slice(0,10)<=rec.target
 $('section small').textContent=live?'●  KAYITLI TAHMİN · '+date(rec.target):saved?'●  SONUCU BEKLENEN KAYIT · '+date(rec.target):'●  DENEME · KAYDEDİLMEDİ'
 const w=Lotto.weights(b.records.filter(r=>r.hits))
 const nums=saved?rec.picks[method]:Lotto.predict(game,rows,w,n=>Math.floor(Math.random()*n))[method]
 note.textContent+=' · '+(b.status||'Otomasyon bekleniyor')
 if(saved)note.textContent+=' · Kayıt '+new Date(rec.created).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})+' TSİ'
 panel(game)
 current=nums.map((n,i)=>(i===picks?'+ ':'')+pad(n)).join(' ')
 $('#balls').innerHTML=nums.map((n,i)=>i===picks?'<span class="extra">+'+n+'</span>':'<span>'+pad(n)+'</span>').join('')
 $('#copy').textContent='Kopyala'
 const top=rank(end,size,2,count,1).slice(0,8)
 $('#period').textContent=end.toLocaleString('tr-TR')+' çekilişte görülme sayısı'
 $('#chart').innerHTML=top.map(s=>'<div>'+s.total+'<u style="height:'+90*s.total/top[0].total+'px"></u>'+pad(s.n)+'</div>').join('')
 $('#info').textContent=date(rows[0][0])+' – '+date(rows.at(-1)[0])+' · '+end+' kayıt'
 showLab(rows,size,count)
 limit=end
 $('#rows').replaceChildren()
 $('#archive').open=false
}
$('#archive').ontoggle=()=>{if($('#archive').open&&!$('#rows').childElementCount)more()}
function more(){
 const stop=Math.max(0,limit-10)
 while(limit>stop){
  const r=rows[--limit],numbers=r.slice(2,2+games[game][2]).map(pad).join('  ·  ')
  const extra=game===1?' + '+r[7]:game===3?' &nbsp; Joker '+r[8]+(r[9]?' / SüperStar '+r[9]:''):''
  $('#rows').insertAdjacentHTML('beforeend','<div class="row"><time>'+date(r[0])+(r.at(-1)==='İncele'?' ⚠':'')+'</time>'+numbers+extra+'</div>')
 }
 $('#more').hidden=!limit
}
games.forEach(([name],i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>{game=i;render()}
 $('nav').append(b)
})
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(current);$('#copy').textContent='Kopyalandı'}
 catch{prompt('Kolonu kopyalayın',current)}
}
$('#more').onclick=more
$('select').replaceChildren(...Lotto.names.map((n,j)=>new Option('M'+(j+1)+' · '+n,j)))
$('select').onchange=$('input').onchange=render
render()
