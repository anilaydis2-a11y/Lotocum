// Exact upper tails for independent fair draws, conditional on the dates of A.
function analyse(records,size,k){
 const times=Array.from({length:size+1},()=>[])
 records.forEach((r,i)=>r.slice(2,2+k).forEach(n=>times[n].push(i)))
 const freq=times.map((t,n)=>({n,t})).slice(1).sort((a,b)=>b.t.length-a.t.length)
 const top=freq.slice(0,10).map(x=>x.n)
 const sets=times.map(t=>new Set(t)),cache=new Map()
 const tests=size*(size-1)*11
 function pair(a,b,d){
  const key=[a,b,d].join('/')
  if(cache.has(key))return cache.get(key)
  let hits=0,m=0,s=0
  for(const i of times[a]){
   const j=i+d
   if(j<0||j>=records.length)continue
   m++
   if(sets[a].has(j))s++
   if(sets[b].has(j))hits++
  }
  const expected=(m*k-s)/(size-1)
  const result={a,b,d,hits,m,expected,ratio:hits/expected}
  cache.set(key,result)
  return result
 }
 function adjusted(r){
  if(!r.hits)return 1
  if(r.p!=null)return r.p
  // Track probability of at least j hits after each eligible target.
  const tail=new Float64Array(r.hits+1)
  tail[0]=1
  for(const i of times[r.a]){
   const j=i+r.d
   if(j<0||j>=records.length)continue
   const p=(k-Number(sets[r.a].has(j)))/(size-1)
   for(let h=r.hits;h>0;h--)tail[h]+=p*(tail[h-1]-tail[h])
  }
  return r.p=Math.min(1,tests*tail[r.hits])
 }
 const same=[],lag=[]
 for(const a of top)for(const b of top)if(a!==b){
  if(a<b)same.push(pair(a,b,0))
  for(let d=1;d<=10;d++)lag.push(pair(a,b,d))
 }
 const sort=(a,b)=>b.hits-a.hits||b.ratio-a.ratio
 return {freq,top,times,pair,adjusted,same:same.sort(sort),lag:lag.sort(sort),tests}
}
