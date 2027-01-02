const {read,processGame,check}=require('./update.cjs'),L=require('./models.js'),assert=require('node:assert/strict')
const data=read()
data.forEach((rows,i)=>{
 const b={records:[]},[,n,k,p]=L.games[i]
 const base=rows.slice(0,-1)
 const target=rows.at(-1)[0]
 assert.equal(L.next(i,base.at(-1)[0]),target)
 processGame(i,base,b,target+'T08:00:00.000Z')
 const original=JSON.stringify(b.records[0].picks)
 processGame(i,base,b,target+'T08:10:00.000Z')
 assert.equal(b.records.length,1)
 assert.equal(JSON.stringify(b.records[0].picks),original)
 for(const s of b.records[0].picks){
 assert.equal(s.length,p+Number(i===1));assert.equal(new Set(s.slice(0,p)).size,p)
 }
 const late={records:[]}
 processGame(i,base,late,target+'T09:00:00.000Z')
 assert.equal(late.records.length,0)
 processGame(i,rows,b,target+'T20:00:00.000Z')
 assert.equal(b.records[0].hits.length,7)
 assert.equal(b.stats[0].count,1)
 assert.equal(b.records.length,2)
 const invalid=rows.at(-1).slice();invalid[2]=invalid[3];assert.throws(()=>check(i,invalid))
 const done=Array.from({length:100},()=>({hits:[1,0,0,0,0,0,0]}))
 assert.equal(L.weights(done)[0],.6)
 assert.equal(L.weights(done.slice(0,29))[0],.2)
 assert.equal(L.metrics(i,done)[3].models[1].adjusted,1)
 console.log(L.games[i][0],target,'OK')
})
