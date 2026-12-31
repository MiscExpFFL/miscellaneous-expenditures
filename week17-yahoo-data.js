(function(){
'use strict';
const Y=window.SEASON_2026, S=window.MEFFL_WEEK17_CORE;
if(!Y||!S||Number(Y.week)>Number(S.targetWeek)||Y.week17YahooData?.capturedAt===S.capturedAt)return;
const target=Number(S.targetWeek), completed=Number(S.completedWeek);
const num=v=>{if(v==null||v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null};
const pair=(w,a,b)=>`${Number(w)||0}|${[String(a||''),String(b||'')].sort().join('|')}`;
const txKey=x=>[x.manager||'',x.team||'',x.type||'',x.add||'',x.drop||'',x.faab==null?'':x.faab,x.time||''].join('|').toLowerCase();
const expandPlayers=rows=>(rows||[]).map(r=>({
  week:r[0],team:r[1],manager:r[2],
  players:(r[3]||[]).map(p=>({name:p[0],pos:p[1],nflTeam:p[2],slot:p[3],status:p[4]||'',
    started:!!p[5],bench:!!p[6],points:p[7],projected:p[8],bye:p[9],opponent:p[10]||'',
    startPct:p[11],rosteredPct:p[12]})),
  rosterCount:r[4],starterCount:r[5],benchCount:r[6],starterPoints:r[7],benchPoints:r[8],
  starterProjectedPoints:r[9],benchProjectedPoints:r[10],scoredStarterCount:r[11],
  projectedStarterCount:r[12],emptySlots:r[13]||[],source:'yahoo-team-page'
}));
const txPlayer=p=>({name:p[0],nflTeam:p[1],pos:p[2],status:p[3]||'',action:p[4]||''});
S.data.transactions=(window.MEFFL_WEEK17_TX||[]).map(x=>{
  const added=(x[5]||[]).map(txPlayer),dropped=(x[6]||[]).map(txPlayer);
  return{team:x[0],manager:x[1],type:x[2],timestamp:x[3],faabSpent:x[4],added,dropped,players:[...added,...dropped]};
});
S.data.availablePlayers=(window.MEFFL_WEEK17_AV||[]).map(p=>({
  name:p[0],pos:p[1],nflTeam:p[2],status:p[3]||'',opponent:p[4]||'',bye:p[5],
  projected:p[6],weekProjection:p[7],preseasonRank:p[8],actualRank:p[9],seasonRank:p[10],
  rosteredPct:p[11],availability:p[12],waiverDate:p[13],gamesPlayed:p[14],
  poolPosition:p[15]||p[1],eligiblePositions:p[16]||String(p[1]||'').split(','),projectionRank:p[17]??null
}));
S.data.rosters=expandPlayers(window.MEFFL_WEEK17_ROSTERS);
S.data.completedLineups=expandPlayers(window.MEFFL_WEEK17_COMPLETED);
window.MEFFL_WEEKLY_IMPORTS=Array.isArray(window.MEFFL_WEEKLY_IMPORTS)?window.MEFFL_WEEKLY_IMPORTS:[];
if(!window.MEFFL_WEEKLY_IMPORTS.some(x=>x&&x.schema===S.schema&&Number(x.targetWeek)===target&&x.capturedAt===S.capturedAt))window.MEFFL_WEEKLY_IMPORTS.push(S);
window.MEFFL_WEEKLY_IMPORT=S;
Y.week=target;
Y.lastUpdated='December 30, 2026 · Week 17 Wednesday snapshot';
Y.collectorStatus={
  active:true,phase2Reconciled:true,phase2Counts:S.phase2Validation.checks,schema:S.schema,
  collectorVersion:S.collectorVersion,workflow:S.workflow,mode:'WEDNESDAY',capturedAt:S.capturedAt,
  completedWeek:completed,targetWeek:target,source:'Yahoo browser collector; source-backed normalization',
  validation:S.validation,originalCollectorValidation:S.provenance.originalCollectorValidation,
  originalCollectorValidationOk:S.provenance.originalCollectorValidation.ok,
  normalizedValidationOk:S.validation.ok,phase2Normalized:true,
  availablePoolComplete:true,availablePoolVerified:100,availablePoolTarget:100,
  availableFreeAgents:93,availableWaiverPlayers:7
};
Y.standings=(S.data.standings||[]).map(x=>({...x}));
for(const s of Y.standings){const t=(Y.teams||[]).find(x=>x.team===s.team);if(t)t.rank=s.rank;}
const finals=(S.data.matchups||[]).filter(m=>Number(m.week)===completed&&(m.final===true||String(m.status||'').toUpperCase()==='FINAL'));
const resultMap=new Map((Y.results||[]).map(r=>[pair(r.week,r.teamA||r.home,r.teamB||r.away),r]));
for(const m of finals)resultMap.set(pair(completed,m.teamA,m.teamB),{
  year:2026,week:completed,stage:m.stage,round:m.round,status:'FINAL',teamA:m.teamA,teamB:m.teamB,
  managerA:(Y.teams||[]).find(t=>t.team===m.teamA)?.manager||'',
  managerB:(Y.teams||[]).find(t=>t.team===m.teamB)?.manager||'',
  scoreA:num(m.scoreA),scoreB:num(m.scoreB),source:'Yahoo Wednesday capture'
});
Y.results=[...resultMap.values()].sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0)||String(a.teamA||'').localeCompare(String(b.teamA||'')));
Y.completedLineups=S.data.completedLineups.map(r=>({...r,players:r.players.map(p=>({...p}))}));
Y.liveRosters=S.data.rosters.map(r=>({...r,players:r.players.map(p=>({...p}))}));
const upcoming=(S.data.matchupProjections||[]).filter(m=>Number(m.week)===target);
Y.liveMatchupProjections=upcoming.map(m=>({...m,scoreA:null,scoreB:null}));
Y.liveScoring={week:target,mode:'YAHOO',capturedAt:S.capturedAt,matchups:upcoming.map(m=>({
  teamA:m.teamA,teamB:m.teamB,scoreA:null,scoreB:null,projectionA:num(m.projA),
  projectionB:num(m.projB),status:'UPCOMING',clock:''
}))};
Y.weekly=Y.weekly||{};
Y.weekly[String(completed)]=Y.weekly[String(completed)]||{};
Y.weekly[String(completed)].results=finals.map(m=>[m.teamA,m.teamB,String(m.scoreA),String(m.scoreB)]);
Y.weekly[String(completed)].collectorUpdatedAt=S.capturedAt;
Y.weekly[String(target)]=Y.weekly[String(target)]||{};
Y.weekly[String(target)].byes=[];
Y.weekly[String(target)].finished=Y.standings.filter(t=>!upcoming.some(m=>m.teamA===t.team||m.teamB===t.team)).map(t=>t.team);
Y.weekly[String(target)].round='Championship and placement games';
Y.waiverPriorityAsOf='December 9';
Y.weekly[String(target)].matchups=upcoming.map(m=>[m.teamA,m.teamB]);
Y.weekly[String(target)].yahooProjections=upcoming.map(m=>[m.teamA,m.teamB,m.projA,m.projB]);
Y.weekly[String(target)].collectorUpdatedAt=S.capturedAt;
const freshTx=S.data.transactions.map(x=>{
  const type=String(x.type||'MOVE').toUpperCase(),add=x.added.map(p=>p.name).filter(Boolean).join(', '),drop=x.dropped.map(p=>p.name).filter(Boolean).join(', ');
  return{type,manager:x.manager||'',team:x.team||'',add,drop,faab:x.faabSpent==null?null:num(x.faabSpent),time:x.timestamp||'',
    description:type==='TRADE'?[add?`Acquired ${add}`:'',drop?`Sent ${drop}`:''].filter(Boolean).join(' · '):[add?`Added ${add}`:'',drop?`Dropped ${drop}`:''].filter(Boolean).join(' · ')};
});
const oldTx=Array.isArray(Y.waiverWire?.recentTransactions)?Y.waiverWire.recentTransactions:[],seen=new Set(),seasonTx=[];
const recorded=new Set(oldTx.map(txKey));
for(const x of [...freshTx.filter(m=>!recorded.has(txKey(m))),...oldTx]){const k=txKey(x);if(!k||seen.has(k))continue;seen.add(k);seasonTx.push(x);}
const faab=(S.data.faab||[]).map(x=>({priority:num(x.priority),manager:x.manager||'',team:x.team||'',
  spent:x.remaining==null?null:Math.max(0,100-num(x.remaining)),remaining:num(x.remaining),claimsWon:null}));
const available=S.data.availablePlayers.map(p=>({
  name:p.name||'',position:p.pos||'',pos:p.pos||'',nflTeam:p.nflTeam||'',status:p.status||'',
  poolPosition:p.poolPosition||p.pos||'',eligiblePositions:[...(p.eligiblePositions||[])],
  availability:p.availability,waiverDate:p.waiverDate,opponent:p.opponent||'',bye:p.bye??null,
  recent:'—',projected:num(p.projected),weekProjection:num(p.weekProjection),
  preseasonRank:p.preseasonRank??null,actualRank:p.actualRank??null,seasonRank:p.seasonRank??null,projectionRank:p.projectionRank??null,
  rosteredPct:p.rosteredPct??null,gamesPlayed:p.gamesPlayed??null,faabSuggestion:''
})).filter(p=>p.name);
Y.waiverWire={...(Y.waiverWire||{}),apiStatus:'Yahoo updated · Dec 30 after waivers',lastUpdated:S.capturedAt,
  recentTransactions:seasonTx,faab,balancesAreUpperBounds:true,transactionWindowLimited:true,topAvailable:available};
const moveCounts=Object.fromEntries((Y.teams||[]).map(t=>[t.manager,0]));
for(const x of seasonTx)if(x.manager)moveCounts[x.manager]=(moveCounts[x.manager]||0)+1;
Y.transactionCounts2026=moveCounts;
if(Array.isArray(Y.transactionLeaderboard))Y.transactionLeaderboard=Y.transactionLeaderboard.map(r=>{
  const manager=r[0],y23=Number(r[1])||0,y24=Number(r[2])||0,y25=Number(r[3])||0,y26=moveCounts[manager]||0;
  return[manager,y23,y24,y25,y26,y23+y24+y25+y26];
}).sort((a,b)=>b[5]-a[5]||b[4]-a[4]||String(a[0]).localeCompare(String(b[0])));
Y.weekly[String(completed)].status='FINAL';
Y.weekly[String(target)].status='WEDNESDAY PREVIEW';
Y.previousModelSnapshot=Y.currentModelSnapshot||null;
Y.modelPendingWeek=target;
Y.week17YahooData=S;
})();
