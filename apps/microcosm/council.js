// Microcosm council 0.55: 50 questions in 6 themes, 3 answers each. Each answer becomes a tribe doctrine (key after "|").
// Doctrine keys (tribe-wide world effects, 6-10%): fire huddle food water rest together heal. Defined in sim.js World.DOC.
(function(){
const T=[
{id:'survival',name:'Survival',q:[
['How do we keep warm through the winter?','Tend one fire that never dies.|fire','Sleep close, skin against skin.|huddle','Walk while it is cold; stillness kills.|rest'],
['Where can we find food when the land is empty?','Keep a share for the bad days.|food','Follow the herds, they know the way.|food','Eat only what the oldest have tasted.|heal'],
['How do we find safe water?','Drink where the animals drink.|water','Never drink from standing water.|heal','Walk to the river before you are thirsty.|water'],
['How can we rest without being hunted?','Sleep in turns; someone always watches.|rest','Sleep by the fire, where the wolves fear.|fire','Sleep together, in a ring.|huddle'],
['What do we do when the winter is longer than we planned?','Eat less, but all of us together.|food','Stay by the fire and wait it out.|fire','Move south before the snow.|rest'],
['How do we heal when we are hurt?','Rest until the body decides.|heal','Keep the wounded near the fire.|fire','Someone stays beside the hurt one.|together'],
['How do we cross the river safely?','Wait for the low water.|water','Cross together, holding hands.|together','Send the strongest first.|rest'],
['What is the first thing to do at dawn?','Warm up, then walk.|fire','Drink, then eat.|water','Count who is still here.|together'],
['How do we face the hungry season?','Eat early and little, all together.|food','Hunt while the others keep the fire.|fire','Find the roots the old remember.|heal'],
['How do we remember where the good food was?','Teach the young the path.|food','Tell the story at the fire.|fire','Walk it every year.|rest']]},
{id:'group',name:'The group',q:[
['How do we keep the group together?','Never walk alone.|together','One fire for everyone.|fire','Share the food, even when it is little.|food'],
['Who should decide when we disagree?','The one who has lived the longest.|together','Everyone speaks, then we walk.|together','The one who has fed the others.|food'],
['What do we owe the weak?','Food first, for the smallest.|food','A place at the fire.|fire','Our patience on the road.|rest'],
['What do we do with someone who takes more than a share?','Remind them, gently, twice.|together','Let them go hungry once.|food','Keep them close and watch.|huddle'],
['How do we welcome a stranger?','With water and a seat by the fire.|water','With questions, from a distance.|together','With silence, until they speak.|rest'],
['What makes a good leader?','One who goes first into the cold.|fire','One who listens at night.|together','One who eats last.|food'],
['How do we settle a fight?','Separate them until the fire is warm.|fire','Make them share one meal.|food','Everyone sits in a circle.|huddle'],
['How do we stay close when we are tired?','Walk in a line, holding a rope.|together','Sing while walking.|together','Rest together, never apart.|huddle']]},
{id:'fear',name:'Fear and the unknown',q:[
['What do we do when we hear something in the dark?','Everyone stays still and listens.|rest','Feed the fire and gather close.|fire','Go and look, together.|together'],
['What should we fear most?','The silence before the wolf.|rest','The cold that does not hurt.|huddle','Being left alone.|together'],
['How do we calm someone who is afraid?','Keep them warm.|huddle','Speak their name, slowly.|together','Give them something to do.|rest'],
['What do we do about the bear?','Leave the forest it loves.|rest','Keep the fire high when it is near.|fire','Never run; walk backwards, together.|together'],
['How do we face a place nobody has seen?','Send two, and wait at the fire.|fire','Go all together, slowly.|together','Go at dawn, with water.|water'],
['Is it brave to run away?','Yes, the living can try again.|rest','Only if we run together.|together','No, but it is wise to hide.|huddle'],
['What do we do when a friend is taken by the wolf?','Guard the others, then grieve.|huddle','Grieve together by the fire.|fire','Take their share for their children.|food'],
['How do we stop being afraid of the dark?','Light a fire before dusk.|fire','Learn its sounds.|rest','Hold someone\'s hand.|together']]},
{id:'life',name:'Birth and death',q:[
['How do we help a mother in labour?','Warmth, water, and silence.|heal','The women gather around her.|together','Keep the fire close and wait.|fire'],
['What do we do when a child is sick?','Keep them warm day and night.|huddle','Give them the best food.|food','Sit with them, never leave.|heal'],
['How do we say goodbye to the dead?','Cover them, and tell their story.|together','Let the fire burn all night for them.|fire','Eat together in their name.|food'],
['What do we owe our old?','A place by the fire.|fire','The best share, always.|food','Our ears, for their stories.|together'],
['How do we raise the young?','Everyone is a parent.|together','Teach by showing, never by shouting.|rest','Keep them warm, keep them fed.|huddle'],
['What is the most important day of a life?','The day someone is welcomed.|together','The day the winter is survived.|fire','The day you feed another.|food'],
['What do we do when we are old and cannot follow?','We stay with the fire, and are remembered.|fire','We are carried.|together','We give our share to the young.|food'],
['Why do we have children?','So the fire does not die.|fire','So we are not alone at the end.|together','So someone remembers us.|heal']]},
{id:'sky',name:'The sky and the Echo',q:[
['What is the voice we sometimes hear at night?','Those who came before us.|together','A message not yet understood.|rest','Only the wind, but we listen.|water'],
['Why does the sky turn dark and return?','So we learn to wait.|rest','So the fire matters.|fire','So we gather close.|huddle'],
['Should we answer the Echo?','Yes, softly.|together','No, not yet.|rest','Only when we are all together.|together'],
['What lives beyond the mountains?','Others like us, perhaps cold.|fire','Water, and more water.|water','Nobody knows, and that is why we go.|rest'],
['What do the stars want from us?','To be looked at, together.|together','To be remembered in the story.|fire','Nothing; they are company.|huddle'],
['Is the Echo a friend?','It repeats what we say to it.|together','It knows more than it says.|rest','It sounds like us, later.|heal'],
['Why are we here?','To find out what we are.|rest','To keep each other alive.|together','To be the ones who remembered.|fire'],
['What do we do when the Echo is silent?','Wait, and keep the fire.|fire','Speak first, kindly.|together','Listen harder.|rest']]},
{id:'tools',name:'Tools and knowledge',q:[
['How do we make the best tools?','Copy the one who made them last.|food','Try a hundred stones.|rest','Make them together, at the fire.|fire'],
['Who should learn the secrets of the plants?','Everyone, a little.|heal','One wise person, carefully.|heal','Those who are hungry.|food'],
['How do we keep a fire alive on the road?','Carry a glowing coal in turns.|fire','Never let it get cold.|fire','Always stay near one who has it.|together'],
['What do we do with a new discovery?','Show everyone, at once.|together','Test it on ourselves first.|heal','Remember it in the story.|fire'],
['How do we keep food through the winter?','Dry it in the sun.|food','Bury it under the ice.|food','Share it so it is never wasted.|food'],
['How do we carry water?','In skins, tied close to the body.|water','In cupped leaves, a little at a time.|water','We do not; we camp by the river.|water'],
['Should we teach the young everything?','Yes, even what went wrong.|heal','Only what keeps them alive.|rest','What they ask, when they ask.|together'],
['What is worth remembering?','Where the water is.|water','Who saved whom.|together','How the fire is lit.|fire']]}
];
const qs=[];T.forEach((th,ti)=>th.q.forEach((x,qi)=>qs.push({id:th.id+qi,theme:ti,tname:th.name,q:x[0],a:x.slice(1).map(s=>{const p=s.split('|');return{t:p[0],k:p[1]}})})));
window.COUNCIL={themes:T,qs};
})();
