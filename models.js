const Lotto=(()=>{
 const games=[['On Numara',80,22,10,[1,5]],['Şans Topu',34,5,5,[0,3]],['Süper Loto',60,6,6,[0,2,4]],['Çılgın Sayısal Loto',90,6,6,[1,3,6]]]
 const names=['Ağırlıklı frekans','En sık çıkanlar','Gecikme','Üstel frekans','Geçiş olasılığı','Rastgele kontrol','Dinamik birleşim']
 function next(i,d){
  const t=new Date(d+'T00:00:00Z')
  do{t.setUTCDate(t.getUTCDate()+1)}while(!games[i][4].includes(t.getUTCDay()))
  return t.toISOString().slice(0,10)
 }
 function weights(done){
  const part=done.slice(-100)
  const counts=Array(5).fill(0)
  if(part.length>=30)part.forEach(r=>counts.forEach((_,m)=>counts[m]+=r.hits[m]))
  const sum=counts.reduce((a,b)=>a+b,0)
  return counts.map(v=>sum ? .1+.5*v/sum : .2)
 }
 function predict(i,rows,w,random){
  const [,N,K,P]=games[i]
  function pool(n,k,p,start){
   const a=Array.from({length:n},(_,j)=>({id:j+1,v:[0,0,0,0,0]}))
   const t=rows.length, last=rows.at(-1).slice(start,start+k)
   const denom=Array(n+1).fill(0)
   for(let j=0;j<t-1;j++)for(let h=start;h<start+k;h++)denom[rows[j][h]]++
   for(let j=0;j<t;j++){
    let f=0
    if(j)for(let h=start;h<start+k;h++){
     const b=rows[j-1][h]
     if(last.includes(b))f+=1/(50+denom[b])
    }
    for(let h=start;h<start+k;h++){
     const v=a[rows[j][h]-1].v
     v[0]+=150+(j>=t-50?2*t:0);v[1]++;v[2]=-j-1
     v[3]+=2**((j+1-t)/50);v[4]+=f
    }
   }
   const votes=Array(n+1).fill(0)
   const select=score=>a.slice().sort((u,v)=>score(v)-score(u)||u.id-v.id).slice(0,p).map(x=>x.id).sort((a,b)=>a-b)
   const sets=w.map((weight,m)=>{
    const s=select(x=>x.v[m]);s.forEach(x=>votes[x]+=weight);return s
   })
   const bag=a.map(x=>x.id),control=[]
   if(random)while(control.length<p)control.push(bag.splice(random(bag.length),1)[0])
   return [...sets,control.sort((a,b)=>a-b),select(x=>votes[x.id])]
  }
  const main=pool(N,K,P,2)
  if(i===1)pool(14,1,1,7).forEach((s,j)=>main[j].push(...s))
  return main
 }
 function score(i,entry,row){
  const [,n,k,p]=games[i]
  return entry.picks.map(s=>s.slice(0,p).filter(x=>row.slice(2,2+k).includes(x)).length+Number(i===1&&row[7]===s[p]))
 }
 function metrics(i,done){
  const [,n,k,p]=games[i]
  function choose(n,k){let x=1;for(let j=1;j<=k;j++)x*=(n-j+1)/j;return x}
  function combine(a,b){const c=Array(a.length+b.length-1).fill(0);a.forEach((v,j)=>b.forEach((u,h)=>c[j+h]+=v*u));return c}
  let one=Array.from({length:p+1},(_,j)=>choose(k,j)*choose(n-k,p-j)/choose(n,p))
  if(i===1)one=combine(one,[13/14,1/14])
  return [10,30,50,100].map(window=>{
   const part=done.slice(-window)
   let dist=[1]
   part.forEach(()=>dist=combine(dist,one))
   return {window,count:part.length,expected:p*k/n+(i===1?1/14:0),models:names.map((name,j)=>{
    const hits=part.reduce((s,r)=>s+r.hits[j],0)
    const tail=dist.slice(hits).reduce((a,b)=>a+b,0)
    return {hits,mean:part.length?hits/part.length:null,adjusted:part.length===window?Math.min(1,112*tail):null}
   })}
  })
 }
 return {games,names,next,weights,predict,score,metrics}
})()
if(typeof module!=='undefined')module.exports=Lotto
