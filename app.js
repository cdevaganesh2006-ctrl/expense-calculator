var K='my-expense-diary-v1';
var S={name:'',budget:0,goal:0,start:'',entries:{},theme:''};
try{var raw=localStorage.getItem(K);if(raw)S=Object.assign(S,JSON.parse(raw))}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var fmt=function(n){return '₹'+Math.round(n).toLocaleString('en-IN')};
var pad=function(n){return String(n).padStart(2,'0')};
var iso=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
var CATS=['Food','Travel','Bills','Shopping','Health','Other'],PAYS=['UPI','Cash','Card'];
var DAYMSG={1:'Welcome to your expense diary, {name}. Let’s begin.',2:'Welcome to Day 2, {name}. A fresh day, a fresh start.',3:'Good to see you again, {name}. Let’s keep track of today’s spending.',4:'Welcome back, {name}. Every small expense is worth noticing.',5:'Day 5 already, {name}. You’re building a useful habit.',7:'One week completed, {name}. Keep going.',10:'Welcome to Day 10, {name}. You’re getting a clearer picture of your spending.',15:'Halfway there, {name}. Let’s keep the next 15 days simple.',20:'Day 20, {name}. You’re doing well. Keep tracking.',25:'Only five days left, {name}. Let’s finish strong.',30:'You made it to Day 30, {name}. Your monthly diary is complete.'};
var GEN=['Welcome back, {name}. Let’s see how today goes.','Good to have you here, {name}. Write down what you spend.','Another page, {name}. Keep it simple.'];
var view=1,mode='day',navigating=false;
function sd(){var p=S.start.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])}
function dateOf(n){var d=sd();d.setDate(d.getDate()+n-1);return d}
function todayN(){var b=new Date();b.setHours(0,0,0,0);return Math.round((b-sd())/864e5)+1}
function currentDay(){return Math.max(1,Math.min(todayN(),30))}
function maxView(){return 30}
function list(n){return S.entries[iso(dateOf(n))]||[]}
function total(n){return list(n).reduce(function(s,e){return s+e.amt},0)}
function spent(){var s=0;for(var i=1;i<=30;i++)s+=total(i);return s}
function topCat(a,b){var m={};for(var i=Math.max(1,a);i<=b;i++)list(i).forEach(function(e){m[e.cat]=(m[e.cat]||0)+e.amt});var k=Object.keys(m).sort(function(x,y){return m[y]-m[x]});return k[0]||''}
function dayMsg(n){return (DAYMSG[n]||GEN[n%3]).replace('{name}',esc(S.name))}
function notes(n){var t=total(n),y=n>1?total(n-1):0,nm=esc(S.name),T=n===todayN(),o=[];
 if(t===0){o.push(T?'No expenses recorded yet today, '+nm+'.':'Nothing was recorded on this day.')}
 else{
  if(S.goal)o.push(t<=S.goal?(T?'You stayed within today’s goal. Well done, '+nm+'.':'This day stayed within the goal.'):(T?'Today’s spending is above your goal. Tomorrow is a fresh start.':'This day went above the goal.'));
  if(y>0&&t<y)o.push(T?'Nice work, '+nm+'. You’re spending less than yesterday. That’s '+fmt(y-t)+' less.':'You spent '+fmt(y-t)+' less than the day before.');
  if(y>0&&t>y)o.push(T?'Today’s spending is higher than yesterday. Keep an eye on the next few days.':'You spent '+fmt(t-y)+' more than the day before.');
 }
 var c=topCat(n-6,n);if(c)o.push(c+' was your biggest expense '+(n>=7?'this week':'so far')+'.');
 return o.slice(0,3)}
function render(){
 var app=$('#app');
 if(!S.start){cover(0);return}
 var n=view,mx=maxView(),T=n===todayN();
 if(mode==='sum'){app.innerHTML='<div class="book">'+sumPages()+'</div>'+bar(mx);return}
 var t=total(n),rem=S.budget-spent(),pct=S.goal?Math.min(100,t/S.goal*100):0,d=dateOf(n);
 var L='<section class="page left" aria-label="Day '+n+'"><p class="daynum">DAY '+pad(n)+(T?'<span class="stamp">Today</span>':'')+'</p><p class="date">'+d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</p>'
 +'<h1>'+(T?'Welcome back, '+esc(S.name)+'.':'Looking back, '+esc(S.name)+'.')+'</h1><p class="quote">“'+dayMsg(n).replace(/^[^.]*\.\s*/,'')+'”</p>'
 +'<div class="notes">'+notes(n).map(function(x){return '<p>'+x+'</p>'}).join('')+'</div>'
 +'<div class="stats"><div class="stat"><small>'+(T?'Today’s total':'Day’s total')+'</small><b>'+fmt(t)+'</b></div><div class="stat"><small>Daily goal</small><b>'+(S.goal?fmt(S.goal):'Not set')+'</b></div><div class="stat"><small>Budget remaining</small><b>'+fmt(rem)+'</b></div></div>'
 +(S.goal?'<div class="bar" aria-hidden="true"><i class="'+(t>S.goal?'over':'')+'" style="width:'+pct+'%"></i></div>':'')
 +(rem<0?'<p>You are '+fmt(-rem)+' over your monthly budget.</p>':'<p>You have '+fmt(rem)+' left in your monthly budget.</p>')
 +'<span class="pn">'+(2*n-1)+'</span></section>';
 var li=list(n).map(function(e,i){return '<li><div><b>'+esc(e.name)+'</b><em>'+e.cat+' · '+e.pay+(e.note?' · '+esc(e.note):'')+'</em></div><span>'+fmt(e.amt)+'</span><button class="x" data-del="'+i+'" aria-label="Remove '+esc(e.name)+'">×</button></li>'}).join('');
 var R='<section class="page right" aria-label="Expenses"><h2>'+(T?'Today’s expenses':'Expenses on Day '+n)+'</h2>'
 +(li?'<ul class="list">'+li+'</ul>':'<p class="empty">Nothing written on this page yet.</p>')
 +'<form class="add" id="f"><input class="w" id="en" placeholder="What did you spend on?" required maxlength="60"><input id="ea" type="number" min="1" step="any" placeholder="Amount in ₹" required><select id="ec">'+CATS.map(function(c){return '<option>'+c+'</option>'}).join('')+'</select><select id="ep">'+PAYS.map(function(c){return '<option>'+c+'</option>'}).join('')+'</select><input id="eno" placeholder="Note (optional)" maxlength="80"><button class="btn ink w" type="submit">Add to diary</button></form>'
 +'<span class="pn">'+(2*n)+'</span></section>';
 app.innerHTML='<div class="book">'+L+R+'</div>'+bar(mx);
 $('#f').onsubmit=function(ev){ev.preventDefault();var k=iso(dateOf(n));(S.entries[k]=S.entries[k]||[]).push({name:$('#en').value.trim(),amt:+$('#ea').value,cat:$('#ec').value,pay:$('#ep').value,note:$('#eno').value.trim()});save();render()};
 app.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){S.entries[iso(dateOf(n))].splice(+b.dataset.del,1);save();render()}});
}
function bar(mx){return '<nav class="bottom"><button class="btn" id="pv" '+(navigating||view<=1&&mode==='day'?'disabled':'')+'>Previous day</button><span>'+(mode==='sum'?'Month overview':'Day '+view+' of 30')+'</span><button class="btn" id="nx" '+(navigating||view>=mx&&mode==='day'?'disabled':'')+'>Next day</button><button class="btn" id="sm">'+(mode==='sum'?'Back to diary':'Month overview')+'</button><button class="btn" id="st">Settings</button></nav>'}
function sumPages(){var tot=spent(),mx=currentDay(),days=[],i,hi=0,hd=0,ns=0;
 for(i=1;i<=30;i++){var v=total(i);days.push(v);if(v>hi){hi=v;hd=i}if(i<=mx&&v===0)ns++}
 var avg=tot/mx,c=topCat(1,30),done=todayN()>30;
 var L='<section class="page left"><p class="daynum">'+(done?'30 days':'Day '+mx+' of 30')+'</p><p class="date">'+(done?'Your monthly diary is complete.':'The month so far')+'</p><h1>'+esc(S.name)+'’s month</h1><div class="notes"><p>You have spent '+fmt(tot)+' of your '+fmt(S.budget)+' budget.</p><p>That works out to '+fmt(avg)+' a day.</p>'+(hi?'<p>Day '+hd+' was your highest at '+fmt(hi)+'.</p>':'')+'<p>'+ns+' no-spend '+(ns===1?'day':'days')+' so far.</p>'+(c?'<p>'+c+' was your biggest category.</p>':'')+'</div><span class="pn">1</span></section>';
 var m=Math.max.apply(null,days.concat([1])),bars=days.map(function(v,j){var k=j+1;return '<button class="'+(k===todayN()?'today ':'')+(v?'':'none')+'" style="height:'+(v?Math.max(4,v/m*100):1.5)+'%" data-d="'+k+'" title="Day '+k+': '+fmt(v)+'" aria-label="Day '+k+', '+fmt(v)+'"></button>'}).join('');
 var R='<section class="page right"><h2>Spending by day</h2><div class="chart">'+bars+'</div><div class="ticks"><span>Day 1</span><span>Day 15</span><span>Day 30</span></div><p class="empty">Tap a bar to open that day.</p><span class="pn">2</span></section>';
 setTimeout(function(){document.querySelectorAll('.chart button').forEach(function(b){b.onclick=function(){var k=+b.dataset.d;if(k<=maxView()){view=k;mode='day';render()}}})},0);
 return L+R}
document.addEventListener('click',function(e){if(navigating)return;var id=e.target.id;
 if(id==='pv')go(view-1,-1);else if(id==='nx')go(view+1,1);
 else if(id==='sm'){mode=mode==='sum'?'day':'sum';render()}
 else if(id==='st')settings()});
function go(n,dir){if(navigating||n<1||n>maxView())return;var b=$('.book');
 if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches||innerWidth<=820){view=n;mode='day';render();return}
 navigating=true;$('#pv').disabled=true;$('#nx').disabled=true;
 b.classList.add(dir>0?'out-next':'out-prev');
 setTimeout(function(){
  view=n;mode='day';render();
  var book=$('.book'),cls=dir>0?'in-next':'in-prev',page=book.querySelector(dir>0?'.left':'.right'),finished=false,timer;
  function finish(){if(finished)return;finished=true;clearTimeout(timer);book.classList.remove(cls);navigating=false;var p=$('#pv'),x=$('#nx');if(p)p.disabled=view<=1&&mode==='day';if(x)x.disabled=view>=maxView()&&mode==='day'}
  page.addEventListener('animationend',finish,{once:true});book.classList.add(cls);timer=setTimeout(finish,400)
 },260)}
var step=0,tmp={};
function cover(s){step=s;var q=['What’s your name?','What’s your monthly budget?','Daily spending goal','ready'][s],a=$('#app');
 if(s===3){a.innerHTML='<div class="cover"><h1>Your diary is ready, '+esc(S.name)+'.</h1><p class="quote">Thirty pages, one for each day.</p><button class="btn" id="go">Open my diary</button></div>';$('#go').onclick=function(){render()};return}
 a.innerHTML='<form class="cover" id="cf" autocomplete="off"><h1>My Expense Diary</h1><p class="quote">'+(s===0?'A page for every day of the month.':'You can change this later in Settings.')+'</p><label for="ci">'+q+(s===2?' (optional)':'')+'</label><input id="ci" '+(s===0?'name="diary-name" autocomplete="off" type="text" maxlength="30" required':'type="number" min="'+(s===1?1:0)+'" placeholder="₹"'+(s===1?' required':''))+' autofocus><button class="btn" type="submit">Continue</button></form>';
 $('#cf').onsubmit=function(ev){ev.preventDefault();var v=$('#ci').value.trim();
  if(s===0)S.name=v;if(s===1)S.budget=+v;if(s===2){S.goal=+v||0;S.start=iso(new Date());S.entries={};view=1;save()}
  cover(s+1)}}
function csv(){var r=[['Date','Day','Name','Category','Amount','Payment','Note']];for(var i=1;i<=30;i++)list(i).forEach(function(e){r.push([iso(dateOf(i)),i,e.name,e.cat,e.amt,e.pay,e.note])});return r.map(function(x){return x.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(',')}).join('\n')}
function settings(){var d=$('#dlg');
 d.innerHTML='<h2 style="margin-top:0">Settings</h2><label>Name</label><input id="sn" name="diary-name" autocomplete="off" value="'+esc(S.name)+'"><label>Monthly budget (₹)</label><input id="sb" type="number" value="'+S.budget+'"><label>Daily goal (₹)</label><input id="sg" type="number" value="'+S.goal+'"><div class="row"><button class="btn ink" id="ss">Save changes</button><button class="btn" id="sth">Switch light/dark</button><button class="btn" id="sc">Show CSV</button><button class="btn" id="sj">Show JSON</button></div><label>Export (select and copy)</label><textarea id="sx" readonly></textarea><div class="row"><button class="btn" id="sr">Start a new diary</button><button class="btn" id="sx2">Close</button></div>';
 d.showModal();
 $('#ss').onclick=function(){S.name=$('#sn').value.trim()||S.name;S.budget=+$('#sb').value||0;S.goal=+$('#sg').value||0;save();d.close();render()};
 $('#sth').onclick=function(){var dk=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);S.theme=dk?'light':'dark';document.documentElement.dataset.theme=S.theme;save()};
 $('#sc').onclick=function(){$('#sx').value=csv();$('#sx').select()};
 $('#sj').onclick=function(){$('#sx').value=JSON.stringify(S,null,2);$('#sx').select()};
 $('#sr').onclick=function(){if(confirm('This clears every page in the diary. Continue?')){S={name:'',budget:0,goal:0,start:'',entries:{},theme:S.theme};save();d.close();view=1;mode='day';render()}};
 $('#sx2').onclick=function(){d.close()}}
if(S.theme)document.documentElement.dataset.theme=S.theme;
view=S.start?currentDay():1;
render();
