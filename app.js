const $=s=>document.querySelector(s), dialog=$('dialog')
const paths={
pad:'M8 6h8q4 0 5 6l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-2h.3m2-2h.3',
bill:'M5 22V2l3 2 4-2 4 2 3-2v20l-3-2-4 2-4-2ZM9 9h6m-6 5h4',
calc:'M5 2h14v20H5ZM9 6h6M9 11h.2m5 0h.2M9 16h.2m5 0h.2',
search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
help:'M3 15v-3a9 9 0 0 1 18 0v4q0 5-8 5M3 12h4v6H4q-1 0-1-2Zm18 0h-4v6h3',
user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 6 0 0 1 16 0',
bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',arrow:'M4 12h16m-7-7 7 7-7 7',
ticket:'M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6ZM15 8v1m0 5v1',
fire:'M11 2q2 6-3 9L6 8Q-2 20 12 22Q28 19 15 6v5Z',
filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
heart:'M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z',close:'M6 6l12 12M6 18 18 6'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.i))
const data=[
['Mobile Legends','MOBA','Diamond',285,[5,12,28,59,86,172,257,344,514,706,1050],'ML MLBB Moonton','Buka profil. Angka dalam kurung adalah Zone ID.'],
['Free Fire','Shooter','Diamond',152,[5,12,50,70,140,355,720,1450,2180],'FF Garena','Ketuk avatar di lobi dan salin UID.'],
['PUBG Mobile','Shooter','UC',263,[60,325,660,1800,3850,8100],'PUBGM','Salin Character ID dari profil di lobi.'],
['Valorant','Shooter','VP',115,[125,420,700,1375,2400,4000,8150],'Riot Valo','Gunakan Riot ID lengkap dengan #tag dari profil Riot.'],
['Genshin Impact','RPG','Genesis Crystal',270,[60,330,1090,2240,3880,8080],'GI HoYoverse','Salin UID di kanan bawah layar, lalu cocokkan server.'],
['FC Mobile','Olahraga','FC Points',165,[40,100,520,1070,2200,5750],'FIFA EA','Buka Pengaturan dan salin UID akun.'],
['Honor of Kings','MOBA','Token',180,[16,80,240,400,560,830,1245,2508],'HOK','Cari UID pada menu profil pemain.'],
['Roblox','Sandbox','Robux',200,[80,400,800,1700,4500],'RBLX','Gunakan username akun, bukan nama tampilan.'],
['Honkai: Star Rail','RPG','Oneiric Shard',270,[60,330,1090,2240,3880,8080],'HSR HoYoverse','Lihat UID di menu ponsel dalam game.'],
['Call of Duty Mobile','Shooter','CP',155,[31,63,128,321,645,1373,2060],'CODM','Salin Player ID dari pengaturan akun.'],
['One Piece Bounty Rush','RPG','Rainbow Diamond',1300,[5,14,24,50,100,200],'OPBR','Lihat ID pemain di profil.'],
['Asphalt Legends','Balapan','Token',145,[50,150,350,800,1800,3800],'Asphalt 9','Salin Player ID dari pengaturan profil.']
]
const games=data.map(([name,type,unit,rate,amounts,alias,guide],id)=>({name,type,unit,alias,guide,id,packs:amounts.map((n,i)=>[n,Math.ceil(n*rate*(1-.012*i)/50)*50])}))
const money=n=>'Rp'+n.toLocaleString('id-ID'), art=i=>'--x:'+i%4*100/3+'%;--y:'+Math.floor(i/4)*50+'%'
const read=()=>JSON.parse(localStorage.getItem('ks-demo')||'{"orders":[],"fav":[],"accounts":{},"limit":0}')
let db=read(),tab=0,sort=0,toastTimer
function save(){localStorage.setItem('ks-demo',JSON.stringify(db))}
function note(t){clearTimeout(toastTimer);$('#toast').textContent=t;toastTimer=setTimeout(()=>$('#toast').textContent='',2200)}
function tick(){let d=new Date(),t=86400-d.getHours()*3600-d.getMinutes()*60-d.getSeconds();$('#clock').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(x=>String(x).padStart(2,'0')).join(' : ')}
tick();setInterval(tick,1000)
function modal(title,body){
 $('#box').innerHTML='<div class="row"><h2 id="title">'+title+'</h2><button class="close" aria-label="Tutup" onclick="dialog.close()">'+icon('close')+'</button></div>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 ;(dialog.querySelector('[autofocus]')||$('.close')).focus({preventScroll:true})
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
document.onkeydown=e=>{if(e.key==='/'&&!dialog.open){e.preventDefault();searchBox()}}
const btn=(s,f,c='secondary')=>'<button class="'+c+'" onclick="'+f+'">'+s+'</button>'
function render(){
 $('#tabs').innerHTML=['Semua','Mobile','PC','Favorit'].map((s,i)=>btn(s,'tab='+i+';render()',tab===i?'active':'')).join('')
 let list=games.filter(g=>[true,g.id!==3,[3,4,7,8,11].includes(g.id),db.fav.includes(g.id)][tab])
 if(sort)list.sort((a,b)=>sort===1?a.name.localeCompare(b.name):a.packs[0][1]-b.packs[0][1])
 $('#games').innerHTML=list.map(({name,id,packs})=>'<article><button class="game" onclick="buy('+id+')"><span class="art" style="'+art(id)+'"></span>'+name+'<small>Mulai '+money(packs[0][1])+'</small></button><button aria-label="Favorit '+name+'" aria-pressed="'+db.fav.includes(id)+'" class="heart '+(db.fav.includes(id)?'active':'')+'" onclick="favorite('+id+')">'+icon('heart')+'</button></article>').join('')||'<p style="grid-column:1/-1">Tekan ikon hati di sampul game untuk menyimpannya di sini.</p>'
}
function favorite(i){db.fav=db.fav.includes(i)?db.fav.filter(x=>x!==i):[...db.fav,i];save();render();document.querySelectorAll('.heart').forEach(b=>{if(b.getAttribute('aria-label')==='Favorit '+games[i].name)b.focus({preventScroll:true})})}
render()
function catalog(){dialog.close();tab=0;render();$('#store').scrollIntoView()}
function sortBox(){modal('Urutkan game',['Pilihan editor','Nama A–Z','Harga awal terendah'].map((s,i)=>btn(s,'sort='+i+';render();dialog.close()',sort===i?'yellow':'secondary')).join(''))}
function item(g,action='buy',detail=''){return btn('<span class="thumb" style="'+art(g.id)+'"></span>'+g.name+'<small>'+ (detail||g.type)+'</small>',action+'('+g.id+')','item')}
function searchBox(){modal('Cari game','<input autofocus aria-label="Cari game" placeholder="Nama, genre, atau mata uang" oninput="results(this.value)"><div id="results"></div>');results('')}
function results(q){$('#results').innerHTML=games.filter(g=>[g.name,g.alias,g.type,g.unit].join(' ').toLowerCase().includes(q.trim().toLowerCase())).map(g=>item(g)).join('')||'<p>Game belum tersedia. Coba ketik MLBB atau FF.</p>'}
const day=t=>new Date(t).toLocaleDateString('sv-SE'), paid=()=>db.orders.filter(o=>o.status==='Selesai'), available=()=>!paid().some(o=>o.discount&&day(o.paid)===day(Date.now()))
function deal(){modal('FLASH20','<p>Diskon 20% hingga Rp15.000, tanpa minimum. Satu kali per hari di browser ini. Kuota kembali pukul 00.00 waktu perangkat.</p><p>Demo portofolio. Tidak ada uang atau item yang berpindah.</p>'+(available()?btn('Pilih game · otomatis dipakai','catalog()','yellow'):'<p>Promo hari ini sudah terpakai.</p>'))}
const methods=['QRIS','GoPay','DANA','ShopeePay','BCA Virtual Account','Indomaret']
function price(base,m,use){
 let discount=use?Math.min(15000,Math.floor(base*.2)):0
 let fee=[0,Math.ceil(base*.015),Math.ceil(base*.01),Math.ceil(base*.02),4000,2500][m]
 return {base,fee,discount,total:base+fee-discount}
}
const select=(label,id,opts,v,on='')=>'<label>'+label+'<select id="'+id+'" onchange="'+on+'">'+opts.map((x,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
const field=(label,id,v='',opts='')=>'<label>'+label+'<input id="'+id+'" value="'+v+'" '+opts+'></label>'
const row=(a,b)=>'<div class="row"><span>'+a+'</span><strong>'+b+'</strong></div>'
const breakdown=p=>row('Harga paket',money(p.base))+row('FLASH20','− '+money(p.discount))+row('Biaya admin',money(p.fee))+row('Total demo',money(p.total))
function combo(g,q){return q.map((n,i)=>n?n+' × '+g.packs[i][0]:'').filter(Boolean).join(' + ')+' '+g.unit}
function sum(g,q,k){return q.reduce((a,n,i)=>a+n*g.packs[i][k],0)}
// Each layer adds one pack. For equal quantities only the cheapest subtotal matters.
function solve(g,target,budget,m,use){
 let layer=new Map([[0,{cost:0,q:g.packs.map(()=>0)}]]),best
 for(let count=1;count<=10;count++){
  let next=new Map()
  for(let [qty,state] of layer)g.packs.forEach(([n,c],i)=>{
   let amount=qty+n,cost=state.cost+c
   if(next.get(amount)?.cost<=cost)return
   let p=price(cost,m,use)
   if(budget&&p.total>budget)return
   let q=state.q.slice();q[i]++
   if(budget||amount>=target){
    if(!best||(budget?amount>best.amount||amount===best.amount&&p.total<best.total:p.total<best.total||p.total===best.total&&amount<best.amount))best={...p,q,amount}
   }
   if(budget||amount<target)next.set(amount,{q,cost})
  })
  layer=next
 }
 return best
}
let solution
function calculator(id=0){
 modal('Kalkulator paket',select('Game','game',games.map(g=>g.name),id,'calculator(+this.value)')+select('Cari berdasarkan','mode',['Target item','Anggaran rupiah'],0,'calcFields()')+'<div id="inputs"></div>'+select('Metode bayar','method',methods,0,'calculate()')+'<p>Maksimal 10 paket. Biaya admin dan promo yang tersedia sudah dihitung.</p><div id="answer" aria-live="polite"></div>')
 calcFields()
}
function calcFields(){
 let g=games[+$('#game').value],opts='type="number" min="0" oninput="calculate()"'
 $('#inputs').innerHTML=+$('#mode').value?field('Anggaran (Rp)','goal',50000,opts):'<div class="pairs">'+field('Target '+g.unit,'goal',g.packs[3][0]+10,opts)+field('Sudah punya','own',0,opts)+'</div>'
 calculate()
}
function calculate(){
 let g=games[+$('#game').value],budget=+$('#mode').value,goal=+$('#goal').value,own=+($('#own')?.value||0),m=+$('#method').value,out=$('#answer')
 if(!Number.isSafeInteger(goal)||goal<=0||!Number.isSafeInteger(own)||own<0)return out.textContent='Isi angka bulat dengan target di atas 0.'
 if(goal<=own)return out.textContent='Saldo sudah cukup. Kamu tidak perlu top up.'
 solution=solve(g,goal-own,budget?goal:0,m,available())
 let p=solution
 out.innerHTML=p?'<div class="panel"><b>'+p.amount+' '+g.unit+'</b>'+combo(g,p.q)+breakdown(p)+row(budget?'Sisa anggaran':'Sisa setelah beli',budget?money(goal-p.total):(p.amount+own-goal)+' '+g.unit)+btn('Pakai kombinasi ini','buy('+g.id+',solution.q,'+m+')','yellow')+'</div>':budget?'Anggaran di bawah harga paket terkecil.':'Target melebihi batas 10 paket.'
}
