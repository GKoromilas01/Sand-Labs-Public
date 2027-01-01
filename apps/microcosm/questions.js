// Microcosm character questionnaire: one bank shared by the game and join.html.
// Statement i belongs to trait T[i%5]; rounds 1 and 3 (i in 5-9, 15-19) are reverse-scored.
// The first 10 statements are the short form (2 per trait), all 20 the long form (4 per trait).
(function(g){
const T=['bold','social','curious','generous','dom'];
const R=[
 ['I run toward a strange noise to see what it is.','I feel best when I am surrounded by people.','I like to take a path nobody has taken.','If I find extra food, I share it with whoever is hungry.','When the group cannot decide, I take charge.'],
 ['I avoid risky situations if I can.','I need a lot of time alone.','I prefer the way I already know.','I keep what I find for myself.','I usually follow what the others choose.'],
 ['I would cross a fast river on a fallen log without much thought.','I introduce myself to strangers easily.','I would taste a strange fruit just to know what it is like.','I would give my own coat to someone who is cold.','If someone disagrees with me, I hold my ground.'],
 ['In a dangerous moment I prefer to wait and see.','Big gatherings tire me.','New things make me uneasy.','Other people\'s problems are not my business.','I step back to avoid arguments.']];
const Q=[];R.forEach((row,r)=>row.forEach((t,k)=>Q.push({t:T[k],text:t,rev:r%2===1})));
function score(v){const n=v.length,S={};T.forEach(t=>S[t]=[]);for(let i=0;i<n;i++){let x=Math.max(1,Math.min(7,+v[i]||4));if(Q[i].rev)x=8-x;S[Q[i].t].push((x-1)/6)}const p={};T.forEach(t=>{const a=S[t];p[t]=+(.2+(a.length?a.reduce((x,y)=>x+y,0)/a.length:.5)*.6).toFixed(2)});return p}
function fromTraits(p,n){const v=[];for(let i=0;i<n;i++){const x=Math.round(1+6*((p&&p[Q[i].t]!=null?p[Q[i].t]:.5)-.2)/.6),c=Math.max(1,Math.min(7,x));v.push(Q[i].rev?8-c:c)}return v}
g.MCQ={T,Q,score,fromTraits,LABELS:['Disagree a lot','Disagree','Disagree a little','Not sure','Agree a little','Agree','Agree a lot']};
})(typeof window!=='undefined'?window:self);
