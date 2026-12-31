(function(){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pair=(a,b)=>[String(a||''),String(b||'')].sort().join('|');
const Y=()=>window.SEASON_2026||{};
const week=()=>Math.max(1,Number(Y().week)||1);
const done=()=>Number(Y().collectorStatus?.completedWeek)||Math.max(0,week()-1);
const page=()=>document.body?.dataset?.page||'';
const card=(t,b,k='')=>'<div class="card">'+(k?'<p class="eyebrow dark">'+esc(k)+'</p>':'')+'<h3>'+esc(t)+'</h3><p>'+b+'</p></div>';
function currentGames(E,w=done()){return (E.realResults?E.realResults():[]).filter(g=>Number(g.week)===Number(w))}
function commissioner(){
  let w=null,target=null;
  if(page()==='week'){w=Number(new URLSearchParams(location.search).get('week')||Y().week);target=document.querySelector('.weekly-full-article')}
  if(page()==='weeks'){const pub=Object.entries(Y().weekly||{}).map(([n,d])=>({week:Number(n),...d})).filter(x=>x.writeup&&!/write-up pending/i.test(x.headline||'')).sort((a,b)=>b.week-a.week)[0];w=pub?.week;target=document.querySelector('.weekly-hub-full .weekly-full-article')}
  if(!w||!target)return;
  const d=Y().weekly?.[String(w)]||{},id='commissioner-writeup-week-'+w;if(!d.commissionerWriteup||document.getElementById(id))return;
  target.insertAdjacentHTML('beforebegin','<article class="weekly-full-copy weekly-commissioner-article" id="'+id+'"><p class="eyebrow dark">'+esc(d.commissionerWriteupTitle||'Commissioners Write-Up')+'</p><p class="writeup-copy">'+esc(d.commissionerWriteup)+'</p></article>');
}
function stock(){
  if(!['home','warroom'].includes(page()))return;
  document.querySelectorAll('.stock-market-section .stock-model-note').forEach(n=>n.innerHTML='<b>Week '+week()+' · Wednesday close · December 30.</b> Franchise prices, ranks and signals use the live Power Index and the same model state as Odds and the War Room, based on results through Week '+done()+' and the post-waiver roster snapshot. Price changes use the previous week’s snapshot.');
}
function h2h(E){
  if(page()!=='h2h')return;
  document.querySelectorAll('section').forEach(s=>{if(/Five new H2H receipts/i.test(s.querySelector('h2')?.textContent||''))s.remove()});
  const games=currentGames(E),hero=document.querySelector('.page-hero');if(!hero||!games.length||document.getElementById('latest-h2h-receipts'))return;
  const rows=games.map(g=>{const a=g.teamA||g.home,b=g.teamB||g.away,ma=g.managerA||E.managerByTeam?.(a)||a,mb=g.managerB||E.managerByTeam?.(b)||b,sa=Number(g.scoreA),sb=Number(g.scoreB),win=sa>=sb?a:b,lose=sa>=sb?b:a,s=E.series?.(ma,mb);return '<tr><td><b>'+esc(win)+'</b> '+Math.max(sa,sb).toFixed(2)+'–'+Math.min(sa,sb).toFixed(2)+' '+esc(lose)+'</td><td>'+(s?esc(ma)+' '+s.w+'-'+s.l+' '+esc(mb):'Updated')+'</td></tr>'}).join('');
  hero.insertAdjacentHTML('afterend','<section class="section" id="latest-h2h-receipts"><div class="shell"><div class="section-head"><div><p class="eyebrow dark">WEEK '+done()+' ADDED</p><h2>'+games.length+' new H2H receipts</h2></div></div><div class="table-wrap"><table><thead><tr><th>Result</th><th>Updated series</th></tr></thead><tbody>'+rows+'</tbody></table></div></div></section>');
  const total=(E.allGames?E.allGames():[]).filter(g=>Number.isFinite(Number(g.scoreA))&&Number.isFinite(Number(g.scoreB))).length;
  document.querySelectorAll('section').forEach(s=>{if(s.querySelector('h2')?.textContent.trim()==='Every receipt'){const eb=s.querySelector('.eyebrow');if(eb)eb.textContent=total+'-GAME ARCHIVE'}});
}
function streaks(games){
  const managers=[...new Set(games.flatMap(g=>[g.managerA,g.managerB]).filter(Boolean))],out={};
  for(const m of managers){const gs=games.filter(g=>g.managerA===m||g.managerB===m).sort((a,b)=>(Number(a.year)-Number(b.year))||((Number(a.week)||99)-(Number(b.week)||99)));let cw=0,cl=0,mw=0,ml=0;for(const g of gs){const w=g.winner||(Number(g.scoreA)>Number(g.scoreB)?g.managerA:g.managerB);if(w===m){cw++;cl=0;mw=Math.max(mw,cw)}else{cl++;cw=0;ml=Math.max(ml,cl)}}out[m]={mw,ml}}return out;
}
function records(E){
  if(page()!=='records')return;
  document.querySelectorAll('section').forEach(s=>{if(/Week 1 checked against the vault/i.test(s.querySelector('h2')?.textContent||''))s.remove()});
  const all=(E.allGames?E.allGames():[]).filter(g=>String(g.stage||'Regular Season')==='Regular Season'&&Number.isFinite(Number(g.scoreA))&&Number.isFinite(Number(g.scoreB))),games=currentGames(E),hero=document.querySelector('.page-hero');
  if(!hero||!games.length||document.getElementById('latest-record-audit'))return;
  const scores=games.flatMap(g=>[{m:g.managerA,s:Number(g.scoreA)},{m:g.managerB,s:Number(g.scoreB)}]),hi=[...scores].sort((a,b)=>b.s-a.s)[0],lo=[...scores].sort((a,b)=>a.s-b.s)[0],margins=games.map(g=>({g,m:Math.abs(Number(g.scoreA)-Number(g.scoreB))})).sort((a,b)=>a.m-b.m),close=margins[0],big=margins.at(-1),comb=[...games].sort((a,b)=>(Number(b.scoreA)+Number(b.scoreB))-(Number(a.scoreA)+Number(a.scoreB)))[0];
  const cur=streaks(all),prior=streaks(all.filter(g=>!(Number(g.year)===2026&&Number(g.week)===done()))),cw=Object.entries(cur).sort((a,b)=>b[1].mw-a[1].mw)[0],pw=Object.entries(prior).sort((a,b)=>b[1].mw-a[1].mw)[0],cl=Object.entries(cur).sort((a,b)=>b[1].ml-a[1].ml)[0],pl=Object.entries(prior).sort((a,b)=>b[1].ml-a[1].ml)[0],changes=[];
  if(cw&&(!pw||cw[1].mw>pw[1].mw))changes.push('NEW RECORD: '+cw[0]+' W'+cw[1].mw+' is the longest regular-season win streak.');
  if(cl&&(!pl||cl[1].ml>pl[1].ml))changes.push('NEW RECORD: '+cl[0]+' L'+cl[1].ml+' is the longest regular-season losing streak.');
  const rec=g=>{const a=Number(g.scoreA),b=Number(g.scoreB);return a>=b?g.managerA+' '+a.toFixed(2)+'–'+b.toFixed(2)+' '+g.managerB:g.managerB+' '+b.toFixed(2)+'–'+a.toFixed(2)+' '+g.managerA};
  if(done()===14&&E.officialRegularSeason?.()){
    const leader=E.recordWatch().find(r=>r.record==='Highest single-season PF');
    if(leader?.receipt==='2026.')changes.push(leader.holder+' set the regular-season scoring record with '+leader.number+' points, passing Tommy’s 1,655.30 in 2025.');
    const moves=E.recordWatch().find(r=>r.record==='Most moves, three years');
    if(moves?.receipt.startsWith('2024'))changes.push(moves.holder+' has '+moves.number+' moves across 2024–26.');
  }
  const earlier=all.filter(g=>!(Number(g.year)===2026&&Number(g.week)===done()));
  if(done()===16){
    const moves=E.recordWatch().find(r=>r.record==='Most moves, three years');
    if(moves)changes.push(moves.holder+' extended the three-year activity record to '+moves.number+' documented moves across 2024–26. The regular-season scoring and streak records stand.');
  }
  if(done()===15){
    const quarters=E.allGames().filter(g=>g.round==='Quarterfinal').flatMap(g=>[g.scoreA,g.scoreB]).sort((a,b)=>b-a);
    const top=games.map(g=>({manager:g.scoreA>g.scoreB?g.managerA:g.managerB,points:Math.max(g.scoreA,g.scoreB)})).sort((a,b)=>b.points-a.points);
    if(top.length===2&&top.every((x,i)=>quarters[i]===x.points))changes.push(top[0].manager+' and '+top[1].manager+' posted the two highest quarterfinal scores in the archive since 2023. Regular-season records remain unchanged.');
  }
  if(earlier.length&&done()<=14){
    const oldScores=earlier.flatMap(g=>[Number(g.scoreA),Number(g.scoreB)]),oldHigh=Math.max(...oldScores),oldLow=Math.min(...oldScores);
    const oldMargins=earlier.map(g=>Math.abs(Number(g.scoreA)-Number(g.scoreB))),oldBig=Math.max(...oldMargins),oldClose=Math.min(...oldMargins);
    const oldCombined=Math.max(...earlier.map(g=>Number(g.scoreA)+Number(g.scoreB))),combined=Number(comb.scoreA)+Number(comb.scoreB);
    const equal=(a,b)=>Math.abs(a-b)<.005;
    if(hi.s>oldHigh+.005)changes.push('NEW RECORD: '+hi.m+' scored '+hi.s.toFixed(2)+', passing the previous regular-season high of '+oldHigh.toFixed(2)+'.');
    else if(equal(hi.s,oldHigh))changes.push('TIED RECORD: '+hi.m+' matched the regular-season high at '+hi.s.toFixed(2)+'.');
    if(lo.s<oldLow-.005)changes.push('NEW RECORD: '+lo.m+' scored '+lo.s.toFixed(2)+', the lowest regular-season total.');
    else if(equal(lo.s,oldLow))changes.push('TIED RECORD: '+lo.m+' matched the regular-season low at '+lo.s.toFixed(2)+'.');
    if(big.m>oldBig+.005)changes.push('NEW RECORD: '+rec(big.g)+' produced the largest regular-season margin, '+big.m.toFixed(2)+'.');
    else if(equal(big.m,oldBig))changes.push('TIED RECORD: '+rec(big.g)+' matched the largest regular-season margin, '+big.m.toFixed(2)+'.');
    if(close.m<oldClose-.005)changes.push('NEW RECORD: '+rec(close.g)+' is the closest regular-season finish, '+close.m.toFixed(2)+'.');
    else if(equal(close.m,oldClose))changes.push('TIED RECORD: '+rec(close.g)+' matched the closest regular-season margin, '+close.m.toFixed(2)+'.');
    if(combined>oldCombined+.005)changes.push('NEW RECORD: '+rec(comb)+' combined for '+combined.toFixed(2)+', the highest regular-season total.');
    else if(equal(combined,oldCombined))changes.push('TIED RECORD: '+rec(comb)+' matched the highest combined regular-season total, '+combined.toFixed(2)+'.');
  }
  hero.insertAdjacentHTML('afterend','<section class="section alt" id="latest-record-audit"><div class="shell"><div class="section-head"><div><p class="eyebrow dark">WEEKLY RECORD AUDIT</p><h2>Week '+done()+' checked against the vault</h2></div><p class="section-intro">'+esc(changes.length?changes.join(' '):'No tracked all-time record changed this week.')+'</p></div><div class="grid3">'+card(hi.m+' · '+hi.s.toFixed(2),'Week '+done()+' high.','WEEKLY HIGH')+card(lo.m+' · '+lo.s.toFixed(2),'Week '+done()+' low.','WEEKLY LOW')+card(rec(big.g),'Margin '+big.m.toFixed(2)+'.','BIGGEST MARGIN')+card(rec(close.g),'Margin '+close.m.toFixed(2)+'.','CLOSEST FINISH')+card((Number(comb.scoreA)+Number(comb.scoreB)).toFixed(2)+' combined','Highest combined game of Week '+done()+'.','SHOOTOUT')+card((cw?.[0]||'—')+' W'+(cw?.[1].mw||0),(cl?.[0]||'—')+' L'+(cl?.[1].ml||0),'STREAK RECORDS')+'</div></div></section>');
}
function schedule(E){
  if(page()!=='schedule')return;
  const map=new Map((E.realResults?E.realResults():[]).map(g=>[(Number(g.week)||0)+'|'+pair(g.teamA||g.home,g.teamB||g.away),g]));
  const lede=document.querySelector('.page-hero .lede');if(lede)lede.textContent='All 77 games through Week 16 are final. Patrick took fifth, Matt F. took sixth and the other eight teams play in Week 17.';
  for(const c of document.querySelectorAll('.schedule-team-card')){const team=c.querySelector('h3')?.textContent.trim();for(const line of c.querySelectorAll('.schedule-line')){const w=Number((line.getAttribute('href')||'').match(/week=(\d+)/)?.[1]||0),opp=line.querySelector('.schedule-opponent b')?.textContent.trim(),g=map.get(w+'|'+pair(team,opp)),tags=line.querySelector('.schedule-tags');if(!g||!tags||tags.querySelector('.final-result-tag'))continue;const same=(g.teamA||g.home)===team,sa=Number(same?(g.scoreA??g.homeScore):(g.scoreB??g.awayScore)),sb=Number(same?(g.scoreB??g.awayScore):(g.scoreA??g.homeScore));tags.insertAdjacentHTML('afterbegin','<em class="final-result-tag">'+(sa>sb?'W':'L')+' · '+sa.toFixed(2)+'–'+sb.toFixed(2)+'</em>')}}
  for(const c of document.querySelectorAll('.schedule-week-card')){const w=Number((c.querySelector('.schedule-week-head span')?.textContent||'').match(/\d+/)?.[0]||0);for(const row of c.querySelectorAll('.schedule-master-game')){const names=[...row.querySelectorAll('b')].map(x=>x.textContent.trim()),g=map.get(w+'|'+pair(names[0],names[1])),box=row.querySelector('div:last-child');if(!g||!box||box.querySelector('.final-result-tag'))continue;const same=(g.teamA||g.home)===names[0],sa=Number(same?(g.scoreA??g.homeScore):(g.scoreB??g.awayScore)),sb=Number(same?(g.scoreB??g.awayScore):(g.scoreA??g.homeScore));box.insertAdjacentHTML('afterbegin','<em class="final-result-tag">FINAL · '+sa.toFixed(2)+'–'+sb.toFixed(2)+'</em>')}}
}
function franchise(E){
  if(page()!=='franchise')return;
  const manager=new URLSearchParams(location.search).get('manager');if(!manager)return;
  const team=(Y().teams||[]).find(t=>t.manager===manager)?.team;if(!team)return;
  const results=(E.realResults?E.realResults():[]).filter(g=>[g.teamA||g.home,g.teamB||g.away].includes(team)).sort((a,b)=>Number(b.week||0)-Number(a.week||0));
  const last=results[0],up=(Y().liveMatchupProjections||[]).find(m=>[m.teamA,m.teamB].includes(team)),hero=document.querySelector('.page-hero');
  if(!hero||document.getElementById('franchise-current-week'))return;
  let lastText='No completed 2026 result yet.';
  if(last){const same=(last.teamA||last.home)===team,sa=Number(same?(last.scoreA??last.homeScore):(last.scoreB??last.awayScore)),sb=Number(same?(last.scoreB??last.awayScore):(last.scoreA??last.homeScore)),opp=same?(last.teamB||last.away):(last.teamA||last.home);lastText='Week '+last.week+' · '+(sa>sb?'W ':'L ')+sa.toFixed(2)+'–'+sb.toFixed(2)+' vs '+opp;}
  let nextText=Y().weekly?.[week()]?.finished?.includes(team)?'Season complete · '+E.likelyOpponent(team):Y().weekly?.[week()]?.byes?.includes(team)?E.likelyOpponent(team):'Upcoming matchup unavailable.';
  if(up){const same=up.teamA===team,opp=same?up.teamB:up.teamA,proj=Number(same?up.projA:up.projB),oppProj=Number(same?up.projB:up.projA);nextText='Week '+week()+' · vs '+opp+(Number.isFinite(proj)&&Number.isFinite(oppProj)?' · Yahoo '+proj.toFixed(2)+'–'+oppProj.toFixed(2):'');}
  hero.insertAdjacentHTML('afterend','<section class="section alt" id="franchise-current-week"><div class="shell"><div class="notice"><b>Last result</b> '+esc(lastText)+' <b>Next</b> '+esc(nextText)+'</div></div></section>');
}

function clean(){
  if(week()<=1)return;
  document.querySelectorAll('section').forEach(s=>{const t=s.textContent||'';if(/EARLY WEEK 2 BOARD|Week 1 activity reconciled|WEEK 1 LUCK CHECK|WEEK 1 LINEUP AUTOPSY/i.test(t))s.remove()});
}
function apply(){const E=window.MEFFL_ENGINE||{};if(!window.SEASON_2026)return;clean();stock();h2h(E);records(E);schedule(E);franchise(E)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{setTimeout(apply,25);setTimeout(apply,350)},{once:true});else{setTimeout(apply,25);setTimeout(apply,350)}
window.MEFFL_APPLY_WEDNESDAY_SITE=apply;
})();
