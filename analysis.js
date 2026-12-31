function showLab(data,size,k){
 const x=analyse(data,size,k)
 const {top,freq,times,pair,adjusted}=x
 const opts=freq.map(({n,t})=>'<option value="'+n+'">'+n+' ('+t.length+' kez)</option>').join('')
 const table=(heads,body)=>'<div class="scroll"><table><thead><tr>'+heads.split('|').map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 const gapRow=({n,t})=>{
  const gaps=t.slice(1).map((v,i)=>v-t[i]).sort((a,b)=>a-b)
  const l=gaps.length
  return [n,t.length,decimal((t.at(-1)-t[0])/l),(gaps[Math.floor(l/2)]+gaps[Math.floor((l-1)/2)])/2,gaps.at(-1),data.length-1-t.at(-1)]
 }
 const list=rs=>table('A → B|Fark|Görülen|Beklenen|Kat|Düz. p',rs.map(r=>[r.a+(r.d?' → ':' + ')+r.b,r.d||'Aynı',r.hits,decimal(r.expected),decimal(r.ratio),adjusted(r)<.001?'&lt;0,001':adjusted(r).toFixed(3).replace('.',',')]))
 const sig=x.same.concat(x.lag).filter(r=>adjusted(r)<.05)
 $('#lab').innerHTML=`<article><small>BAĞINTI ANALİZİ &nbsp; / &nbsp; ${games[game][0]}</small>
 <h2>Hangi sayılar ne sıklıkta dönüyor?</h2>
 <p>${data.length} çekiliş · Ana sayılar · Rastgele modelde ortalama tekrar aralığı ${decimal(size/k)} çekiliş.</p>
 ${table('Sayı|Çıkış|Ort. aralık|Medyan|En uzun|Son çıkıştan beri',freq.slice(0,10).map(gapRow))}
 <p>İlk 10 sayı, çıkış adedine göre sıralı. Aralıklar çekiliş cinsinden. Art arda iki çıkışın aralığı 1’dir.</p>
 <h2>En sık eşleşenler</h2><p>İlk 10 sayının kendi aralarında en çok görülen eşleşmeleri. Fark, A’dan kaç çekiliş sonra B’nin çıktığını gösterir.</p>
 <div class="dual"><div><h3>Aynı çekilişte</h3>${list(x.same.slice(0,5))}</div><div><h3>1–10 çekiliş sonra</h3>${list(x.lag.slice(0,5))}</div></div>
 <p class="note">${sig.length?sig.length+' eşleşme düzeltilmiş %5 eşiğini geçti. Bu sonuç gelecekteki çekilişleri öngörmez.':'İlk 10 sayı için incelenen 945 eşleşmenin hiçbirinde, düzeltme sonrası %5 düzeyinde anlamlı bir fazlalık bulunmadı.'}</p>
 ${sig.length?list(sig):''}
 <h2>İki sayıyı karşılaştır</h2>
 <div class="tools"><label>A <select id="first">${opts}</select></label><label>B <select id="second">${opts}</select></label></div>
 <div id="details"></div>
 <details><summary>Hesaplama yöntemi ve sınırlar</summary><p>Her oyunda N sayıdan K tanesinin eşit olasılıkla ve tekrarsız çekildiği, çekilişlerin bağımsız olduğu varsayılır. Tek sayının bekleme süresi geometrik dağılıma uyar. Beklenen aralık N/K’dır.</p>
 <p>A’nın görüldüğü tarihler sabit tutulur. Hedef çekilişte A varsa B olasılığı (K−1)/(N−1), yoksa K/(N−1) olur. Beklenen adet bu olasılıkların toplamıdır. Kat, gözlenen adedin beklenene oranıdır. Arşiv dışına taşan hedefler sayılmaz.</p>
 <p>Tek yönlü Poisson-binomial testi gözlenen veya daha yüksek sayının olasılığını hesaplar. İlk 10 sayı veriden seçildiği için Bonferroni düzeltmesi tüm olası sıralı çiftler ve 0–10 fark üzerinden yapılır (oyun başına ${x.tests} test). Önceki çekilişler ters yönlü çift olarak hesaplanır. Düzeltme tutucudur. Farklı filtreleri tekrar denemeyi kapsamaz. Yüksek frekanslar da eşleşmeleri artırabilir. Nedensellik veya tahmin avantajı göstermez.</p>
 <p>Filtre açıldığında aralıklar yalnızca kalan kayıtlar üzerinden yeniden sayılır. Şans Topu +1, Joker ve SüperStar bu analizde yer almaz.</p></details></article>`
 const A=$('#first'),B=$('#second')
 B.value=top[1]
 function compare(){
  const a=+A.value,b=+B.value
  const t=times[a],gaps=t.slice(1).map((v,i)=>v-t[i])
  const days=t.slice(1).map((v,i)=>(Date.parse(data[v][0])-Date.parse(data[t[i]][0]))/86400000)
  const counts=Array(11).fill(0)
  gaps.forEach(d=>counts[Math.min(d,11)-1]++)
  const history=Array.from({length:21},(_,i)=>i<10?pair(b,a,10-i):pair(a,b,i-10))
  $('#details').innerHTML=`<h3>${a} sayısının tekrar aralıkları</h3>
  <p>${t.length} çıkış · Ortalama ${gapRow({n:a,t})[2]} çekiliş / ${decimal(days.reduce((u,v)=>u+v,0)/days.length)} gün · Son çıkış ${date(data[t.at(-1)][0])}</p>
  <div class="hist">${counts.map((c,i)=>'<div>'+c+'<u style="height:'+80*c/Math.max(...counts)+'px"></u>'+(i===10?'11+':i+1)+'</div>').join('')}</div>
  <p>Alt sıra çekiliş aralığını, üst sıra bu aralığın kaç kez görüldüğünü gösterir.</p>
  ${a===b?'İki farklı sayı seçin.':'<h3>'+a+' referans alındığında '+b+' ne zaman çıktı?</h3>'+table('B’nin zamanı|Görülen|Uygun kayıt|Beklenen|Kat|Düz. p',history.map((r,i)=>[i===10?'Aynı çekiliş':r.d+(i<10?' önce':' sonra'),r.hits,r.m,decimal(r.expected),decimal(r.ratio),adjusted(r).toFixed(4).replace('.',',')]))}`
 }
 A.onchange=B.onchange=compare
 compare()
}
