let draft
const spent=()=>paid().filter(o=>day(o.paid).slice(0,7)===day(Date.now()).slice(0,7)).reduce((s,o)=>s+o.total,0)
const exceeded=t=>db.limit&&spent()+t>db.limit
function buy(id,q,m=0,account=db.accounts[id]||{}){
 const g=games[id]
 draft={id,q:q?.slice()||g.packs.map(()=>0),m,account,use:available()}
 checkout()
}
function checkout(){
 let {id,q,m,account,use}=draft,g=games[id]
 modal(g.name,'<p>Simulasi saja. Pakai ID contoh, jangan masukkan kata sandi. ID tidak diverifikasi ke server game.</p>'+
 field(id===3?'Riot ID':id===7?'Username':'ID pemain','player',account.player||'', 'maxlength="28" placeholder="'+(id===3?'Pemain#123':id===7?'Pemain123':'123456789')+'"')+
 (id===0?field('Zone ID','zone',account.zone||'','inputmode="numeric" maxlength="6" placeholder="1234"'):[4,8].includes(id)?select('Server','zone',['Asia','America','Europe','TW/HK/MO'],Number(account.zone)||0):'')+
 '<details><summary>Di mana lihat ID?</summary><p>'+g.guide+'</p></details>'+
 '<div class="row"><b>Pilih '+g.unit+'</b>'+btn('Kalkulator','calculator('+id+')','gold')+'</div><div class="pairs">'+g.packs.map(([n,p],i)=>btn(n+'<small>'+money(p)+'</small>','addPack('+i+',1)','choice')).join('')+'</div><div id="cart"></div>'+
 '<label><input style="width:auto;min-height:0" type="checkbox" id="promo" onchange="refresh()" '+(use?'checked':'')+(available()?'':' disabled')+'> FLASH20 · '+(available()?'20% hingga Rp15.000':'Sudah dipakai hari ini')+'</label>'+
 select('Bayar dengan','method',methods,m,'refresh()')+'<div class="panel" id="total"></div><p class="error" role="alert"></p>'+btn('Periksa pesanan','review()','yellow'))
 refresh()
}
function addPack(i,n){
 if(n>0&&draft.q.reduce((a,b)=>a+b,0)>=10)return fail('Maksimal 10 paket. Kurangi salah satu paket dulu.')
 draft.q[i]=Math.max(0,draft.q[i]+n);refresh()
}
function fail(t){$('.error').textContent=t;$('.error').scrollIntoView({block:'nearest'})}
function refresh(){
 let d=draft,g=games[d.id]
 d.use=$('#promo').checked;d.m=+$('#method').value
 let base=sum(g,d.q,1)
 Object.assign(d,price(base,d.m,d.use))
 $('.error').textContent=''
 document.querySelectorAll('.choice').forEach((b,i)=>b.classList.toggle('active',d.q[i]>0))
 $('#cart').innerHTML=d.q.map((n,i)=>n?row(n+' × '+g.packs[i][0]+' '+g.unit,btn('−','addPack('+i+',-1)','close')+' '+btn('+','addPack('+i+',1)','close')):'').join('')||'<p>Ketuk nominal untuk menambah paket.</p>'
 Array.from($('#method').options).forEach((o,i)=>o.textContent=methods[i]+' · '+money(price(base,i,d.use).total))
 $('#total').innerHTML=row('Kamu dapat',sum(g,d.q,0)+' '+g.unit)+breakdown(d)
}
function review(){
 let d=draft,id=d.id,player=$('#player').value.trim(),zone=$('#zone')?.value||''
 if(!(id===3?/^[\p{L}\d ]{3,16}#[a-zA-Z0-9]{3,5}$/u:id===7?/^[a-zA-Z0-9_]{3,20}$/:/^\d{5,20}$/).test(player))return fail(id===3?'Gunakan nama#tag, misalnya Pemain#123.':id===7?'Gunakan 3–20 huruf, angka, atau garis bawah.':'Isi ID pemain dengan 5–20 angka.')
 if(id===0&&!/^\d{3,6}$/.test(zone))return fail('Zone ID harus 3–6 angka.')
 if(!d.base)return fail('Pilih paket dulu.')
 if(exceeded(d.total))return fail('Melebihi batas belanja bulanan. Cek menu Akun.')
 d.account={player,zone}
 modal('Periksa pesanan',summary(d)+'<p>Cocokkan ID dan server. Riwayat disimpan di browser ini selama kamu belum menghapusnya.</p><label><input type="checkbox" id="remember" style="width:auto;min-height:0"> Isi otomatis ID ini saat top up berikutnya</label><p class="error"></p>'+btn('Buat pesanan demo','place()','yellow')+btn('Ubah pesanan','checkout()'))
}
function summary(o){
 let g=games[o.id],a=o.account
 return '<div class="panel"><b>'+g.name+'</b>'+row('Tujuan',a.player+(a.zone?' / '+([4,8].includes(o.id)?['Asia','America','Europe','TW/HK/MO'][a.zone]:a.zone):''))+combo(g,o.q)+row('Jumlah',sum(g,o.q,0)+' '+g.unit)+row('Metode',methods[o.m])+breakdown(o)+'</div>'
}
function orderStatus(o){return o.status==='Menunggu'&&Date.now()>=o.time+900000?'Kedaluwarsa':o.status}
function place(){
 db=read()
 let d=draft
 let pending=db.orders.find(o=>orderStatus(o)==='Menunggu'&&o.id===d.id&&o.account.player===d.account.player&&o.account.zone===d.account.zone&&String(o.q)===String(d.q))
 if(pending)return receipt(pending.code,'Ada pesanan sama yang belum dibayar. Batalkan dulu untuk mengubah metode.')
 if(d.discount&&(!available()||db.orders.some(o=>orderStatus(o)==='Menunggu'&&o.discount)))return fail('FLASH20 sudah dipakai atau sedang dipesan. Selesaikan transaksi sebelumnya atau hapus centang promo.')
 if($('#remember').checked)db.accounts[d.id]=d.account
 let o={...d,code:'KS-'+Date.now().toString(36).toUpperCase(),time:Date.now(),status:'Menunggu'}
 db.orders.unshift(o);save();receipt(o.code)
}
const stamp=t=>new Date(t).toLocaleString('id-ID')
function receipt(code,msg=''){
 let o=db.orders.find(x=>x.code===code),s=orderStatus(o)
 modal(s, '<strong>'+code+'</strong><small>'+stamp(o.time)+'</small>'+summary(o)+'<p>'+msg+'</p><p class="error" role="alert"></p>'+
 (s==='Menunggu'?'<p>Batas waktu '+stamp(o.time+900000)+'. Tidak ada tagihan asli.</p>'+btn('Simulasikan pembayaran',"finish('"+code+"',true)",'yellow')+btn('Batalkan pesanan',"finish('"+code+"',false)"):'<p>'+(s==='Selesai'?'Pembayaran dan pengiriman item disimulasikan pada '+stamp(o.paid)+'.':'Tidak ada pembayaran.')+'</p>'+btn('Pesan lagi',"again('"+code+"')",'yellow')+btn('Unduh struk demo',"downloadReceipt('"+code+"')"))+btn('Semua transaksi','historyBox()'))
}
function finish(code,pay){
 db=read()
 let o=db.orders.find(x=>x.code===code)
 if(!o)return historyBox()
 if(orderStatus(o)!=='Menunggu')return receipt(code)
 if(pay&&exceeded(o.total))return fail('Batas belanja bulanan terlampaui.')
 if(pay&&o.discount&&!available())return fail('Promo sudah terpakai. Batalkan dan buat ulang pesanan.')
 o.status=pay?'Selesai':'Dibatalkan';if(pay)o.paid=Date.now()
 save();receipt(code)
}
function again(code){let o=db.orders.find(x=>x.code===code);buy(o.id,o.q,o.m,o.account)}
function downloadReceipt(code){
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['ksyncode DEMO\n'+$('#title').textContent+'\n'+code+'\n'+$('#box small').textContent+'\n'+$('.panel').innerText],{type:'text/plain'}))
 a.download=code+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function historyBox(){
 db=read()
 modal('Cek transaksi','<p>Riwayat simulasi di perangkat ini.</p><input autofocus aria-label="Cari transaksi" placeholder="Nomor pesanan, game, atau status" oninput="orders(this.value)"><div id="orders"></div>')
 orders('')
}
function orders(q){
 $('#orders').innerHTML=db.orders.filter(o=>(o.code+' '+games[o.id].name+' '+orderStatus(o)).toLowerCase().includes(q.toLowerCase().trim())).map(o=>btn('<span>'+games[o.id].name+'<br><small>'+o.code+'</small></span><small>'+money(o.total)+'<br>'+orderStatus(o)+'</small>',"receipt('"+o.code+"')",'item')).join('')||'<p>'+(db.orders.length?'Pesanan tidak ditemukan. Coba nama game.':'Belum ada pesanan. Pilih game untuk mulai.')+'</p>'
}
function profile(){
 db=read()
 modal('Akun lokal','<p>Data tersimpan hanya di browser ini. Gunakan data contoh.</p><div class="panel">'+row('Belanja bulan ini',money(spent()))+row('Hemat promo bulan ini',money(paid().filter(o=>day(o.paid).slice(0,7)===day(Date.now()).slice(0,7)).reduce((a,o)=>a+o.discount,0)))+row('Sisa batas',db.limit?money(Math.max(0,db.limit-spent())):'Tanpa batas')+'</div>'+field('Batas bulanan (Rp), isi 0 untuk menonaktifkan','limit',db.limit,'type="number" min="0"')+'<p class="error"></p>'+btn('Simpan batas','setLimit()','yellow')+btn('Riwayat transaksi','historyBox()')+Object.keys(db.accounts).map(i=>item(games[i],'buy',db.accounts[i].player)).join('')+btn('Hapus data lokal','clearBox()'))
}
function setLimit(){let n=+$('#limit').value;if(!$('#limit').value||!Number.isSafeInteger(n)||n<0)return fail('Isi angka bulat mulai dari 0.');db.limit=n;save();profile();$('#box p').textContent='Batas tersimpan di browser ini.'}
function clearBox(){modal('Hapus data lokal?','<p>Riwayat, favorit, batas belanja dan ID tersimpan akan dihapus dari browser ini.</p>'+btn('Kembali','profile()')+btn('Hapus semua','resetLocal()'))}
function resetLocal(){localStorage.removeItem('ks-demo');db=read();render();dialog.close();note('Data lokal dihapus')}
function help(){
 modal('Pusat bantuan','<p>ksyncode adalah demo portofolio. Tidak ada pembayaran nyata, verifikasi akun, atau item yang dikirim.</p>'+
 [['Bagaimana cara mencoba top up?','Pilih game, masukkan ID contoh, lalu ketuk nominal. Pilih metode bayar dan periksa total sebelum membuat pesanan demo.'],['Bisa gabung nominal?','Bisa, hingga 10 paket. Kalkulator juga bisa mencarikan kombinasi berdasarkan anggaran dan saldo awal.'],['Kenapa promo terkunci?','Satu pesanan menunggu dapat menahan FLASH20 selama 15 menit. Selesaikan atau batalkan di Cek Transaksi. Promo terpakai kembali tersedia tengah malam.'],['Salah ID atau metode?','Buka transaksi yang menunggu, batalkan, lalu pilih Pesan lagi untuk mengeditnya.'],['Apa yang disimpan?','ID contoh dan riwayat hanya tersimpan di browser. Hapus lewat Akun lokal saat memakai perangkat bersama.']].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+btn('Cek transaksi','historyBox()')+btn('Hitung paket','calculator()','yellow'))
}
