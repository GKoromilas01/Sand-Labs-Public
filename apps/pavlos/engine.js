/* Original puzzle state. No storage, requests, payments, or randomness. */
(function(root){'use strict';
const L=["You fixed my radio. Borrow the tools. If you lose them, I will add a workshop to your tab.", "Fix my radio first. Your technical CV currently says: good at borrowing.", "The tools are already on loan. My generosity has a serial number.", "An audio cable! Finally, a connection without a cousin at the ministry.", "One cable is enough. We are connecting a microphone, not the entire civil service.", "The microphone needs a tool kit and a cable from backstage. Shouting is not a repair.", "The microphone works. Unfortunately, so does my voice. The village cannot have everything.", "Already repaired. Do not improve it until it breaks again.", "Borrow this rope. Bring it back with fewer political knots.", "The rope is already spoken for. Unlike the festival budget.", "The curtain is jammed. A rope would give me leverage. My speeches only give headaches.", "Behind the curtain: the missing programme! It was filed under things somebody else would do.", "The curtain is open. The organisational mystery is not.", "Bring the programme from backstage. A lectern without a schedule is just furniture with ambition.", "Programme posted. We now know precisely how late everything will be.", "The programme is already posted. Changing it requires three committees and a pencil.", "First approve my ferry with the permit, then post the programme in the hall. I deliver supplies, not rumours.", "Supplies delivered! Chairs, cups and one crate marked not my responsibility.", "The supplies are here. Nobody can eat a second delivery note.", "We need a working microphone, a posted programme and delivered supplies. Confidence is not on the equipment list.", "The festival is on! Five locations, twelve favours and no budget. Mitsos still wants his eighteen fifty.", "The festival is running. For once, let somebody else hold the microphone."];
const initial=()=>({inventory:[],fixed:false,poster:false,distracted:false,won:false,grinder:false,permit:false,journeyWon:false,toolsLoaned:false,cableTaken:false,micFixed:false,ropeTaken:false,curtainOpen:false,programmePosted:false,suppliesDelivered:false,festivalWon:false,megaphoneTaken:false,stampTaken:false,formTaken:false,formStamped:false,formSigned:false,easterPermit:false,easterWon:false,invitesTaken:false,invitesSent:false,cakeTaken:false,ringTaken:false,weddingWon:false,cameraTaken:false,lineup:[],photoWon:false,certAsked:false,witnessMitsos:false,witnessCaptain:false,certWon:false,guestbookSigned:false,ferryAsked:false,calendarTaken:false,clockSet:false,ferryWon:false,letterRead:false,inspectorMet:false,verdictWon:false,roomAsked:false,deedTaken:false,keyTaken:false,viewOpened:false,roomWon:false,engAsked:false,phraseTaken:false,cardsMade:false,engWon:false,prankAsked:false,recorderTaken:false,callTaped:false,prankWon:false,parlAsked:false,timerTaken:false,lentilsTaken:false,parlWon:false,coachAsked:false,whistleTaken:false,planMade:false,coachWon:false,djAsked:false,antennaTaken:false,signalMade:false,djWon:false,vestAsked:false,vestTaken:false,vestTested:false,vestWon:false,rallyAsked:false,paintTaken:false,bannerMade:false,rallyWon:false,debt:18.5,speaker:'Παύλος',line:'Έχω ένα σχέδιο. Δεν είναι καλό, αλλά είναι δωρεάν.'});
function act(previous,target,item){
 if(previous.won&&['spoon','radio','poster','mitsos','speech','ledger'].includes(target))return previous;
 const s={...previous,inventory:[...previous.inventory],lineup:[...(previous.lineup||[])],speaker:'Παύλος'};
 const say=(speaker,line)=>{s.speaker=speaker;s.line=line;return s;};
 switch(target){
 case 'tools':if(s.toolsLoaned)return say('Μπάρμπα Μήτσος',L[2]);if(!s.fixed)return say('Μπάρμπα Μήτσος',L[1]);s.toolsLoaned=true;s.inventory.push('tools');return say('Μπάρμπα Μήτσος',L[0]);
 case 'cable':if(s.cableTaken)return say('Παύλος',L[4]);s.cableTaken=true;s.inventory.push('cable');return say('Παύλος',L[3]);
 case 'microphone':if(s.micFixed)return say('Παύλος',L[7]);if(item!=='tools'||!s.inventory.includes('tools')||!s.inventory.includes('cable'))return say('Παύλος',L[5]);s.micFixed=true;s.inventory=s.inventory.filter(x=>!['tools','cable'].includes(x));return say('Παύλος',L[6]);
 case 'rope':if(s.ropeTaken)return say('Καπετάνιος',L[9]);s.ropeTaken=true;s.inventory.push('rope');return say('Καπετάνιος',L[8]);
 case 'curtain':if(s.curtainOpen)return say('Παύλος',L[12]);if(item!=='rope'||!s.inventory.includes('rope'))return say('Παύλος',L[10]);s.curtainOpen=true;s.inventory=s.inventory.filter(x=>x!=='rope');s.inventory.push('programme');return say('Παύλος',L[11]);
 case 'lectern':if(s.programmePosted)return say('Παύλος',L[15]);if(item!=='programme'||!s.inventory.includes('programme'))return say('Παύλος',L[13]);s.programmePosted=true;s.inventory=s.inventory.filter(x=>x!=='programme');return say('Παύλος',L[14]);
 case 'supplies':if(s.suppliesDelivered)return say('Καπετάνιος',L[18]);if(!s.journeyWon||!s.programmePosted)return say('Καπετάνιος',L[16]);s.suppliesDelivered=true;return say('Καπετάνιος',L[17]);
 case 'megaphone':
  if(s.megaphoneTaken)return say('Μπάρμπα Μήτσος','Ένα μεγάφωνο έχεις. Δεν κάνουμε χορωδία από γραφειοκράτες.');
  if(!s.fixed)return say('Μπάρμπα Μήτσος','Πρώτα το ραδιόφωνο. Το μεγάφωνο το δίνω μόνο σε όποιον δείχνει τεχνική υπευθυνότητα.');
  s.megaphoneTaken=true;s.inventory.push('megaphone');return say('Μπάρμπα Μήτσος','Το μεγάφωνο του Πάσχα. Παλιό, δυνατό και ακατάλληλο για οικογενειακές διαφωνίες. Η μπαταρία έχει τη συναισθηματική σταθερότητα του προέδρου.');
 case 'drawer':
  if(s.stampTaken)return say('Παύλος','Η σφραγίδα βγήκε από το συρτάρι. Το συρτάρι ζητάει πρωτόκολλο εξόδου.');
  s.stampTaken=true;s.inventory.push('stamp');return say('Παύλος','Στο συρτάρι: μια σφραγίδα «ΕΓΚΡΙΝΕΤΑΙ». Κανείς δεν ξέρει τι εγκρίνει, γι’ αυτό εγκρίνει τα πάντα.');
 case 'forms':
  if(s.formStamped)return say('Υπάλληλος','Το έντυπο έχει σφραγίδα. Τώρα θέλει δήμαρχο, και ο δήμαρχος θέλει πομπή.');
  if(!s.formTaken){s.formTaken=true;s.inventory.push('form');return say('Υπάλληλος','Έντυπο Π-17: «Αίτηση για αίτηση». Θέλει σφραγίδα και υπογραφή. Και υπομονή, αλλά δεν υπάρχει πεδίο γι’ αυτήν.');}
  if(item==='stamp'&&s.inventory.includes('stamp')&&s.inventory.includes('form')){s.formStamped=true;s.inventory=s.inventory.filter(x=>!['stamp','form'].includes(x));s.inventory.push('stampedform');return say('Υπάλληλος','Σφραγίδα! Το έντυπο έγινε επίσημο και ελαφρώς απειλητικό.');}
  return say('Υπάλληλος','Το έντυπο θέλει σφραγίδα. Ψάξε στην αίθουσα, εκεί που τα συρτάρια κρύβουν ευθύνες.');
 case 'mayor':
  if(s.formSigned)return say('Δήμαρχος','Έχω ήδη υπογράψει. Αν υπογράψω ξανά, θα με κατηγορήσουν για ευελιξία.');
  if(item!=='stampedform'||!s.inventory.includes('stampedform'))return say('Δήμαρχος','Περπατώ στην πομπή και δεν υπογράφω κενά. Φέρε μου σφραγισμένο έντυπο και δώσ’ το μου στο χέρι. Είμαι κινητός, όχι ατάραχος.');
  s.formSigned=true;s.inventory=s.inventory.filter(x=>x!=='stampedform');s.inventory.push('signedform');return say('Δήμαρχος','Υπέγραψα εν κινήσει, σε κερί, με δανεική πένα. Νομικά ισχύει, πνευματικά αμφισβητείται.');
 case 'submit':
  if(s.easterPermit)return say('Υπάλληλος','Η άδεια Πάσχα εκδόθηκε. Αντίγραφα: τρία. Το τέταρτο το κρατώ για το υπόλοιπο σύμπαν.');
  if(item!=='signedform'||!s.inventory.includes('signedform'))return say('Υπάλληλος','Χωρίς υπογεγραμμένο έντυπο δεν υπάρχει αίτηση. Χωρίς αίτηση δεν υπάρχει Πάσχα, μόνο Μεγάλη Εβδομάδα με παράπονα.');
  s.easterPermit=true;s.inventory=s.inventory.filter(x=>x!=='signedform');return say('Υπάλληλος','Υπογραφή, σφραγίδα, καφές στο συρτάρι: η άδεια Πάσχα εκδόθηκε! Έχεις δικαίωμα να φωνάξεις «Χριστός Ανέστη» μέχρι τις δέκα το βράδυ.');
 case 'easter':
  if(s.easterWon)return say('Παύλος','Το μεγάφωνο ήχησε. Η πομπή σταμάτησε, ο ήχος όχι.');
  if(!s.easterPermit||item!=='megaphone'||!s.inventory.includes('megaphone'))return say('Παύλος','Θέλω άδεια Πάσχα και μεγάφωνο στο χέρι. Δύο αδύνατα τεκμήρια, ένα πανηγύρι.');
  s.easterWon=true;s.inventory=s.inventory.filter(x=>x!=='megaphone');return say('Παύλος','Χριστός Ανέστη, με πρωτόκολλο! Το μεγάφωνο φώναξε πρώτο και η πομπή ακολούθησε με νόμιμη καθυστέρηση. Το πανηγύρι έχει πλέον ήχο, άδεια και αρκετή ένταση.');
 case 'invites':
  if(s.invitesTaken)return say('Παύλος','Οι προσκλήσεις έχουν ήδη παρθεί. Αν πάρεις κι άλλες, θα πρέπει να καλέσεις και τα ψάρια.');
  if(!s.easterWon)return say('Παύλος','Μόνο μετά το Πάσχα. Οι προσκλήσεις θέλουν αριθμό πρωτοκόλλου και ο αριθμός είναι ακόμα στο τυπογραφείο.');
  s.invitesTaken=true;s.inventory.push('invitations');return say('Παύλος','Οι προσκλήσεις: δώδεκα αντίγραφα, ένα για κάθε δόση. Τυπώθηκαν με το μελάνι της περασμένης Πρωτοχρονιάς.');
 case 'mailbox':
  if(s.invitesSent)return say('Υπάλληλος','Οι προσκλήσεις έφυγαν ήδη. Οι καλεσμένοι ήδη διαπραγματεύονται το δώρο σε δόσεις.');
  if(item!=='invitations'||!s.inventory.includes('invitations'))return say('Υπάλληλος','Στείλε τις προσκλήσεις από το γραφείο της πλατείας. Εδώ δεν τις παραλαβαίνει κανείς.');
  s.invitesSent=true;s.inventory=s.inventory.filter(x=>x!=='invitations');return say('Υπάλληλος','Οι προσκλήσεις στάλθηκαν. Ο γάμος είναι πλέον δημόσια υποχρέωση.');
 case 'cake':
  if(s.cakeTaken)return say('Μπάρμπα Μήτσος','Η τούρτα είναι ήδη στα χέρια σου. Δεν διαιρείται άλλο, και τα έχουμε ήδη διαιρέσει όλα.');
  if(!s.easterWon)return say('Μπάρμπα Μήτσος','Μόνο μετά το Πάσχα. Ο γάμος θέλει πρώτα να τελειώσουν οι νηστείες και οι ευθύνες.');
  s.cakeTaken=true;s.inventory.push('cake');return say('Μπάρμπα Μήτσος','Η τούρτα του γάμου, σε δώδεκα δόσεις: πρώτα ο πάτος, μετά η κρέμα, μετά η ελπίδα. Προς το παρόν είναι όλη μαζί και λίγο στραβή.');
 case 'ring':
  if(s.ringTaken)return say('Καπετάνιος','Το δαχτυλίδι το έχεις ήδη. Αν το χάσεις στο λιμάνι, το βρίσκει ο γλάρος και το πουλάει.');
  if(item!=='cake'||!s.inventory.includes('cake'))return say('Καπετάνιος','Χωρίς τούρτα δεν πάω πουθενά. Ο καπετάνιος δεν δέχεται μετρητά, μόνο γλυκά και υποσχέσεις.');
  s.ringTaken=true;s.inventory=s.inventory.filter(x=>x!=='cake');s.inventory.push('ring');return say('Καπετάνιος','Η τούρτα έγινε δαχτυλίδι. Ο καπετάνιος το λέει ανταλλαγή, η εφορία θα το πει κάτι άλλο.');
 case 'wedding':
  if(s.weddingWon)return say('Παύλος','Ο γάμος έγινε. Το πρόγραμμα είναι τώρα στην ουρά για δόση δεκατρία.');
  if(!s.invitesSent||item!=='ring'||!s.inventory.includes('ring'))return say('Παύλος','Θέλω προσκλήσεις που έφυγαν και δαχτυλίδι στο χέρι. Ο γάμος δεν γίνεται με καλές προθέσεις, μόνο με αποδείξεις.');
  s.weddingWon=true;s.inventory=s.inventory.filter(x=>x!=='ring');return say('Παύλος','Ναι! Ο γάμος έγινε σε δώδεκα δόσεις, αλλά το «ναι» το είπαν και οι δύο με μία. Το χρέος δεν το ρώτησε κανείς.');

 case 'camera':
  if(s.cameraTaken)return say('Υπάλληλος','Η μηχανή είναι ήδη στα χέρια σου. Η δεύτερη θα χρειαζόταν δεύτερο έντυπο.');
  if(!s.weddingWon)return say('Υπάλληλος','Η μηχανή δίνεται μόνο μετά τον γάμο. Πρώτα το γεγονός, μετά η απόδειξη.');
  s.cameraTaken=true;s.inventory.push('camera');return say('Υπάλληλος','Η φωτογραφική μηχανή του δήμου. Για το κάδρο: από τον ψηλότερο στον κοντύτερο. Πρώτα το πλοίο, μετά το γραφείο, μετά το τραπέζι.');
 case 'poseMitsos':case 'poseCaptain':case 'poseMayor':{
  const key=target==='poseMitsos'?'mitsos':target==='poseCaptain'?'captain':'mayor',name=key==='mitsos'?'Μπάρμπα Μήτσος':key==='captain'?'Καπετάνιος':'Δήμαρχος';
  if(!s.cameraTaken||s.photoWon)return say(name,s.photoWon?'Η φωτογραφία έχει βγει. Κρεμάστηκε στην αίθουσα, δίπλα στο χρέος.':'Χωρίς μηχανή δεν ποζάρω. Η εμφάνισή μου έχει τιμή.');
  if(s.lineup.includes(key))return say(name,'Έχω ήδη πάρει θέση στη σειρά. Μην με μετακινείς, είμαι ακριβώς εκεί που θέλω.');
  s.lineup.push(key);return say(name,'Στέκομαι στη σειρά. Πες μου πότε χαμογελάμε και πότε πληρώνουμε.');}
 case 'photo':
  if(s.photoWon)return say('Παύλος','Η φωτογραφία έχει βγει. Κρεμάστηκε στην αίθουσα, δίπλα στο χρέος.');
  if(!s.cameraTaken||!s.inventory.includes('camera'))return say('Παύλος','Φωτογραφία χωρίς μηχανή λέγεται ζωγραφική, και δεν έχουμε προϋπολογισμό.');
  if(s.lineup.length<3)return say('Παύλος','Λείπει κόσμος από το κάδρο. Μια φωτογραφία με άδειες θέσεις λέγεται αντιπολίτευση.');
  if(s.lineup.join()!=='captain,mayor,mitsos'){s.lineup=[];return say('Παύλος','Η σειρά βγήκε στραβά: φάνηκε ο Μήτσος και το πλοίο έγινε φόντο. Όλοι ξανά στη σειρά.');}
  s.photoWon=true;s.inventory=s.inventory.filter(x=>x!=='camera');return say('Παύλος','Κλικ! Ο καπετάνιος, ο δήμαρχος και ο Μήτσος σε μία φωτογραφία, όλοι χαμογελαστοί. Το χρέος δεν φαίνεται, γιατί βγήκε κλειστό μάτι.');
 case 'guestbook':
  if(s.guestbookSigned)return say('Γραμματέας','Το βιβλίο επισκεπτών έχει ήδη την υπογραφή σου. Και τρεις κηλίδες από λουκουμάδες.');
  if(!s.festivalWon)return say('Γραμματέας','Το βιβλίο επισκεπτών ανοίγει μετά το πανηγύρι. Πριν, είναι απλώς ένα πολύ βαρύ τετράδιο.');
  s.guestbookSigned=true;return say('Γραμματέας','Υπέγραψες: Παύλος, κάτοικος. Στη στήλη Παρατηρήσεις έγραψες: Ζω, ευχαριστώ. Η αίθουσα χειροκρότησε, κυρίως για να σταματήσεις να γράφεις.');
 case 'certificate':
  if(s.certWon)return say('Υπάλληλος','Το πιστοποιητικό υπάρχει. Εσύ ακόμη εξετάζεσαι.');
  if(!s.photoWon)return say('Υπάλληλος','Πρώτα η φωτογραφία του χωριού. Χωρίς φωτογραφία είσαι απλώς φήμη.');
  if(!s.certAsked){s.certAsked=true;return say('Υπάλληλος','Πιστοποιητικό ότι υπάρχεις; Θέλω δύο μάρτυρες που να λένε ότι σε έχουν δει: έναν από το καφενείο και έναν από το λιμάνι.');}
  if(!s.witnessMitsos||!s.witnessCaptain)return say('Υπάλληλος',s.witnessMitsos||s.witnessCaptain?'Έχω έναν μάρτυρα. Για τον νόμο, ένας μάρτυρας είναι παράπονο.':'Έχω κανέναν μάρτυρα. Χωρίς μάρτυρες υπάρχεις μόνο στη φαντασία σου.');
  s.certWon=true;return say('Υπάλληλος','Πιστοποιείται ότι ο Παύλος υπάρχει. Ισχύει για ένα έτος και ανανεώνεται αποδεικνύοντας ότι υπήρχε πέρυσι.');
 case 'witnessMitsos':
  if(s.witnessMitsos)return say('Μπάρμπα Μήτσος','Έχω ήδη καταθέσει. Τον είδα, τον είδα και μου χρωστάει.');
  if(!s.certAsked)return say('Μπάρμπα Μήτσος','Μάρτυρας; Για ποιο έγκλημα; Πρώτα πήγαινε στην αίθουσα και ρώτα τι ζητάνε.');
  s.witnessMitsos=true;return say('Μπάρμπα Μήτσος','Ορκίζομαι ότι ο Παύλος υπάρχει. Τον έχω στο τεφτέρι, με χρονολογία και τόκο.');
 case 'witnessCaptain':
  if(s.witnessCaptain)return say('Καπετάνιος','Έχω ήδη υπογράψει. Η υπογραφή μου είναι δεμένη στην προβλήτα.');
  if(!s.certAsked)return say('Καπετάνιος','Μάρτυρας δεν είμαι. Εγώ μεταφέρω, δεν βεβαιώνω. Ρώτα πρώτα στην αίθουσα.');
  s.witnessCaptain=true;return say('Καπετάνιος','Τον είδα να τρέχει πίσω από το πλοίο. Όποιος τρέχει, υπάρχει. Το υπογράφω.');

 case 'roomAsk':
  if(s.roomWon)return say('Υπάλληλος','Το δωμάτιο ανήκει πλέον σε όλους. Δηλαδή σε σένα, αλλά με τρεις παρατηρήσεις.');
  if(!s.inspectorMet)return say('Υπάλληλος','Η διαθήκη ανοίγει μετά τον επιθεωρητή. Πρώτα πρέπει να αποδειχθεί ότι ζείτε, μετά ότι κληρονομείτε.');
  if(s.roomAsked)return say('Υπάλληλος','Κλειδί στη θεία Βούλα, μερίδιο στον ξάδερφο Λάκη, θέα στον θείο Στάθη. Η σειρά είναι δική σου, η ευθύνη δική τους.');
  s.roomAsked=true;return say('Υπάλληλος','Ο θείος σου σου άφησε δωμάτιο με θέα στη θάλασσα. Το κλειδί το έχει η θεία Βούλα, το μερίδιο ο ξάδερφος Λάκης και τα παντζούρια της θέας ο θείος Στάθης. Ο καθένας δίνει μόνο ό,τι του ζητήσει ο προηγούμενος.');
 case 'cousin':
  if(s.deedTaken)return say('Ξάδερφος Λάκης','Το μερίδιο το έχεις. Μην το δείξεις σε κανέναν, γιατί θα ζητήσει το δικό του.');
  if(!s.roomAsked)return say('Ξάδερφος Λάκης','Μερίδιο; Ποιο μερίδιο; Αν υπήρχε, θα το είχα ήδη πουλήσει. Ρώτα πρώτα στην αίθουσα τι αφήνει η διαθήκη.');
  s.deedTaken=true;s.inventory.push('deed');return say('Ξάδερφος Λάκης','Το μερίδιό μου: ένα τέταρτο του δωματίου, το κάτω αριστερό. Το δίνω, με τον όρο ότι η θέα δεν μετράει ως έπιπλο.');
 case 'aunt':
  if(s.keyTaken)return say('Θεία Βούλα','Το κλειδί το έχεις. Το κρατούσα σαράντα χρόνια για να μην το χάσει κανείς. Εγώ το έχασα δύο φορές.');
  if(!s.roomAsked)return say('Θεία Βούλα','Κλειδί; Εγώ δεν δίνω κλειδιά σε όποιον περνά από το λιμάνι. Πάρε πρώτα χαρτί από την αίθουσα.');
  if(item!=='deed'||!s.inventory.includes('deed'))return say('Θεία Βούλα','Το κλειδί δίνεται μόνο σε όποιον έχει μερίδιο. Φέρε μου τίτλο από τον Λάκη, και ό,τι φέρεις, να είναι υπογεγραμμένο.');
  s.keyTaken=true;s.inventory=s.inventory.filter(x=>x!=='deed');s.inventory.push('roomkey');return say('Θεία Βούλα','Τίτλος σωστός, υπογραφή στραβή, άρα γνήσιος. Πάρε το κλειδί. Στο δωμάτιο μη φέρεις ψάρι.');
 case 'uncle':
  if(s.viewOpened)return say('Θείος Στάθης','Η θέα ανοίχτηκε. Η θάλασσα φαίνεται σε όποιον δεν κοιτά την ταράτσα του γείτονα.');
  if(!s.roomAsked)return say('Θείος Στάθης','Η θέα είναι οικογενειακή υπόθεση και το Σάββατο έχω κηδεία. Πρώτα η αίθουσα και η διαθήκη.');
  if(item!=='roomkey'||!s.inventory.includes('roomkey'))return say('Θείος Στάθης','Τα παντζούρια της θέας ανοίγουν μόνο μπροστά στο κλειδί. Να το δω με τα μάτια μου και μετά το πιστεύω.');
  s.viewOpened=true;return say('Θείος Στάθης','Κλειδί αληθινό! Ανοίγω τα παντζούρια. Η θέα είναι όλη δική σου, εκτός από τη γλάστρα μου στην άκρη του κάδρου.');
 case 'roomEnter':
  if(s.roomWon)return say('Υπάλληλος','Το δωμάτιο ανοίχτηκε. Μετράμε τη θέα, και για τη γλάστρα έχει υποβληθεί ένσταση.');
  if(!s.viewOpened)return say('Παύλος','Πρώτα να ανοίξουν τα παντζούρια της θέας, αλλιώς θα μπω σε δωμάτιο με θέα σε τοίχο.');
  if(item!=='roomkey'||!s.inventory.includes('roomkey'))return say('Παύλος','Χωρίς κλειδί το δωμάτιο μένει μια όμορφη ιδέα με αριθμό πόρτας.');
  s.roomWon=true;s.inventory=s.inventory.filter(x=>x!=='roomkey');return say('Παύλος','Μπήκα! Το δωμάτιο έχει θέα στη θάλασσα, κρεβάτι, τρεις συγγενείς και μία γλάστρα υπό αμφισβήτηση. Κληρονομιά με όλα τα μέρη της, εκτός από το χρέος που ήρθε ήδη πρώτο.');
 case 'engAsk':
  if(s.engWon)return say('Υπάλληλος','Ο Πρώην μίλησε αγγλικά σε διεθνές βήμα. Το χειροκρότημα ήταν ευγενικό, η μετάφραση υποχρεωτική.');
  if(!s.roomWon)return say('Υπάλληλος','Η πρόσκληση από το εξωτερικό ανοίγει μετά την κληρονομιά. Πρώτα το δωμάτιο, μετά το διεθνές βήμα.');
  if(s.engAsked)return say('Υπάλληλος','Ο Πρώην θα μιλήσει ζωντανά στον πρώην Αμερικανό Πρόεδρο. Φρασεολόγιο από την πλατεία, μετάφραση από τον Μήτσο και προπόνηση στο λιμάνι.');
  s.engAsked=true;return say('Υπάλληλος','Πρόσκληση από ίδρυμα του εξωτερικού: ο Πρώην πρέπει να απαντήσει ζωντανά στα αγγλικά. Το τελευταίο του λεξιλόγιο ήταν «εντάξει» και ένα αμήχανο γέλιο. Χρειάζεται φρασεολόγιο, μετάφραση και προπόνηση.');
 case 'phrasebook':
  if(s.phraseTaken)return say('Υπάλληλος','Το φρασεολόγιο το έχεις ήδη. Η σελίδα «Πώς λέμε ευχαριστώ» είναι τσαλακωμένη από χρήση.');
  if(!s.engAsked)return say('Υπάλληλος','Φρασεολόγιο; Πρώτα μάθε στην αίθουσα γιατί το θες. Εγώ δεν δίνω αγγλικά σε τυχαίους.');
  s.phraseTaken=true;s.inventory.push('phrasebook');return say('Υπάλληλος','Το «Αγγλικά Πεζοδρομίου, έκδοση 1987». Περιέχει δεκαεπτά φράσεις, από τις οποίες οι δώδεκα σημαίνουν κάτι άλλο.');
 case 'tutor':
  if(s.cardsMade)return say('Μπάρμπα Μήτσος','Οι κάρτες είναι έτοιμες. Μην τις βρέξεις, γράφω με μολύβι και με αξιοπρέπεια.');
  if(!s.engAsked)return say('Μπάρμπα Μήτσος','Αγγλικά; Εγώ ξέρω μόνο «σάντουιτς» και «χρέος». Ρώτα πρώτα στην αίθουσα.');
  if(item!=='phrasebook'||!s.inventory.includes('phrasebook'))return say('Μπάρμπα Μήτσος','Φέρε μου το φρασεολόγιο. Δεν μεταφράζω από μνήμης, μόνο από βιβλίο και με αγανάκτηση.');
  s.cardsMade=true;s.inventory=s.inventory.filter(x=>x!=='phrasebook');s.inventory.push('cards');return say('Μπάρμπα Μήτσος','Διέγραψα τις φράσεις που σημαίνουν κάτι άλλο και κράτησα τρεις: «Nice to meet you», «Please repeat» και «I will answer in Greek». Οι κάρτες είναι έτοιμες, με ελληνική προφορά από κάτω, για ασφάλεια.');
 case 'english':
  if(s.engWon)return say('Ο Πρώην','Μίλησα αγγλικά και δεν γέλασα ούτε μία φορά από αμηχανία. Μόνο από χαρά.');
  if(!s.cardsMade||item!=='cards'||!s.inventory.includes('cards'))return say('Ο Πρώην','Χωρίς κάρτες θα απαντήσω με γέλιο. Το γέλιο είναι διεθνές, αλλά δεν περνάει ως απάντηση.');
  s.engWon=true;s.inventory=s.inventory.filter(x=>x!=='cards');return say('Παύλος','Nice to meet you! Please repeat! Οι δύο πρώτες φράσεις βγήκαν τέλεια και στην τρίτη απάντησε ελληνικά, αλλά με ύφος. Το ακροατήριο χειροκρότησε. Το νόημα: όποιος προετοιμάζεται δεν ντρέπεται να ζητήσει να του το ξαναπούν.');
 case 'prankAsk':
  if(s.prankWon)return say('Υπάλληλος','Η φάρσα γύρισε στον φαρσέρ. Ο φαρσέρ ζήτησε συγγνώμη, κάτι που δεν είχε ξανασυμβεί σε φάρσα.');
  if(!s.engWon)return say('Υπάλληλος','Πρώτα τα αγγλικά. Η φάρσα δεν περιμένει, αλλά η σειρά των κεφαλαίων περιμένει.');
  if(s.prankAsked)return say('Υπάλληλος','Ο φαρσέρ καλεί κάθε βράδυ το καφενείο. Χρειάζεται μαγνητόφωνο από το λιμάνι, μια κλήση στο καφενείο και ακρόαση στην αίθουσα.');
  s.prankAsked=true;return say('Υπάλληλος','Κάποιος που λέγεται φαρσέρ παίρνει τηλέφωνο το καφενείο και παριστάνει τον Υπουργό Γαλήνης: ζητά τεφτέρι, χρέη και ρολόγια. Ο Μήτσος τρέμει. Βρες τρόπο να σταματήσει χωρίς να το κάνεις χειρότερο.');
 case 'recorder':
  if(s.recorderTaken)return say('Καπετάνιος','Το μαγνητόφωνο το έχεις. Το θέλω πίσω μέχρι το Πάσχα του επόμενου αιώνα.');
  if(!s.prankAsked)return say('Καπετάνιος','Μαγνητόφωνο; Για ποιον λόγο; Εγώ κάνω μόνο αγγλικά και κινήσεις λιμανιού.');
  s.recorderTaken=true;s.inventory.push('recorder');return say('Καπετάνιος','Πάρε το μαγνητόφωνο. Έχει μέσα μια κασέτα που έχει γράψει πάνω της τρεις φορές, οπότε ό,τι πεις θα ακουστεί με ηχώ.');
 case 'callTape':
  if(s.callTaped)return say('Μπάρμπα Μήτσος','Η κλήση ηχογραφήθηκε. Ο Μήτσος δεν θέλει να την ξανακούσει, ούτε εκείνος.');
  if(!s.prankAsked)return say('Μπάρμπα Μήτσος','Γραμμή; Το τηλέφωνο δεν είναι για δοκιμές, είναι για κακές ειδήσεις.');
  if(item!=='recorder'||!s.inventory.includes('recorder'))return say('Μπάρμπα Μήτσος','Χωρίς μαγνητόφωνο δεν αποδεικνύεται τίποτα. Ένας ισχυρισμός χωρίς κασέτα είναι απλώς ιστορία.');
  s.callTaped=true;s.inventory=s.inventory.filter(x=>x!=='recorder');s.inventory.push('recording');return say('Μπάρμπα Μήτσος','Ο φαρσέρ κάλεσε ξανά. Απάντησα με φωνή Υπουργού και το μαγνητόφωνο έπιασε τα πάντα: πρώτα τις απειλές, μετά τα γέλια και στο τέλος ένα «ήταν αστείο;» από την άλλη μεριά.');
 case 'playback':
  if(s.prankWon)return say('Υπάλληλος','Η ηχογράφηση παίχτηκε. Ο φαρσέρ ζήτησε συγγνώμη από όλους.');
  if(!s.callTaped)return say('Υπάλληλος','Δεν έχω τίποτα να παίξω. Η δικαιοσύνη χωρίς ηχητικό ντοκουμέντο λέγεται απλώς συζήτηση.');
  if(item!=='recording'||!s.inventory.includes('recording'))return say('Υπάλληλος','Επίλεξε την ηχογράφηση από τις αποσκευές σου.');
  s.prankWon=true;s.inventory=s.inventory.filter(x=>x!=='recording');return say('Παύλος','Η αίθουσα άκουσε την κασέτα και γέλασε, αλλά με τον φαρσέρ, όχι με τον Μήτσο. Ο φαρσέρ ζήτησε συγγνώμη και κέρασε καφέ. Το νόημα: η φάρσα δεν είναι αστεία όταν το θύμα φοβάται. Γίνεται αστεία μόνο όταν γελούν όλοι μαζί.');
 case 'parlAsk':
  if(s.parlWon)return say('Υπάλληλος','Η Βουλή του χωριού ησύχασε. Ο Υπουργός του Ρολογιού και ο Πατριώτης της Φακής συμφώνησαν σε ένα πράγμα: ότι ο άλλος μίλησε πολύ.');
  if(!s.prankWon)return say('Υπάλληλος','Πρώτα η φάρσα. Η Βουλή του χωριού συνεδριάζει μετά.');
  if(s.parlAsked)return say('Υπάλληλος','Χρονόμετρο από τον Μήτσο, φακή από τον καπετάνιο και ειρήνη στην αίθουσα.');
  s.parlAsked=true;return say('Υπάλληλος','Στην αίθουσα τσακώνονται δύο βουλευτές της γειτονιάς. Ο Υπουργός του Ρολογιού δείχνει τον καρπό του και λέει ότι το ρολόι είναι δώρο. Ο Πατριώτης της Φακής πουλά στην τηλεαγορά ένα βότανο για όλα. Κανείς δεν τελειώνει πρόταση. Χρειάζεται χρονόμετρο και κάτι ζεστό στο πιάτο.');
 case 'timer':
  if(s.timerTaken)return say('Μπάρμπα Μήτσος','Το χρονόμετρο δουλεύει. Δύο λεπτά ο καθένας και μετά σιωπή, για όλους.');
  if(!s.parlAsked)return say('Μπάρμπα Μήτσος','Χρονόμετρο; Αυτό είναι για το αβγό και για την υπομονή μου, που έχουν την ίδια διάρκεια.');
  s.timerTaken=true;s.inventory.push('timer');return say('Μπάρμπα Μήτσος','Πάρε το χρονόμετρο των αβγών. Γυρνάει μέχρι τα δύο λεπτά, ακριβώς όσο αντέχω εγώ έναν βουλευτή.');
 case 'lentils':
  if(s.lentilsTaken)return say('Καπετάνιος','Η σούπα σερβιρίστηκε. Ο καπετάνιος ζητά μόνο το πιάτο πίσω.');
  if(!s.parlAsked)return say('Καπετάνιος','Σούπα; Δεν έχει αρχίσει ακόμα η συνεδρίαση, οπότε κανείς δεν πρέπει να ζεσταθεί.');
  if(item!=='timer'||!s.inventory.includes('timer'))return say('Καπετάνιος','Η φακή θέλει χρόνο, αλλιώς γίνεται σκυρόδεμα. Φέρε χρονόμετρο.');
  s.lentilsTaken=true;s.inventory=s.inventory.filter(x=>x!=='timer');s.inventory.push('lentils');return say('Καπετάνιος','Δύο λεπτά και ούτε ένα δευτερόλεπτο παραπάνω. Ιδού η φακή: ζεστή, αλμυρή και χωρίς πολιτική προτίμηση.');
 case 'truce':
  if(s.parlWon)return say('Υπάλληλος','Η ειρήνη κρατά. Η σούπα τελείωσε, οι διαφωνίες όχι, αλλά τώρα τις λένε με γεμάτο στόμα.');
  if(!s.lentilsTaken)return say('Υπάλληλος','Χωρίς σούπα δεν μπαίνω ανάμεσά τους. Ξέρω τον κίνδυνο του επαγγέλματος.');
  if(item!=='lentils'||!s.inventory.includes('lentils'))return say('Υπάλληλος','Επίλεξε τη φακή από τις αποσκευές σου.');
  s.parlWon=true;s.inventory=s.inventory.filter(x=>x!=='lentils');return say('Παύλος','Έβαλες το χρονόμετρο στα δύο λεπτά και το πιάτο στη μέση. Ο Υπουργός του Ρολογιού και ο Πατριώτης της Φακής έφαγαν πρώτα, μίλησαν μετά και για πρώτη φορά άκουσαν ο ένας τον άλλον. Το νόημα: η διαφωνία θέλει σειρά και φαγητό. Η φωνή δεν κερδίζει, το χρονόμετρο κερδίζει.');
 case 'letter':
  if(s.letterRead)return say('Παύλος','Το γράμμα το ξέρω απέξω: «Το νησί διαγράφεται, εκτός αν αποδείξει ότι ζει». Δέκα άρθρα, καμία έκπληξη.');
  s.letterRead=true;return say('Υπουργείο Παράτασης Ζωής','Έντυπο Ζ-9. Λόγω αδράνειας το νησί Αντίμπαφος διαγράφεται από τον χάρτη στο τέλος της σεζόν. Εξαίρεση: απόδειξη ζωής σε εννέα άρθρα, από ραδιόφωνο μέχρι πανηγύρι. Επιθεωρητής θα ελέγξει. Με εκτίμηση, η Αναμονή.');
 case 'timetable':
  if(s.ferryWon)return say('Καπετάνιος','Το πλοίο έφυγε χθες και έφτασε σήμερα. Ο πίνακας δρομολογίων δεν σχολιάζει.');
  if(!s.certWon)return say('Καπετάνιος','Πρώτα το πιστοποιητικό. Εγώ μεταφέρω μόνο όσους υπάρχουν, και μόνο με απόδειξη.');
  if(!s.ferryAsked){s.ferryAsked=true;return say('Καπετάνιος','Ο επιθεωρητής είναι στο πλοίο και δεν κατεβαίνει. Το δρομολόγιο γράφει ότι το πλοίο έφυγε χθες· άρα εκείνος δεν έχει φτάσει ακόμα. Θέλω ένα εισιτήριο που να ισχύει χθες. Ρώτα στην πλατεία για τη σελίδα του χθες.');}
  return say('Καπετάνιος','Ακόμα το χθες ψάχνεις; Σελίδα ημερολογίου από την πλατεία, ρολόι από το καφενείο, και μετά εισιτήριο.');
 case 'calendar':
  if(s.calendarTaken)return say('Υπάλληλος','Τη σελίδα του χθες την πήρες. Το σήμερα δεν είναι διαθέσιμο, το έχω δεσμεύσει.');
  if(!s.ferryAsked)return say('Υπάλληλος','Σελίδα του χθες; Για ποιο λόγο; Το χθες είναι αρχειοθετημένο και απαγορεύεται η ανακαίνιση.');
  s.calendarTaken=true;s.inventory.push('calendar');return say('Υπάλληλος','Η σελίδα του χθες, σε μοναδικό αντίγραφο. Μην τη διαβάσεις πολλές φορές, φθείρεται από την ανάμνηση.');
 case 'clock':
  if(s.clockSet)return say('Μπάρμπα Μήτσος','Το ρολόι δείχνει χθες. Είναι το πιο ακριβές όργανο του χωριού, τρέχει με καθυστέρηση ηθελημένη.');
  if(!s.calendarTaken||item!=='calendar'||!s.inventory.includes('calendar'))return say('Μπάρμπα Μήτσος','Το ρολόι δεν γυρνά πίσω χωρίς ημερολόγιο. Έχει αρχές. Φέρε μου σελίδα και θα το βάλω στο χθες.');
  s.clockSet=true;s.inventory=s.inventory.filter(x=>x!=='calendar');s.inventory.push('ticket');return say('Μπάρμπα Μήτσος','Έκανα το ρολόι χθες. Το εισιτήριο το γράφω με χθεσινή ημερομηνία, και το χρεώνω σε σημερινή τιμή. Άλλωστε, το χθες είναι πιο φθηνό μόνο στις αναμνήσεις.');
 case 'lateferry':
  if(s.ferryWon)return say('Επιθεωρητής','Έφτασα χθες. Σήμερα απλώς το επιβεβαιώνω.');
  if(!s.ferryAsked)return say('Καπετάνιος','Το πλοίο έφυγε χθες. Μην πατάς πάνω του, δεν είναι εδώ.');
  if(item!=='ticket'||!s.inventory.includes('ticket'))return say('Καπετάνιος','Χωρίς εισιτήριο που ισχύει χθες, ο επιθεωρητής δεν κατεβαίνει. Είναι τυπικός, όχι ταξιδιώτης.');
  s.ferryWon=true;s.inventory=s.inventory.filter(x=>x!=='ticket');return say('Καπετάνιος','Εισιτήριο χθεσινό, σφραγίδα σημερινή! Το πλοίο έφυγε χθες και έφτασε σήμερα, νόμιμα και με καθυστέρηση ενός ολόκληρου ημερολογίου. Ο επιθεωρητής κατεβαίνει.');
 case 'inspector':
  if(s.inspectorMet)return say('Επιθεωρητής','Παρατηρώ. Μην με κοιτάτε, παρατηρώ ήδη τη μισή πλατεία.');
  if(!s.letterRead)return say('Επιθεωρητής','Δεν σας γνωρίζω και δεν με γνωρίζετε. Ρωτήστε στο καφενείο γιατί ήρθα, εκεί έχουν το γράμμα.');
  if(!s.certWon)return say('Επιθεωρητής','Ζώντες; Θέλω αποδείξεις. Επιστρέφω όταν το χωριό αποδείξει ότι υπάρχει, κατά προτίμηση με πιστοποιητικό.');
  if(!s.ferryWon)return say('Επιθεωρητής','Δεν έχω φτάσει ακόμα. Το δρομολόγιο γράφει ότι το πλοίο έφυγε χθες. Μιλήστε με τον καπετάνιο και φέρτε εισιτήριο που να ισχύει.');
  s.inspectorMet=true;return say('Επιθεωρητής','Πιστοποιητικό, φωτογραφία, γάμος, Πάσχα. Εντυπωσιακό για νησί που δεν υπάρχει. Θα μείνω για το πανηγύρι: θα μετρήσω ζωή, με χρονόμετρο.');
 case 'verdict':
  if(s.verdictWon)return say('Επιθεωρητής','Η κρίση εκδόθηκε. Το νησί υπάρχει. Το χρέος του Μήτσου όχι: δεν είναι δική μου αρμοδιότητα.');
  if(!s.festivalWon)return say('Επιθεωρητής','Η κρίση βγαίνει μετά το πανηγύρι. Πρώτα θέλω να δω ζωή, κατά προτίμηση με μουσική.');
  s.verdictWon=true;return say('Επιθεωρητής','Βρήκα ραδιόφωνο, καφέ με άδεια, πλοίο, σκηνή, Πάσχα, γάμο, φωτογραφία και πιστοποιητικό. Το νησί ΖΕΙ. Σφραγίζω το Ζ-9. Μόνο μία εκκρεμότητα: 18,50 στο τεφτέρι του Μήτσου. Δεν είναι δική μου αρμοδιότητα. Είναι κάτι χειρότερο: οικογενειακή.');
 case 'coachAsk':
  if(s.coachWon)return say('Υπάλληλος','Ο προπονητής έκανε τάιμ άουτ και σχέδιο. Η ομάδα του χωριού έχασε με 2-1, αλλά για πρώτη φορά ήξερε γιατί.');
  if(!s.parlWon&&!s.festivalWon)return say('Υπάλληλος','Το γήπεδο ανοίγει μετά τη Βουλή του χωριού. Πρώτα η ειρήνη, μετά ο αγωνιστικός χώρος.');
  if(s.coachAsked)return say('Υπάλληλος','Ο προπονητής φωνάζει από τον πάγκο. Χρειάζεται πίνακα από την πλατεία, σχέδιο στο καφενείο και τάιμ άουτ στο λιμάνι.');
  s.coachAsked=true;return say('Υπάλληλος','Η ομάδα του χωριού χάνει 0-3 και ο προπονητής φωνάζει «ΠΙΕΣΗ!» χωρίς να λέει σε ποιον. Δεν έχει χαρτί, ούτε σχέδιο. Βοήθησέ τον να σταματήσει να φωνάζει και να αρχίσει να σκέφτεται.');
 case 'clipboard':
  if(s.whistleTaken)return say('Υπάλληλος','Ο πίνακας είναι ήδη στα χέρια σου. Το μολύβι είναι δεμένο με σπάγκο, από εμπειρία.');
  if(!s.coachAsked)return say('Υπάλληλος','Πίνακας; Πρώτα μάθε στην πλατεία ποιος τον χρειάζεται. Εγώ δεν δανείζω στον πρώτο που φωνάζει.');
  s.whistleTaken=true;s.inventory.push('clipboard');return say('Υπάλληλος','Ο πίνακας του γηπέδου: ένα χαρτί, ένα μολύβι και ένα σχέδιο που λέει μόνο «επίθεση». Έχεις δουλειά.');
 case 'tactics':
  if(s.planMade)return say('Μπάρμπα Μήτσος','Το σχέδιο είναι έτοιμο. Μην το τσαλακώσεις, έχει τρία βελάκια και ένα ξεχασμένο τηλέφωνο.');
  if(!s.coachAsked)return say('Μπάρμπα Μήτσος','Σχέδιο; Για ποιον; Ρώτα πρώτα τον υπάλληλο στην πλατεία.');
  if(item!=='clipboard'||!s.inventory.includes('clipboard'))return say('Μπάρμπα Μήτσος','Φέρε τον πίνακα. Εγώ ξέρω από καφέδες, όχι από βελάκια χωρίς χαρτί.');
  s.planMade=true;s.inventory=s.inventory.filter(x=>x!=='clipboard');s.inventory.push('plan');return say('Μπάρμπα Μήτσος','Ζωγράφισα τρία βελάκια: ένας κρατάει την μπάλα, ένας τρέχει και ένας ακούει τον άλλο. Το σχέδιο είναι απλό, γι’ αυτό μπορεί να δουλέψει.');
 case 'timeout':
  if(s.coachWon)return say('Προπονητής','Το τάιμ άουτ έγινε. Ο προπονητής ήπιε νερό, μίλησε σιγά και κανείς δεν χρειάστηκε να φωνάξει.');
  if(!s.planMade||item!=='plan'||!s.inventory.includes('plan'))return say('Προπονητής','Χωρίς σχέδιο το τάιμ άουτ είναι απλώς ένα λεπτό όπου φωνάζουμε πιο οργανωμένα.');
  s.coachWon=true;s.inventory=s.inventory.filter(x=>x!=='plan');return say('Παύλος','Τάιμ άουτ! Ο προπονητής έδειξε το σχέδιο, οι παίκτες κατάλαβαν και η ομάδα έπαιξε ως ομάδα. Το νόημα: ένα ήρεμο σχέδιο νικάει μια δυνατή φωνή.');
 case 'djAsk':
  if(s.djWon)return say('Υπάλληλος','Το ραδιόφωνο της γειτονιάς παίζει ξανά. Ο παραγωγός μιλάει λιγότερο και ακούγεται περισσότερο.');
  if(!s.coachWon&&!s.festivalWon)return say('Υπάλληλος','Η εκπομπή ξεκινά μετά το ματς. Πρώτα ο προπονητής, μετά ο ήχος.');
  if(s.djAsked)return say('Υπάλληλος','Ο παραγωγός μιλάει χωρίς σήμα. Χρειάζεται κεραία από το λιμάνι, σήμα στο καφενείο και εκπομπή εδώ στην αίθουσα.');
  s.djAsked=true;return say('Υπάλληλος','Το ραδιόφωνο της γειτονιάς εκπέμπει μόνο παράπονα και παύσεις. Ο παραγωγός λέει «ακούτε;» και κανείς δεν ακούει. Φτιάξε του σήμα πριν χάσει και τους δύο ακροατές του.');
 case 'antenna':
  if(s.antennaTaken)return say('Καπετάνιος','Την κεραία την έχεις. Το καράβι θα ακούει μόνο τον άνεμο για λίγο.');
  if(!s.djAsked)return say('Καπετάνιος','Κεραία; Πρώτα μάθε στην αίθουσα ποιος μιλάει χωρίς να ακούγεται.');
  s.antennaTaken=true;s.inventory.push('antenna');return say('Καπετάνιος','Η κεραία του καϊκιού. Πιάνει ραδιόφωνο, καιρό και κουτσομπολιό σε τρία χωριά.');
 case 'tuner':
  if(s.signalMade)return say('Μπάρμπα Μήτσος','Το σήμα είναι καθαρό. Μην πειράξεις το κουμπί, είναι στη θέση που ακούγεται ο Τσιτσάνης.');
  if(!s.djAsked)return say('Μπάρμπα Μήτσος','Σήμα; Πρώτα ρώτα στην αίθουσα γιατί το θέλεις.');
  if(item!=='antenna'||!s.inventory.includes('antenna'))return say('Μπάρμπα Μήτσος','Φέρε την κεραία. Χωρίς κεραία, το ραδιόφωνο ακούει μόνο τον εαυτό του.');
  s.signalMade=true;s.inventory=s.inventory.filter(x=>x!=='antenna');s.inventory.push('signal');return say('Μπάρμπα Μήτσος','Έδεσα την κεραία στο παράθυρο. Το ραδιόφωνο πιάνει τώρα όλη τη γειτονιά, ακόμα και τους ακροατές που δεν ήξεραν ότι υπάρχουν.');
 case 'onair':
  if(s.djWon)return say('Παραγωγός','Η εκπομπή έγινε. Ο παραγωγός είπε μία ευγενική κουβέντα, έβαλε ένα τραγούδι και το χωριό άκουσε.');
  if(!s.signalMade||item!=='signal'||!s.inventory.includes('signal'))return say('Παραγωγός','Χωρίς σήμα είμαι ο πιο ειλικρινής παραγωγός του κόσμου: μιλάω σε άδειο δωμάτιο.');
  s.djWon=true;s.inventory=s.inventory.filter(x=>x!=='signal');return say('Παύλος','Στον αέρα! Ο παραγωγός σταμάτησε να παραπονιέται, είπε «καλησπέρα» και άφησε ένα τραγούδι να μιλήσει. Το νόημα: όταν δεν έχεις κάτι καλό να πεις, άφησε τη μουσική.');
 case 'vestAsk':
  if(s.vestWon)return say('Υπάλληλος','Το «θαυματουργό» γιλέκο πήγε πίσω στον πωλητή, με απόδειξη. Ο πωλητής μοίρασε δωρεάν ομπρέλες για να μη φύγει με άδεια χέρια.');
  if(!s.djWon&&!s.festivalWon)return say('Υπάλληλος','Ο πωλητής έρχεται μετά την εκπομπή. Πρώτα το ραδιόφωνο, μετά η διαφήμιση.');
  if(s.vestAsked)return say('Υπάλληλος','Ο πωλητής ορκίζεται ότι το γιλέκο αντέχει τα πάντα. Χρειάζεται γιλέκο από την πλατεία, δοκιμή στο λιμάνι και επιστροφή στο καφενείο.');
  s.vestAsked=true;return say('Υπάλληλος','Ο κύριος Νανός πουλάει το «Νανο-γιλέκο Ω-Μ-Ε-Γ-Α»: αντέχει βροχή, κρύο, χρέη και κουτσομπολιό. Κοστίζει μόνο τα χρήματα όλου του χωριού. Πριν πληρώσει κανείς, βρες αν αντέχει έστω μια σταγόνα.');
 case 'vest':
  if(s.vestTaken)return say('Πωλητής','Το γιλέκο το έχεις ήδη. Η ετικέτα γράφει «μην πλένετε, μην βρέχετε, μην ρωτάτε».');
  if(!s.vestAsked)return say('Πωλητής','Γιλέκο; Πρώτα ρώτα στην αίθουσα ποιος το πουλάει και με τι υποσχέσεις.');
  s.vestTaken=true;s.inventory.push('vest');return say('Πωλητής','Το γιλέκο. Λάμπει σαν διαφήμιση και ζυγίζει σαν υπόσχεση. Ας δούμε αν ζυγίζει και σαν κάτι άλλο.');
 case 'splash':
  if(s.vestTested)return say('Καπετάνιος','Το γιλέκο είναι μουσκεμένο. Το νανο ήταν ένα, το νερό έγινε δύο.');
  if(!s.vestAsked)return say('Καπετάνιος','Δοκιμή; Πρώτα ρώτα στην αίθουσα ποιο είναι το θαύμα.');
  if(item!=='vest'||!s.inventory.includes('vest'))return say('Καπετάνιος','Φέρε το γιλέκο. Θάλασσα έχω, αποδείξεις δεν έχω.');
  s.vestTested=true;s.inventory=s.inventory.filter(x=>x!=='vest');s.inventory.push('wetvest');return say('Καπετάνιος','Ένα κύμα, μία σταγόνα, ένα γιλέκο βρεγμένο ως το κόκαλο. Η δοκιμή έγινε σε δέκα δευτερόλεπτα και με μηδέν νανο.');
 case 'refund':
  if(s.vestWon)return say('Πωλητής','Η επιστροφή έγινε. Το χωριό κράτησε τα χρήματά του και έμαθε να ζητά απόδειξη πριν πιστέψει.');
  if(!s.vestTested||item!=='wetvest'||!s.inventory.includes('wetvest'))return say('Πωλητής','Χωρίς απόδειξη ότι δεν αντέχει, εγώ δεν επιστρέφω τίποτα. Η σκέψη μου είναι δωρεάν, αλλά το γιλέκο όχι.');
  s.vestWon=true;s.inventory=s.inventory.filter(x=>x!=='wetvest');return say('Παύλος','Επιστροφή χρημάτων! Ο πωλητής είδε το μουσκεμένο γιλέκο και έδωσε πίσω όλα τα χρήματα. Το νόημα: ένα θαύμα που δεν αντέχει μια σταγόνα νερό δεν αξίζει ούτε ένα ευρώ.');
 case 'rallyAsk':
  if(s.rallyWon)return say('Υπάλληλος','Η πορεία έγινε και ο λάκκος στον δρόμο σκεπάστηκε την επόμενη εβδομάδα. Το χωριό έμαθε ότι ένα συγκεκριμένο αίτημα περπατάει πιο μακριά από δέκα συνθήματα.');
  if(!s.vestWon&&!s.festivalWon)return say('Υπάλληλος','Η συγκέντρωση ξεκινά μετά το γιλέκο. Πρώτα η απόδειξη, μετά το σύνθημα.');
  if(s.rallyAsked)return say('Υπάλληλος','Η νεολαία του χωριού φωνάζει «ΔΙΚΑΙΟΣΥΝΗ!» και «ΑΛΛΑΓΗ!». Χρειάζεται μπογιά από το καφενείο, πανό εδώ στην πλατεία και πορεία στο λιμάνι.');
  s.rallyAsked=true;return say('Υπάλληλος','Η νεολαία του χωριού έχει μεγάφωνο, σημαίες και δέκα συνθήματα. Αίτημα δεν έχει κανένα. Βοήθησέ τους να γράψουν πάνω στο πανό κάτι που μπορεί κανείς να κάνει μέχρι την Παρασκευή.');
 case 'paint':
  if(s.paintTaken)return say('Μπάρμπα Μήτσος','Την μπογιά την έχεις ήδη. Ό,τι άλλο βάψεις, το πληρώνεις εσύ.');
  if(!s.rallyAsked)return say('Μπάρμπα Μήτσος','Μπογιά; Πρώτα μάθε στην πλατεία τι θα γράψεις. Δεν δίνω μπογιά για λέξεις χωρίς νόημα.');
  s.paintTaken=true;s.inventory.push('paint');return say('Μπάρμπα Μήτσος','Το κουτί με την κόκκινη μπογιά. Αρκετή για ένα πανό και για μία αναφορά στον δήμαρχο.');
 case 'banner':
  if(s.bannerMade)return say('Υπάλληλος','Το πανό είναι έτοιμο και γράφει: «ΒΟΥΛΩΣΤΕ ΤΟΝ ΛΑΚΚΟ ΤΗΣ ΠΛΑΤΕΙΑΣ». Στεγνώνει ακόμα.');
  if(!s.rallyAsked)return say('Υπάλληλος','Πανό; Πρώτα ρώτα εδώ τι ζητάει η νεολαία.');
  if(item!=='paint'||!s.inventory.includes('paint'))return say('Υπάλληλος','Φέρε μπογιά. Τα συνθήματα με μαρκαδόρο δεν φαίνονται από τον δήμαρχο.');
  s.bannerMade=true;s.inventory=s.inventory.filter(x=>x!=='paint');s.inventory.push('banner');return say('Υπάλληλος','Άφησες τα δέκα συνθήματα και έγραψες ένα αίτημα: «ΒΟΥΛΩΣΤΕ ΤΟΝ ΛΑΚΚΟ». Όλοι κατάλαβαν τι ζητάνε, ακόμα και ο λάκκος.');
 case 'march':
  if(s.rallyWon)return say('Νεολαία','Η πορεία τελείωσε ειρηνικά. Ο λάκκος είναι στη λίστα του δήμου, με ημερομηνία.');
  if(!s.bannerMade||item!=='banner'||!s.inventory.includes('banner'))return say('Νεολαία','Χωρίς πανό θα φωνάξουμε πάλι «ΑΛΛΑΓΗ!» και θα πάμε σπίτι μας. Ο λάκκος θα μείνει.');
  s.rallyWon=true;s.inventory=s.inventory.filter(x=>x!=='banner');return say('Παύλος','Πορεία! Το πανό με το ένα, καθαρό αίτημα έφτασε ως τον δήμαρχο και έγινε πράξη. Το νόημα: ένα συγκεκριμένο αίτημα ακούγεται πιο μακριά από δέκα συνθήματα.');
 case 'festival':if(s.festivalWon)return say('Παύλος',L[21]);if(!s.micFixed||!s.programmePosted||!s.suppliesDelivered)return say('Παύλος',L[19]);if(!s.roomWon)return say('Παύλος','Πριν το πανηγύρι, η κληρονομιά: χωρίς δωμάτιο η φωτογραφία του νησιού δεν έχει πού να κρεμαστεί.');if(!s.engWon)return say('Παύλος','Πριν το πανηγύρι, τα αγγλικά του Πρώην: χωρίς φράσεις το πανηγύρι θα έχει μόνο αμήχανο γέλιο.');if(!s.prankWon)return say('Παύλος','Πριν το πανηγύρι, η φάρσα: δεν γλεντάμε όσο ο φαρσέρ καλεί το καφενείο.');if(!s.parlWon)return say('Παύλος','Πριν το πανηγύρι, η Βουλή του χωριού: δύο βουλευτές που τσακώνονται δεν αφήνουν κανέναν να χορέψει.');if(!s.coachWon)return say('Παύλος','Πριν το πανηγύρι, ο προπονητής: χωρίς σχέδιο η ομάδα του χωριού θα χορέψει μόνο στην άμυνα.');if(!s.djWon)return say('Παύλος','Πριν το πανηγύρι, το ραδιόφωνο: χωρίς σήμα το πανηγύρι θα ακούγεται μόνο σε εμάς.');if(!s.vestWon)return say('Παύλος','Πριν το πανηγύρι, το γιλέκο: κανείς δεν χορεύει με θαύμα που δεν αντέχει μια σταγόνα.');if(!s.rallyWon)return say('Παύλος','Πριν το πανηγύρι, η συγκέντρωση: χωρίς αίτημα η πορεία θα καταλήξει μόνο σε φωνές.');if(!s.easterWon)return say('Παύλος','Πριν το πανηγύρι, το Πάσχα: χωρίς άδεια και μεγάφωνο η πομπή θα ακούγεται σαν φήμη.');if(!s.weddingWon)return say('Παύλος','Πριν το πανηγύρι, ο γάμος: το χωριό δεν γλεντάει δύο φορές με το ίδιο χρέος.');if(!s.photoWon)return say('Παύλος','Πριν το πανηγύρι, η φωτογραφία: χωρίς κάδρο το χωριό δεν θυμάται ποιος έφταιγε.');if(!s.certWon)return say('Παύλος','Πριν το πανηγύρι, το πιστοποιητικό: ο δήμος δεν γλεντάει με άνθρωπο που δεν αποδεικνύεται ότι υπάρχει.');if(!s.inspectorMet)return say('Παύλος','Πριν το πανηγύρι, ο επιθεωρητής στο λιμάνι: πανηγύρι χωρίς επιθεωρητή μετράει ως φασαρία, όχι ως ζωή.');s.festivalWon=true;return say('Παύλος',L[20]);

 case 'key':
  if(s.grinder||s.inventory.includes('key'))return say('Παύλος','Ένα κλειδί αρκεί. Δεν ανοίγουμε αλυσίδα καφενείων.');
  s.inventory.push('key');return say('Παύλος','Ένα ορειχάλκινο κλειδί στο λιμάνι. Μοιάζει με το κλειδί του μύλου του Μήτσου. Διεθνής εφοδιαστική!');
 case 'grinder':
  if(s.grinder)return say('Μπάρμπα Μήτσος','Ο καφές έγινε. Ο λογαριασμός μεγαλώνει από μόνος του.');
  if(item!=='key'||!s.inventory.includes('key'))return say('Μπάρμπα Μήτσος','Ο μύλος είναι κλειδωμένος. Το κλειδί το πήρε ο καπετάνιος στο λιμάνι. Τυπική διαχείριση εξοπλισμού.');
  s.grinder=true;s.inventory=s.inventory.filter(x=>x!=='key');s.inventory.push('coffee');return say('Παύλος','Καφές για τον υπάλληλο της πλατείας. Επιτέλους ένα καύσιμο που κινεί το δημόσιο.');
 case 'clerk':
  if(s.permit)return say('Υπάλληλος','Η άδεια εκδόθηκε. Μην τη διπλώσεις, θα χρειαστεί άδεια αναδίπλωσης.');
  if(item!=='coffee'||!s.inventory.includes('coffee'))return say('Υπάλληλος','Για την άδεια του πανηγυριού χρειάζομαι καφέ από του Μήτσου. Χωρίς καφέ η σφραγίδα κοιμάται.');
  s.permit=true;s.inventory=s.inventory.filter(x=>x!=='coffee');s.inventory.push('permit');return say('Υπάλληλος','Καφές παραλήφθηκε. Άδεια εκδόθηκε. Το κράτος λειτούργησε για δεκατρία δευτερόλεπτα!');
 case 'boat':
  if(s.journeyWon)return say('Καπετάνιος','Το δρομολόγιο εγκρίθηκε. Η θάλασσα δεν υπέγραψε ακόμα.');
  if(item!=='permit'||!s.inventory.includes('permit'))return say('Καπετάνιος','Το πλοίο πάει στο πανηγύρι μόλις φέρεις την άδεια από την πλατεία. Ο γλάρος δεν μετράει ως υπογραφή.');
  s.journeyWon=true;s.inventory=s.inventory.filter(x=>x!=='permit');return say('Καπετάνιος','Άδεια, καφές και κλειδί: ολόκληρη Οδύσσεια για ένα δρομολόγιο! Το πανηγύρι ξεκινά. Το χρέος σου στον Μήτσο παραμένει.');
 case 'gull':return say('Γλάρος','Κρα! Εγώ κλέβω πατάτες. Εσύ το λες επιχειρηματικότητα.');
 case 'fountain':return say('Παύλος','Έριξα ευχή για λεφτά. Το σιντριβάνι ζήτησε φορολογική ενημερότητα.');
 case 'spoon':
  if(s.fixed)return say('Παύλος','Το κουτάλι πήρε προαγωγή. Τώρα είναι εξάρτημα υψηλής γαστρονομίας.');
  if(s.inventory.includes('spoon'))return say('Παύλος','Ένα κουτάλι έχω. Μην το κάνουμε δημόσια υπηρεσία.');
  s.inventory.push('spoon');return say('Παύλος','Κουτάλι: πιάνει ζάχαρη, καφέ και δημόσια έργα. Το δανείζομαι.');
 case 'radio':
  if(s.fixed)return say('Μπάρμπα Μήτσος','Παίζει! Σαν μπουζούκι που του ήρθε ο λογαριασμός του ρεύματος.');
  if(item==='spoon'&&s.inventory.includes('spoon')){s.fixed=true;s.inventory=s.inventory.filter(x=>x!=='spoon');return say('Παύλος','Το σπασμένο κουμπί θέλει κουτάλι. Τεχνικός είμαι, όχι κανένας τυχαίος που χρωστάει.');}
  return say('Παύλος','Λείπει το κουμπί του κουρδίσματος. Θέλει κάτι στενό για μοχλό. Όχι άλλη επιτροπή.');
 case 'poster':s.poster=true;return say('Παύλος','«Πρόβες για το πανηγύρι: ομιλητές με δικά τους λόγια». Έχω πολλά. Όλα δανεικά.');
 case 'mitsos':
  if(s.distracted)return say('Μπάρμπα Μήτσος','Πώς έβαλες μπάσο σε ραδιόφωνο του ’55; Ακόμα το ερευνώ.');
  return say('Μπάρμπα Μήτσος','Δεκαοχτώ και πενήντα. Το βερεσέ δεν είναι πολιτιστική χορηγία, Παύλο.');
 case 'speech':
  if(!s.fixed)return say('Μπάρμπα Μήτσος','Χωρίς μουσική δεν έχει διάγγελμα. Φτιάξε πρώτα το ρημάδι το ραδιόφωνο.');
  if(!s.poster)return say('Παύλος','Έχω κοινό και μουσική, αλλά όχι θέμα. Κάπου εδώ θα υπάρχει μια αφίσα να αντιγράψω.');
  s.distracted=true;return say('Παύλος','Συμπολίτες! Το χρέος μου είναι άυλη πολιτιστική κληρονομιά! Μήτσο, πρόσεχε το σόλο, είναι εισαγόμενο από το μέλλον.');
 case 'ledger':
  if(!s.distracted)return say('Μπάρμπα Μήτσος','Κάτω τα χέρια από το τεφτέρι. Το μόνο που σβήνω δωρεάν είναι το φως.');
  s.won=true;return say('Μπάρμπα Μήτσος','18,50 παραμένουν. Αλλά με έκανες να γελάσω. Αύριο πλένεις ποτήρια. Πολιτισμός είναι να μην τα φορτώνεις στον άλλον.');
 default:return say('Παύλος','Αυτό δεν περιλαμβάνεται στη μελέτη σκοπιμότητας.');
 }
}
const hintRows=[["Find a small lever for the café radio.", "The spoon could fit the broken radio knob.", "Café: pick up Spoon, then use it on Radio."], ["Mitsos has useful equipment.", "Repairing his radio may earn you a favour.", "Café: choose Borrow tools after repairing Radio."], ["The hall microphone has no connection.", "Look backstage for a cable.", "Backstage: pick up Cable. Select Tool kit, then Repair microphone in the hall."], ["Something is hidden behind the backstage curtain.", "The captain has rope to unjam it.", "Harbour: pick up Rope. Backstage: use Rope on Open curtain."], ["The hall needs a schedule.", "Use the programme at the hall lectern.", "Select Festival programme, then Post programme in the hall."], ["The captain needs official permission.", "The clerk runs on coffee; the grinder needs the harbour key.", "Harbour key → café grinder → coffee to square clerk → permit to captain."], ["The equipment will not deliver itself.", "Return to the captain once the programme is posted.", "Harbour: choose Arrange supplies after ferry approval and posting the programme."], ["Everything is ready for an unlikely success.", "Return to the community hall.", "Community hall: choose Start festival."], ["Easter needs a loud voice.", "Mitsos keeps an old megaphone, but he lends it only after the radio is fixed.", "Café: choose Borrow megaphone."], ["The Easter permit needs a stamped form.", "The clerk has the form. The stamp is in a drawer in the community hall.", "Square: take the form. Hall: open the drawer, select Stamp, then use the form desk in the square."], ["The stamped form needs a signature.", "The mayor walks in the procession at the harbour.", "Harbour: select the stamped form, then talk to the mayor."], ["The signed form goes back to the clerk.", "Take it to the square.", "Square: select the signed form and choose Submit signed form."], ["Permit in hand, you only need the voice.", "Return to the community hall with the megaphone.", "Hall: select the megaphone and choose Sound the Easter megaphone."], ["A wedding needs guests.", "The invitations are in the community hall.", "Hall: choose Take invitations."], ["The invitations will not travel alone.", "The square office sends them.", "Square: select Invitations, then choose Post invitations."], ["The captain wants something sweet.", "Mitsos has a cake for weddings.", "Café: choose Ask for the cake."], ["The cake can become a ring.", "The captain deals in swaps.", "Harbour: select the cake, then choose Swap with the captain."], ["Invitations out, ring in hand.", "Return to the community hall.", "Hall: select the ring and choose Hold the wedding."],["The wedding is done; the village wants a souvenir.","The municipal clerk keeps a camera for such occasions.","Square: choose Borrow the camera."],["Three people must stand in one frame.","The clerk said tallest to shortest: the ship, the office, the table.","Harbour: Line up Captain, then Mayor. Café: Line up Mitsos."],["The line is ready. The hall has the light.","Take the photo in the community hall.","Community hall: choose Take the photo. If the order is wrong, start again."],["The village wants proof that Pavlos exists.","Ask at the municipal desk in the community hall.","Hall: choose Ask for the certificate."],["Two people must vouch for him.","One is in the café, one at the harbour.","Café: choose Ask Mitsos to testify. Harbour: choose Ask the captain to testify."],["You have both witnesses.","Return to the clerk in the hall.","Hall: choose Ask for the certificate again."],["The island needs to know why everyone is suddenly busy.","A letter from the Ministry waits in the café.","Café: choose Read the letter."],["The inspector has arrived on the ferry and waits for proof.","Go to the harbour once the certificate is in your pocket.","Harbour: choose Greet the inspector."],["The festival is over. The inspector must decide.","Go to the community hall.","Community hall: choose Ask for the verdict."], ["The inspector will not leave the ferry.", "The timetable says the ferry left yesterday, so he has not arrived yet.", "Harbour: choose Ask about the ferry after getting the certificate."], ["The captain wants a page from yesterday.", "The clerk keeps old calendar pages.", "Square: choose Ask for yesterday's page."], ["Yesterday's page needs a clock to match.", "Mitsos can set his clock back, and he writes the ticket.", "Café: select the calendar page, then choose Set the clock to yesterday."], ["The ticket is ready.", "Show it to the captain at the harbour.", "Harbour: select the ticket and choose Board the late ferry."],["The inspector wants to see a family inheritance.","The community hall reads out the will.","Hall: choose Read the will."],["Three relatives each hold a piece.","Cousin Lakis keeps the share in the square.","Square: choose Talk to cousin Lakis."],["Aunt Voula wants proof of a share.","Show her the deed from Lakis.","Harbour: select the deed and choose Ask aunt Voula for the key."],["Uncle Stathis opens the view only for the key.","He waits in the café.","Café: select the key and choose Ask uncle Stathis for the view."],["Key in hand, view open.","The room is in the community hall.","Hall: select the key and choose Open the room."],["A hall task is waiting after the inheritance.", "The Ex has been invited to speak English.", "Hall: choose Read the invitation."],["The square has a book of useful phrases.", "Some of them mean something else.", "Square: take the phrasebook."],["Someone in the café can translate.", "Select the phrasebook first.", "Café: select Phrasebook, then Ask Mitsos to translate."],["The cards are ready.", "Coach the Ex at the harbour.", "Harbour: select Cue cards, then Coach the Ex."],["Someone is calling the café at night.", "The hall has the story.", "Hall: choose Hear about the prank caller."],["You need to record the call.", "The captain keeps a tape recorder.", "Harbour: take the tape recorder."],["The café has the phone.", "Select the recorder.", "Café: select Tape recorder, then Tape the call."],["Play the tape where everyone can hear.", "The hall is the place.", "Hall: select Recording, then Play the tape."],["Two MPs are arguing in the hall.", "Listen to the argument.", "Hall: choose Hear the argument."],["You need to time them.", "Mitsos has an egg timer.", "Café: take the egg timer."],["The captain can cook with a timer.", "Select the timer.", "Harbour: select Egg timer, then Ask for lentil soup."],["A full bowl ends arguments.", "Serve it in the hall.", "Hall: select Lentil soup, then Serve the soup."],["Someone at the pitch is shouting.","The clerk in the square knows about the coach.","Square: read the coach's problem first."],["The coach needs something to write on.","The clerk keeps a clipboard.","Square: take the clipboard."],["A clipboard alone is not a plan.","Mitsos can turn it into a game plan.","Caf\u00e9: use the clipboard on the tactics board."],["You have a plan. Where is the game?","The harbour has the pitch.","Harbour: use the plan for the timeout."],["A radio host has nobody to hear him.","The clerk in the hall can explain.","Hall: read about the radio first."],["He needs something to catch the signal.","The captain has an antenna on the boat.","Harbour: take the boat antenna."],["An antenna alone is silent.","Mitsos knows how to tune it.","Caf\u00e9: use the antenna on the tuner."],["The signal is clear. Go on air.","The hall has the microphone.","Hall: use the signal to go on air."],["A salesman sells a miracle vest.","The clerk in the hall knows the pitch.","Hall: read about the vest first."],["You need the vest itself.","The square has it.","Square: take the nano-vest."],["Test the promise.","The harbour has plenty of water.","Harbour: use the vest in the sea spray."],["The vest failed. Ask for the money back.","The caf\u00e9 is where the salesman waits.","Caf\u00e9: use the soaked vest for the refund."],["The youth are loud but have no demand.","The clerk in the square can tell you more.","Square: read about the rally first."],["You need something to write with.","The caf\u00e9 has paint.","Caf\u00e9: take the red paint."],["Paint alone is not a message.","The square is where the banner is made.","Square: use the paint on the banner."],["The banner is ready. March!","The harbour is where the mayor waits.","Harbour: use the banner for the march."]];
function hint(s,level=0){if(s.verdictWon)return 'Story complete. The café ledger is still yours to settle.';const row=(!s.letterRead&&!s.fixed)?24:!s.fixed?0:!s.toolsLoaned?1:!s.micFixed?2:!s.curtainOpen?3:!s.programmePosted?4:!s.journeyWon?5:!s.suppliesDelivered?6:!s.easterWon?(!s.megaphoneTaken?8:!s.formStamped?9:!s.formSigned?10:!s.easterPermit?11:12):!s.weddingWon?(!s.invitesTaken?13:!s.invitesSent?14:!s.cakeTaken?15:!s.ringTaken?16:17):!s.photoWon?(!s.cameraTaken?18:s.lineup.length<3?19:20):!s.certWon?(!s.certAsked?21:(!s.witnessMitsos||!s.witnessCaptain)?22:23):!s.ferryWon?(!s.ferryAsked?27:!s.calendarTaken?28:!s.clockSet?29:30):!s.inspectorMet?25:(!s.roomWon&&!s.festivalWon)?(!s.roomAsked?31:!s.deedTaken?32:!s.keyTaken?33:!s.viewOpened?34:35):(!s.engWon&&!s.festivalWon)?(!s.engAsked?36:!s.phraseTaken?37:!s.cardsMade?38:39):(!s.prankWon&&!s.festivalWon)?(!s.prankAsked?40:!s.recorderTaken?41:!s.callTaped?42:43):(!s.parlWon&&!s.festivalWon)?(!s.parlAsked?44:!s.timerTaken?45:!s.lentilsTaken?46:47):(!s.coachWon&&!s.festivalWon)?(!s.coachAsked?48:!s.whistleTaken?49:!s.planMade?50:51):(!s.djWon&&!s.festivalWon)?(!s.djAsked?52:!s.antennaTaken?53:!s.signalMade?54:55):(!s.vestWon&&!s.festivalWon)?(!s.vestAsked?56:!s.vestTaken?57:!s.vestTested?58:59):(!s.rallyWon&&!s.festivalWon)?(!s.rallyAsked?60:!s.paintTaken?61:!s.bannerMade?62:63):!s.festivalWon?7:26;return hintRows[row][Math.max(0,Math.min(2,level))];}
const api={initial,act,hint};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PavlosPuzzle=api;
})(typeof globalThis!=='undefined'?globalThis:this);
