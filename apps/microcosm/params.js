/* Microcosm 0.3 - every number the simulation takes from the literature lives here, with its source.
   conf: "verified" = value read in the cited source while building 0.2; "textbook" = standard biology, source to attach;
         "estimate" = my own game-engineering value, NOT from a source (to be replaced when a source is found);
         "fitted"   = fitted by us so the game reproduces verified summary values (method in note). */
(function(root){'use strict';
const SOURCES={
 hill2011:{cat:'Sociology & anthropology',cite:'Hill K.R., Walker R.S., Bozicevic M., Eder J., Headland T., Hewlett B., Hurtado A.M., Marlowe F., Wiessner P., Wood B. (2011). Co-residence patterns in hunter-gatherer societies show unique human social structure. Science 331(6022):1286-1289.',doi:'10.1126/science.1199071',what:'32 present-day foraging societies, 5,067 people: mean experienced band size 28.2 adults; most band members are unrelated.'},
 boehm1999:{cat:'Sociology & anthropology',cite:'Boehm C. (1999). Hierarchy in the Forest: The Evolution of Egalitarian Behavior. Harvard University Press (rev. ed. 2001).',doi:'',what:'Foragers are egalitarian through a "reverse dominance hierarchy": the group uses public opinion, ridicule, disobedience and sanctions to keep would-be dominants in check.'},
 gurven2007:{cat:'Biology & demography',cite:'Gurven M., Kaplan H. (2007). Longevity among hunter-gatherers: a cross-cultural examination. Population and Development Review 33(2):321-365.',doi:'10.1111/j.1728-4457.2007.00171.x',what:'Survival to 15 averages 57% (0.45-0.66); life expectancy at birth 21-37 y; modal age of adult death 72 (68-78); total fertility 5.7 (below 4 to 8).'},
 hill2007:{cat:'Biology & demography',cite:'Hill K., Hurtado A.M., Walker R.S. (2007). High adult mortality among Hiwi hunter-gatherers: implications for human evolution. Journal of Human Evolution 52:443-454.',doi:'',what:'Mortality differs a lot between forager groups; conspecific violence and adult mortality may be higher than in the most-cited studies.'},
 howell1979:{cat:'Biology & demography',cite:'Howell N. (1979). Demography of the Dobe !Kung. Academic Press. (birth spacing of about 4 years as discussed by Blurton Jones and by Hawkes et al.)',doi:'',what:'!Kung women had roughly 4-year intervals between births and a total fertility of about 4.7.'},
 yetish2015:{cat:'Psychology & physiology',cite:'Yetish G., Kaplan H., Gurven M., Wood B., Pontzer H., Manger P.R., Wilson C., McGregor R., Siegel J.M. (2015). Natural sleep and its seasonal variations in three pre-industrial societies. Current Biology 25(21):2862-2868.',doi:'10.1016/j.cub.2015.09.046',what:'Sleep 5.7-7.1 h (mean 6.4 h), about 1 h longer in winter; sleep begins about 3.3 h after sunset and ends before sunrise.'},
 tallavaara2015:{cat:'Ecology & climate',cite:'Tallavaara M., Luoto M., Korhonen N., Jarvinen H., Seppa H. (2015). Human population dynamics in Europe over the Last Glacial Maximum. PNAS 112(27):8232-8237.',doi:'10.1073/pnas.1503784112',what:'Hunter-gatherer population density tracks climate; the mean temperature of the coldest month, which drives winter mortality, is a key predictor.'},
 vanandel2003:{cat:'History & archaeology',cite:'van Andel T.H., Davies W. (eds.) (2003). Neanderthals and modern humans in the European landscape during the last glaciation: archaeological results of the Stage 3 Project. McDonald Institute Monographs, Cambridge.',doi:'',what:'Climate, snow cover and wind-chill of Europe in Marine Isotope Stage 3 (about 60-27 thousand years ago) and what they meant for resources and survival.'}
};
const P={
 // --- population
 bandStart:{v:12,unit:'people',src:'hill2011',conf:'estimate',note:'Real bands average 28.2 adults (Hill 2011). We start with 12 because the owner chose a small band; it can grow by births.'},
 maxPop:{v:90,unit:'people',src:'',conf:'estimate',note:'Performance cap only.'},
 // --- life course
 siler:{v:[0.2714,0.79,0.01359,0.00003621,0.107],unit:'a1,b1,a2,a3,b3',src:'gurven2007',conf:'fitted',note:'Hazard per year = a1*exp(-b1*age)+a2+a3*exp(b3*age). Fitted to the verified summary values: survival to 15 = 57%, survival to 45 about 36%, life expectancy at birth about 31 y, modal adult death age 72. Test: tests/test-sim.js.'},
 survTo15:{v:0.57,unit:'fraction',src:'gurven2007',conf:'verified',note:'Range across groups 0.45 (Agta) to 0.66 (Ache).'},
 modalDeath:{v:72,unit:'years',src:'gurven2007',conf:'verified',note:'Range 68-78.'},
 tfr:{v:5.7,unit:'births/woman',src:'gurven2007',conf:'verified',note:'Range below 4 to 8. Used only as a check; the game gets births from the rules below, not from this number.'},
 gestation:{v:0.75,unit:'years',src:'',conf:'textbook',note:'Nine months.'},
 lactation:{v:3.0,unit:'years',src:'howell1979',conf:'estimate',note:'Age until infants depend on the mother for food. Birth spacing of about 4 y (Howell 1979) implies long nursing; the exact age is our estimate.'},
 postpartumInfecund:{v:2.2,unit:'years',src:'howell1979',conf:'estimate',note:'Time after a birth with almost no chance of conception. Chosen so the mean birth interval is about 3.7 years (gestation 0.75 + 2.2 + waiting about 0.75).'},
 conceptionPerYear:{v:1.3,unit:'per year',src:'howell1979',conf:'estimate',note:'Conception rate for a fertile woman with a partner once infecund time has passed (mean wait about 0.75 y).'},
 fertileFrom:{v:17,unit:'years',src:'',conf:'estimate',note:'First birth around 19 in many foragers, not verified here.'},
 fertileTo:{v:45,unit:'years',src:'',conf:'estimate',note:'Menopause is universal near half the maximum lifespan.'},
 adultAge:{v:15,unit:'years',src:'gurven2007',conf:'verified',note:'Survival is quoted to age 15.'},
 // --- time compression (game only)
 yearTicks:{v:3600,unit:'ticks/year',src:'',conf:'estimate',note:'Demography (aging, births, deaths) runs at real yearly scale.'},
 dayTicks:{v:300,unit:'ticks/day',src:'',conf:'estimate',note:'Day/night cycles are compressed 30x (12 days per game year) so behaviour can be watched. Daily needs run at this compressed scale.'},
 // --- sleep
 sleepHours:{v:6.4,unit:'h/day',src:'yetish2015',conf:'verified',note:'Range 5.7-7.1.'},
 sleepWinterExtra:{v:1.0,unit:'h',src:'yetish2015',conf:'verified',note:'About one hour more sleep in winter.'},
 // --- needs (compressed daily scale)
 hungerFullDays:{v:5,unit:'days to starving-hungry',src:'',conf:'estimate',note:'Game scale.'},
 thirstFullDays:{v:6,unit:'days',src:'',conf:'estimate',note:'Game scale.'},
 // --- climate (Late Pleistocene temperate Europe)
 tempSummer:{v:14,unit:'C',src:'vanandel2003',conf:'estimate',note:'Qualitative picture from the Stage 3 Project (cold, snowy, windy winters); the exact degrees are our estimate.'},
 tempWinter:{v:-8,unit:'C',src:'tallavaara2015',conf:'estimate',note:'Coldest-month temperature matters for winter mortality (Tallavaara 2015); the number is our estimate.'},
 // --- social
 dominanceMean:{v:0.22,unit:'0-1',src:'boehm1999',conf:'estimate',note:'Foragers level dominants (reverse dominance hierarchy). Mean dominance is kept low and high-dominance grabbing is punished by lower affinity.'},
 sharingMean:{v:0.6,unit:'0-1',src:'boehm1999',conf:'estimate',note:'Food sharing is the norm in foragers; the level is our estimate.'},
 kinExogamy:{v:1,unit:'rule',src:'hill2011',conf:'estimate',note:'Parents, children and siblings never mate (most band members are unrelated: Hill 2011).'},
 // --- learning
 learnEvery:{v:300,unit:'ticks',src:'',conf:'estimate',note:'Only used to log life quality for the chart.'},
 netShape:{v:[43,12,3],unit:'in,hidden,out',src:'',conf:'estimate',note:'43 senses (29 basic, 3 for the closest wild predator, 5 for the own developing character, 6 body senses: pain, nausea, fatigue, memory of water, pain seen in a neighbour), 12 hidden, 3 outputs (move x, move y, sleep). No survival knowledge is built in.'},
 predCount:{v:8,unit:'animals',src:'',conf:'estimate',note:'Wild predators (wolf-like) on the map. Game-engineering value, tuned in batch tests so a naive tribe lasts a few years.'},
 predSight:{v:260,unit:'px',src:'',conf:'estimate',note:'How far a predator notices a person (longer at night).'},
 predBite:{v:0.6,unit:'health',src:'',conf:'estimate',note:'Health lost per mauling. Two maulings within a couple of days are deadly.'},
 fishVal:{v:.1,unit:'hunger relief per fish',src:'',conf:'estimate',note:'How much hunger a caught fish removes. Berries give .2, roots .22, meat .4.'},
 fishChance:{v:.006,unit:'per tick at the water',src:'',conf:'estimate',note:'Chance that a hungry being drinking at a pond also catches a fish by hand (small food). No rule teaches this: it only happens if the being is at the water.'},
 hareCount:{v:14,unit:'animals',src:'',conf:'estimate',note:'Hares (small, shy, eaten by foxes). Scenery for now: people do not hunt them.'},
 foxCount:{v:3,unit:'animals',src:'',conf:'estimate',note:'Foxes hunt hares and avoid people.'},
 bisonHerd:{v:5,unit:'animals',src:'',conf:'estimate',note:'One herd of steppe bison. Scenery for now: they keep away from people.'},
 turnSmooth:{v:.08,unit:'0-1',src:'',conf:'estimate',note:'How fast a person changes velocity per tick. Lower = calmer, smoother turns.'},
 bearCount:{v:3,unit:'animals',src:'',conf:'estimate',note:'Brown bears living near lakes and rivers. They fish, and attack people who come close.'},
 bearBite:{v:.65,unit:'health',src:'',conf:'estimate',note:'Health lost per bear mauling.'},
 bearSight:{v:185,unit:'px',src:'',conf:'estimate',note:'How far a bear notices a person.'},
 lionCount:{v:1,unit:'animals',src:'',conf:'estimate',note:'Cave lion roaming far from the fire. Scenery for now: it avoids people (no attacks yet).'},
 wolfDeer:{v:1,unit:'0/1',src:'',conf:'estimate',note:'1 = wolves also hunt deer when no person is in sight. A wolf that made a kill rests about 6 days.'},
 infectChance:{v:.004,unit:'per bite of meat or fish',src:'',conf:'estimate',note:'Chance of an infection from raw meat or fish, lowered by the being\'s inherited resistance (resist trait).'},
 infectLoss:{v:.45,unit:'health',src:'',conf:'estimate',note:'Health lost over 3 days of infection for a being with no resistance; resistance reduces it.'},
 capYears:{v:25,unit:'years',src:'',conf:'estimate',note:'A simulation ends as a success after this many game years.'},
 rulesVersion:{v:8,unit:'civilization',src:'',conf:'estimate',note:'World-rules version. Changing map, predators, needs, reproduction or the brain shape starts a new civilization; graphics and menus never do.'},
 thirstDeathDays:{v:4,unit:'days',src:'',conf:'estimate',note:'Days from fully thirsty to death (game scale, compressed day).'},
 hungerDeathDays:{v:6,unit:'days',src:'',conf:'estimate',note:'Days from fully hungry to death (game scale).'},
 coldDeathDays:{v:4,unit:'days',src:'',conf:'estimate',note:'Days from fully cold to death (game scale).'},
 calmYears:{v:3,unit:'years',src:'',conf:'estimate',note:'Gentle start: hunger, thirst and cold grow gradually to full strength over this many game years, so minds with zero knowledge get a chance to learn (a learning curriculum). 0 = full hardship from day one.'},
 calmStart:{v:0.2,unit:'fraction',src:'',conf:'estimate',note:'Fraction of full hardship on day one.'},
 noisePersistence:{v:0.9,unit:'0-1',src:'',conf:'estimate',note:'Exploration is smooth, not jittery: a wandering being keeps going roughly the same way for a while.'},
 instinct:{v:0,unit:'0-1',src:'',conf:'estimate',note:'Advanced slider. Strength of a weak inborn pull toward whatever relieves the strongest need (like a newborn mammal rooting for milk). 0 = pure learning from zero knowledge: tested to end in extinction within weeks at current learning speed.'},
 scent:{v:0,unit:'x',src:'',conf:'estimate',note:'Pleasure of getting closer to what would relieve a felt need (like a scent growing stronger). 0 = none. It does not say which thing helps; the mind still has to learn which need goes with which place.'},
 learnRate:{v:0.01,unit:'step',src:'',conf:'estimate',note:'Reward-modulated policy gradient (REINFORCE with eligibility trace; Williams 1992). Tuned in tests.'},
 rewardGain:{v:6,unit:'x',src:'',conf:'estimate',note:'Scale of pleasure (a need got better) and pain (health got worse).'},
 traceDecay:{v:0.95,unit:'per decision',src:'',conf:'estimate',note:'How long a movement stays eligible for credit.'},
 exploreStart:{v:0.7,unit:'sd',src:'',conf:'estimate',note:'Random wandering of a newborn mind.'},
 exploreEnd:{v:0.25,unit:'sd',src:'',conf:'estimate',note:'Wandering left after many rewards.'},
 exploreDecayEvents:{v:80,unit:'rewards',src:'',conf:'estimate',note:'Number of rewards over which wandering shrinks.'},
 imitation:{v:0,unit:'0-2',src:'',conf:'estimate',note:'How strongly a being copies the movement of a nearby being that was just rewarded (observational learning).'},
 imitationRate:{v:0.004,unit:'step',src:'',conf:'estimate',note:'Size of one imitation nudge.'},
 inheritNet:{v:0,unit:'0-0.6',src:'',conf:'estimate',note:'Share of the mother brain a baby inherits. Default 0: babies are born knowing nothing.'}
};
const NOT_MODELLED=['Tool making (animals are caught by contact when tired or surrounded; no weapons)','Making fire (a hearth exists; fuel is not modelled)','Language (planned for 0.4) and deliberate teaching; only imitation exists','Violence and warfare between bands (Hill et al. 2007 suggest it can matter)','Specific diseases and injuries (one background hazard covers them)','Other bands'];
const out={SOURCES,P,NOT_MODELLED,v:function(k){return P[k].v}};
if(typeof module!=='undefined'&&module.exports)module.exports=out;else root.MicrocosmParams=out;
})(typeof self!=='undefined'?self:this);
