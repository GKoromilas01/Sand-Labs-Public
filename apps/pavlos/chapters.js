/* Pavlos story spine (0.5). The whole game is ONE ordered list of chapters.
   Every chapter is derived from the existing puzzle state, so saves (pavlos-adventure-v1) are unchanged.
   HOW TO ADD A CHAPTER OR SCENE LATER:
   1. add the puzzle flag(s) to engine.js (initial state + act) and to save.js requires[] (as for the festival);
   2. add ONE entry to CHAPTERS below (id, bilingual title, one-line goal, done(state));
   3. insert it before the last entry ("finale") so the game keeps a real ending; run tests/pavlos-chapters.test.cjs.
   The finale entry must stay last: complete(state) is true only when the final chapter is done. */
(function(root){'use strict';
const CHAPTERS=[
 {id:'radio',title:{el:'Το ραδιόφωνο',en:'The radio'},goal:{el:'Φτιάξε το ραδιόφωνο του Μήτσου με ό,τι βρεις.',en:'Fix Mitsos\u2019s radio with whatever you can find.'},done:s=>s.fixed},
 {id:'coffee',title:{el:'Ο καφές και η άδεια',en:'Coffee and the permit'},goal:{el:'Βρες το κλειδί, άλεσε καφέ και πάρε την άδεια από την πλατεία.',en:'Find the key, grind the coffee and get the permit in the square.'},done:s=>s.permit},
 {id:'ferry',title:{el:'Το πλοίο',en:'The ferry'},goal:{el:'Δώσε την άδεια στον καπετάνιο.',en:'Show the permit to the captain.'},done:s=>s.journeyWon},
 {id:'stage',title:{el:'Η σκηνή',en:'The stage'},goal:{el:'Μικρόφωνο, κουρτίνα και πρόγραμμα στην αίθουσα.',en:'Microphone, curtain and programme in the hall.'},done:s=>s.micFixed&&s.curtainOpen&&s.programmePosted},
 {id:'easter',title:{el:'Το Πάσχα',en:'Easter'},goal:{el:'Μεγάφωνο, έντυπο, σφραγίδα, δήμαρχος, άδεια.',en:'Megaphone, form, stamp, mayor, permit.'},done:s=>s.easterWon},
 {id:'wedding',title:{el:'Ο γάμος',en:'The wedding'},goal:{el:'Προσκλήσεις, τούρτα, δαχτυλίδι και γάμος στην αίθουσα.',en:'Invitations, cake, ring and the wedding in the hall.'},done:s=>s.weddingWon},
 {id:'photo',title:{el:'Η φωτογραφία',en:'The photo'},goal:{el:'Πάρε τη μηχανή, βάλε τους τρεις στη σωστή σειρά και βγάλε τη φωτογραφία στην αίθουσα.',en:'Borrow the camera, line the three up in the right order and take the photo in the hall.'},done:s=>s.photoWon},
 {id:'certificate',title:{el:'Το πιστοποιητικό',en:'The certificate'},goal:{el:'Ρώτα στην αίθουσα, φέρε δύο μάρτυρες και πάρε το πιστοποιητικό ότι υπάρχεις.',en:'Ask in the hall, bring two witnesses and get the certificate that you exist.'},done:s=>s.certWon},
 {id:'finale',title:{el:'Το πανηγύρι',en:'The festival'},goal:{el:'Φέρε τα εφόδια και ξεκίνα το πανηγύρι.',en:'Deliver the supplies and start the festival.'},done:s=>s.festivalWon}
];
const FINALE={
 el:{eyebrow:'ΤΕΛΟΣ',title:'Το πανηγύρι έγινε. Το χρέος έμεινε.',lines:['Ο Παύλος ανέβηκε στη σκηνή και είπε τον καλύτερο λόγο της ζωής του. Κανείς δεν κατάλαβε τι είπε, αλλά όλοι χειροκρότησαν από ευγένεια.','Ο Μήτσος έφερε καφέδες. Ο καπετάνιος έφερε το πλοίο. Η πλατεία έφερε τα έγγραφα, σε τρία αντίγραφα.','Το Πάσχα έγινε με αριθμό πρωτοκόλλου. Ο Χριστός Ανέστη βγήκε νόμιμα, μόνο η πομπή ζήτησε διευκρινίσεις.','Ο γάμος έγινε σε δώδεκα δόσεις. Το «ναι» το είπαν με μία, το δαχτυλίδι το πλήρωσε η τούρτα.','Η φωτογραφία έβγαλε όλους γελαστούς, εκτός από το τεφτέρι, που βγήκε θολό από ντροπή.','Το πιστοποιητικό βεβαίωσε επίσημα ότι ο Παύλος υπάρχει. Ισχύει ένα έτος και ανανεώνεται αποδεικνύοντας ότι υπήρχε πέρυσι.',
  'Και το τεφτέρι; 18,50. Αμετακίνητο. Σαν εθνικό μνημείο.'],again:'Παίξε ξανά από την αρχή',keep:'Συνέχισε να εξερευνάς',done:'Ολοκληρώθηκαν',debt:'Χρέος που έμεινε'},
 en:{eyebrow:'THE END',title:'The festival happened. The debt stayed.',lines:['Pavlos climbed the stage and gave the best speech of his life. Nobody understood it, but everybody clapped out of politeness.','Mitsos brought the coffees. The captain brought the boat. The square brought the paperwork, in triplicate.','Easter went ahead with a protocol number. The resurrection was announced lawfully; only the procession asked for clarification.','The wedding was paid in twelve instalments. They said yes in one go; the cake paid for the ring.','The photo made everyone smile, except the ledger, which came out blurry with shame.','The certificate officially confirmed that Pavlos exists. Valid for one year, renewable by proving he existed last year.',
  'And the ledger? 18.50. Immovable, like a national monument.'],again:'Play again from the start',keep:'Keep exploring',done:'Completed',debt:'Debt that remained'}
};
function progress(s){const list=CHAPTERS.map(c=>({id:c.id,title:c.title,goal:c.goal,done:Boolean(c.done(s))}));const doneCount=list.filter(c=>c.done).length,current=list.findIndex(c=>!c.done);return{chapters:list,doneCount,total:list.length,current:current<0?list.length-1:current,complete:list[list.length-1].done};}
const api={CHAPTERS,FINALE,progress};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PavlosChapters=api;
})(typeof globalThis!=='undefined'?globalThis:this);
