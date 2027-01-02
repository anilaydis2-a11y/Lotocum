function panel(i){
 const b=history32[i],done=b.records.filter(r=>r.hits),stats=b.stats||Lotto.metrics(i,done)
 const latest=b.records.at(-1)
 const w=latest&&!latest.hits?latest.weights:Lotto.weights(done)
 const fmt=s=>s.map(pad).join(' ')
 const results=stats.map(({window,count,expected,models})=>`<details><summary>Son ${window} çekiliş · ${count} kayıt</summary>
 <p>Rastgele kolonun beklenen isabeti ${decimal(expected)}. Fark, bu beklentiye göredir.</p>
 <div class="scroll"><table><tr><th>Model</th><th>İsabet</th><th>Ortalama</th><th>Beklenti farkı</th><th>M6 farkı</th><th>Düzeltilmiş p</th></tr>
 ${models.map((s,j)=>`<tr><td>M${j+1} · ${Lotto.names[j]}</td><td>${s.hits}</td><td>${count?decimal(s.mean):'—'}</td><td>${count?decimal(s.mean-expected):'—'}</td><td>${count?decimal(s.mean-models[5].mean):'—'}</td><td>${s.adjusted===null?'—':s.adjusted.toFixed(4).replace('.',',')}</td></tr>`).join('')}</table></div></details>`).join('')
 $('#performance').innerHTML=`<article><details><summary>Model performansları · ${done.length} sonuç</summary>
 <p>${b.status||'İlk otomasyon çalışması bekleniyor'} · ${Lotto.games[i][0]} · Tüm kayıtlar</p>
 <h3>Dinamik birleşim</h3><p>İlk 30 sonuçta eşit oy. Ardından son 100 sonuçta daha çok isabet eden modellerin oyu artar. Rastgele kontrol oylamaya girmez.</p>
 <div class="weights">${w.map((v,j)=>'<span>M'+(j+1)+' · %'+decimal(v*100)+'</span>').join('')}</div>
 ${done.length?results:'<p>İlk kayıtlı tahminin sonucu geldiğinde 10, 30, 50 ve 100 çekilişlik tablolar açılır.</p>'}
 <details><summary>Tahmin kayıtları (${b.records.length})</summary>${b.records.slice().reverse().map(r=>`<details><summary>${date(r.target)} · ${r.hits?'Sonuçlandı':'Bekliyor'}</summary><p>Kayıt ${new Date(r.created).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})} TSİ · Veri ${date(r.cutoff)} · v${r.version}</p>${r.result?'<p>Çekiliş sonucu '+fmt(r.result)+'</p>':''}${r.picks.map((s,j)=>'<p>M'+(j+1)+' '+Lotto.names[j]+' · '+fmt(s)+(r.hits?' · '+r.hits[j]+' isabet':'')+'</p>').join('')}</details>`).join('')||'<p>Henüz tahmin kaydı yok.</p>'}</details>
 <details><summary>Başarı nasıl ölçülüyor?</summary><p>Her model bir kolon üretir. Şans Topu +1 dahildir. Joker ve SüperStar sayılmaz. Tamamlanan her pencere için adil çekilişte en az bu kadar isabet olasılığını hesaplarız. 4 oyun × 7 model × 4 pencere için Bonferroni düzeltmesi uygulanır. Tekrar tekrar bakmanın etkisi dahil değildir. Sonuçlar keşif amaçlıdır. Yeni sonuçlar tek kaynaktan gelir ve inceleme gerektirir.</p></details>
 </details></article>`
}
