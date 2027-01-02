function showLab(data,size,k){
 const x=analyse(data,size,k)
 const {top,freq,times,pair,adjusted}=x
 const opts=Array.from({length:size},(_,i)=>'<option>'+(i+1)+'</option>').join('')
 const table=(heads,body)=>'<div class="scroll"><table><thead><tr>'+heads.split('|').map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 const gapRow=({n,t})=>{
  const gaps=t.slice(1).map((v,i)=>v-t[i]).sort((a,b)=>a-b)
  const l=gaps.length
  return [n,t.length,decimal((t.at(-1)-t[0])/l),(gaps[Math.floor(l/2)]+gaps[Math.floor((l-1)/2)])/2,gaps.at(-1),data.length-1-t.at(-1)]
 }
 const list=rs=>table('İlk sayı|Sonraki sayı|Kaç çekiliş sonra?|Kaç kez?',rs.map(r=>[r.a,r.b,r.d,r.hits]))
 const sig=x.same.concat(x.lag).filter(r=>adjusted(r)<.05)
 const lead=freq[0], example=x.lag[0]
 $('#lab').innerHTML=`<article><small>${games[game][0]} · ${data.length.toLocaleString('tr-TR')} çekiliş</small>
 <h2>En sık çıkan 10 sayı kaç çekilişte bir tekrarlandı?</h2>
 <p>Örneğin ${lead.n} sayısı ${lead.t.length} kez çıktı. İki çıkışı arasında ortalama ${gapRow(lead)[2]} çekiliş geçti. Arka arkaya iki çekilişte çıkarsa bu aralığı 1 sayıyoruz.</p>
 <div class="frequency">${table('Sayı|Kaç kez çıktı?|Ortalama kaç çekilişte bir çıktı?|En uzun aralık (çekiliş)|Son çıktığından beri kaç çekiliş geçti?',freq.slice(0,10).map(f=>{const [n,c,av,,max,last]=gapRow(f);return [n,c,av,max,last]}))}</div>
 <p>Son sütunda 0 gördüğünüz sayı en son çekilişte çıktı. ${$('input').checked?'Filtre açık olduğundan yalnızca iki kaynakta eşleşen çekilişleri sayıyoruz.':''}</p>
 <details><summary>Ortanca aralık neyi gösterir?</summary><p>Aralıkları küçükten büyüğe sıraladığımızda ortada kalan değerdir. İki orta değer varsa ortalamalarını alırız. Çok uzun beklemeler bu değeri ortalamaya göre daha az etkiler.</p>${table('Sayı|Ortanca aralık (çekiliş)',freq.slice(0,10).map(f=>[f.n,gapRow(f)[3]]))}</details></article>
 <article><h2>Hangi sayılar birlikte veya peş peşe çıktı?</h2>
 <p>Yukarıdaki 10 sayı arasında en çok görülen beşer eşleşmeyi listeledik. Yalnızca ana sayıları saydık.</p>
 <div class="dual"><div><h3>Aynı çekilişte çıkanlar</h3><p>İki sayının birlikte görüldüğü çekilişleri saydık. Sayıların sırası önemli değil.</p>
 ${table('Sayı çifti|Birlikte çıktıkları çekiliş sayısı',x.same.slice(0,5).map(r=>[r.a+' ve '+r.b,r.hits]))}</div>
 <div><h3>Birbirini izleyen sayılar</h3><p>Sonraki 10 çekilişi taradık. Örneğin ${example.a} çıktıktan tam ${example.d} çekiliş sonra ${example.b} sayısını ${example.hits} kez gördük.</p>${list(x.lag.slice(0,5))}</div></div>
 <p class="note">${sig.length?sig.length+' eşleşme istatistiksel eşiği geçti. Bu, gelecek çekiliş için bir avantaj göstermez.':'Bu eşleşmelerin sıklığı, sayıların birbirini etkilediği sonucuna varmak için yeterli kanıt sunmuyor.'}</p>
 <details><summary>Beklenen sayılar ve istatistiksel sonuçlar</summary><p>Beklenen adet, adil çekiliş modelindeki ortalamadır. Düzeltilmiş p değeri 0,05’in altındaysa eşleşmeyi işaretliyoruz. İncelenen 945 eşleşmenin ${sig.length} tanesi bu eşiği geçti.</p>
 ${table('Sayılar|Çekiliş farkı|Görülen|Beklenen|Düzeltilmiş p',[...new Set([...x.same.slice(0,5),...x.lag.slice(0,5),...sig])].map(r=>[r.a+' → '+r.b,r.d,r.hits,decimal(r.expected),adjusted(r).toFixed(4).replace('.',',')]))}</details></article>
 <article><h2>İki sayıyı karşılaştır</h2><p>İki farklı sayı seçin. İlk sayı çıktığında diğerinin hangi çekilişlerde görüldüğüne bakın.</p>
 <div class="picker"><label>İlk sayı<select id="first">${opts}</select></label><button id="swap" aria-label="Sayıların yerini değiştir">⇄</button><label>İkinci sayı<select id="second">${opts}</select></label></div>
 <div id="details" aria-live="polite"></div>
 <details><summary>Hesaplamalar nasıl yapılıyor?</summary><p>Her sayının seçilme şansı eşitse ortalama tekrar aralığı ${decimal(size/k)} çekiliştir. İlk sayının çıktığı tarihler sabit tutulur. Hedef çekilişte ilk sayı varsa ikinci sayının olasılığı ${k-1}/${size-1}, yoksa ${k}/${size-1} olur. Beklenen adet bu olasılıkların toplamıdır. Arşiv dışındaki tarihler sayılmaz.</p>
 <p>Tek yönlü Poisson-binomial testi, gözlenen veya daha yüksek bir eşleşme sayısının olasılığını hesaplar. Bonferroni düzeltmesi oyun başına ${x.tests} olası sıralı çift ve zaman farkı kombinasyonunu kapsar. Filtreleri tekrar tekrar denemenin etkisini kapsamaz. Önceki çekilişler için sayıların sırasını ters çeviririz.</p></details></article>`
 const A=$('#first'),B=$('#second')
 A.value=top[0];B.value=top[1]
 function compare(){
  const a=+A.value,b=+B.value
  for(const opt of A.options)opt.disabled=+opt.value===b
  for(const opt of B.options)opt.disabled=+opt.value===a
  const timeline=Array.from({length:21},(_,i)=>i<10?pair(b,a,10-i):pair(a,b,i-10))
  const t=times[a],gaps=t.slice(1).map((v,i)=>v-t[i])
  const days=(Date.parse(data[t.at(-1)][0])-Date.parse(data[t[0]][0]))/86400000/gaps.length
  const counts=Array(11).fill(0)
  gaps.forEach(d=>counts[Math.min(d,11)-1]++)
  $('#details').innerHTML=`<p>${a} sayısı ${t.length} kez çıktı. ${b} sayısı bu çekilişlerin ${timeline[10].hits} tanesinde de vardı.</p>
  <div class="trio">${['Bir önceki çekilişte','Aynı çekilişte','Bir sonraki çekilişte'].map((label,i)=>'<div>'+label+'<strong>'+timeline[i+9].hits+' kez</strong></div>').join('')}</div>
  <details><summary>10 çekiliş öncesine ve sonrasına bak</summary><p>Her satır, ${a} sayısının çıktığı çekilişe göre ${b} sayısının kaç kez görüldüğünü gösterir.</p>${table('Zaman|Kaç kez çıktı?|Beklenen adet|Düzeltilmiş p',timeline.map((r,i)=>[i===10?'Aynı çekiliş':r.d+(i<10?' önce':' sonra'),r.hits,decimal(r.expected),adjusted(r).toFixed(4).replace('.',',')]))}</details>
  <details><summary>${a} sayısının tekrar aralıkları</summary><p>Ortalama ${gapRow({n:a,t})[2]} çekilişte bir, yaklaşık ${decimal(days)} günde bir çıktı. Son görüldüğü tarih ${date(data[t.at(-1)][0])}.</p>
  <div class="hist">${counts.map((c,i)=>'<div>'+c+'<u style="height:'+80*c/Math.max(...counts)+'px"></u>'+(i===10?'11+':i+1)+'</div>').join('')}</div><p>Alt sıra çekiliş aralığını, üst sıra o aralığın kaç kez görüldüğünü gösterir.</p></details>`
 }
 A.onchange=B.onchange=compare
 $('#swap').onclick=()=>{const old=A.value;A.value=B.value;B.value=old;compare()}
 compare()
}
