import { useState } from "react";

// ─── ERAS ─────────────────────────────────────────────────────────────────────
const ERAS = [
  { id:"early",   label:"Early Cold War",  years:"1947–1953", turns:[1,6],   color:"#d4a843", badge:"ERA I",   bgColor:"#2a2200" },
  { id:"hot",     label:"Hot Tensions",    years:"1953–1962", turns:[7,13],  color:"#e05c3a", badge:"ERA II",  bgColor:"#2a0e00" },
  { id:"detente", label:"Détente Era",     years:"1962–1975", turns:[14,20], color:"#5aaccc", badge:"ERA III", bgColor:"#00161f" },
];
const getEra = (turn) => turn<=6?ERAS[0]:turn<=13?ERAS[1]:ERAS[2];

const REGIONS_INIT = [
  { id:"europe",       name:"Europe",           flag:"🌍", influence:{USA:45,USSR:35} },
  { id:"korea",        name:"Korean Peninsula", flag:"🇰🇷", influence:{USA:35,USSR:30} },
  { id:"vietnam",      name:"Southeast Asia",   flag:"🌏", influence:{USA:30,USSR:25} },
  { id:"middleeast",   name:"Middle East",      flag:"🕌", influence:{USA:35,USSR:25} },
  { id:"cuba",         name:"Caribbean/Cuba",   flag:"🌴", influence:{USA:40,USSR:20} },
  { id:"africa",       name:"Africa",           flag:"🌍", influence:{USA:30,USSR:25} },
  { id:"latinamerica", name:"Latin America",    flag:"🌎", influence:{USA:40,USSR:20} },
];

const USA_PRESSURE = [
  {
    id:"marshall_plan", name:"Marshall Plan", icon:"💵", cooldown:3, era:"early",
    description:"Fund the economic recovery of war-torn Western Europe to prevent communist movements from gaining traction.",
    history:"Proposed by Secretary of State George Marshall in 1947, this $13 billion program rebuilt Western Europe's economies. The US understood that poverty and desperation were communism's greatest recruiters. By stabilizing democratic governments, America contained Soviet influence without firing a shot.",
    effect:"Significantly boosts US influence in Europe and Latin America.",
    narrative:"Western Europe stabilizes. Democracy takes root where desperation once reigned.",
    tensionDelta:0,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:Math.min(100,x.influence.USA+22),USSR:Math.max(0,x.influence.USSR-6)}}:x.id==="latinamerica"?{...x,influence:{USA:Math.min(100,x.influence.USA+12),USSR:x.influence.USSR}}:x),
    aiScore:(r)=>{const e=r.find(x=>x.id==="europe");return e?(e.influence.USSR-e.influence.USA)+8:5;},
  },
  {
    id:"nato", name:"Form NATO Alliance", icon:"🛡️", cooldown:4, era:"early",
    description:"Create a collective defense treaty: an attack on any NATO member is treated as an attack on all.",
    history:"Founded in 1949, NATO was a direct response to Soviet expansion in Eastern Europe. For the first time in peacetime, the US committed to defending European allies. The alliance fundamentally changed the balance of power — and still exists today as one of history's most enduring military alliances.",
    effect:"Strongly secures US influence in Europe. Raises tension as Moscow views this as encirclement.",
    narrative:"NATO is signed. 'An attack on one is an attack on all.' The Iron Curtain hardens on both sides.",
    tensionDelta:10,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:Math.min(100,x.influence.USA+26),USSR:Math.max(0,x.influence.USSR-14)}}:x),
    aiScore:(r)=>{const e=r.find(x=>x.id==="europe");return e&&e.influence.USSR>30?28:5;},
  },
  {
    id:"berlin_airlift", name:"Berlin Airlift", icon:"✈️", cooldown:4, era:"early",
    description:"Resupply blockaded West Berlin entirely by air — 24 hours a day, 7 days a week.",
    history:"When the Soviets blockaded West Berlin in 1948, the US and UK flew over 200,000 flights in 11 months, delivering food, coal, and supplies. This extraordinary logistical feat demonstrated Western resolve and ended with the Soviets lifting the blockade in 1949. It became a symbol of democratic determination.",
    effect:"Strongly boosts US standing in Europe and deals a major blow to Soviet prestige there.",
    narrative:"One plane lands every 90 seconds. West Berlin holds. The Soviet blockade collapses in humiliation.",
    tensionDelta:5,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:Math.min(100,x.influence.USA+20),USSR:Math.max(0,x.influence.USSR-22)}}:x),
    aiScore:(r)=>{const e=r.find(x=>x.id==="europe");return e&&e.influence.USSR>e.influence.USA?24:8;},
  },
  {
    id:"truman_doctrine", name:"Truman Doctrine", icon:"📜", cooldown:3, era:"early",
    description:"Declare that the US will support any free nation threatened by communist takeover or outside pressure.",
    history:"In 1947, President Truman asked Congress to aid Greece and Turkey against communist insurgencies. His speech transformed US foreign policy from isolationism to global engagement. The Truman Doctrine set the ideological foundation for containment — the strategy of limiting Soviet expansion wherever it appeared.",
    effect:"Moderately boosts US influence across all regions. Signals resolve globally.",
    narrative:"Truman addresses Congress: 'Free peoples who are resisting attempted subjugation... must be supported.'",
    tensionDelta:5,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.min(100,x.influence.USA+11),USSR:x.influence.USSR}})),
    aiScore:()=>20,
  },
  {
    id:"voice_of_america", name:"Voice of America", icon:"📻", cooldown:2, era:"early",
    description:"Broadcast US news, culture, and democratic ideals behind the Iron Curtain via radio.",
    history:"Founded in 1942, Voice of America became a key Cold War tool, broadcasting in over 40 languages to audiences living under authoritarian rule. Millions of people behind the Iron Curtain secretly tuned in for uncensored news. The Soviets jammed the signal — proving they feared its power.",
    effect:"Modestly boosts US influence in Europe, the Middle East, and Africa through soft power.",
    narrative:"Behind drawn curtains, families press their ears to radios crackling with banned truth from across the world.",
    tensionDelta:0,
    applyEffect:(r)=>r.map(x=>["europe","middleeast","africa"].includes(x.id)?{...x,influence:{USA:Math.min(100,x.influence.USA+9),USSR:x.influence.USSR}}:x),
    aiScore:()=>14,
  },
  {
    id:"korean_war", name:"Korean War Intervention", icon:"⚔️", cooldown:3, era:"hot",
    description:"Commit US and UN forces to repel the communist North Korean invasion of South Korea.",
    history:"When North Korea crossed the 38th parallel in June 1950, Truman committed US troops under UN command in the first major 'hot' conflict of the Cold War. The war ended in 1953 with an armistice — not a victory — restoring the pre-war border. It set the template for costly proxy wars to come.",
    effect:"Strongly boosts US influence on the Korean Peninsula. Significantly raises global tension.",
    narrative:"US troops land at Inchon. Containment stops being theory — it becomes blood and sacrifice.",
    tensionDelta:15,
    applyEffect:(r)=>r.map(x=>x.id==="korea"?{...x,influence:{USA:Math.min(100,x.influence.USA+26),USSR:Math.max(0,x.influence.USSR-16)}}:x),
    aiScore:(r)=>{const k=r.find(x=>x.id==="korea");return k&&k.influence.USSR>k.influence.USA?28:6;},
  },
  {
    id:"cia_ops", name:"CIA Covert Operations", icon:"🕵️", cooldown:2, era:"hot",
    description:"Fund anti-communist factions, orchestrate coups, and conduct espionage in contested nations.",
    history:"The CIA conducted covert operations across the globe during the Cold War — from the 1953 Iranian coup to Guatemala in 1954 to Congo in 1961. These operations toppled governments and installed US-friendly leaders, but often created long-term instability and fueled anti-American sentiment that still echoes today.",
    effect:"Moderately boosts US influence and weakens Soviet control in a contested region.",
    narrative:"CIA operatives move quietly. Governments change hands. The world never learns exactly how.",
    tensionDelta:5,
    applyEffect:(r)=>{const c=r.filter(x=>x.influence.USSR>x.influence.USA);if(!c.length)return r;const t=c[Math.floor(Math.random()*c.length)];return r.map(x=>x.id===t.id?{...x,influence:{USA:Math.min(100,x.influence.USA+16),USSR:Math.max(0,x.influence.USSR-16)}}:x);},
    aiScore:(r)=>r.filter(x=>x.influence.USSR>x.influence.USA).length*8,
  },
  {
    id:"arms_race", name:"Nuclear Buildup", icon:"☢️", cooldown:3, era:"hot",
    description:"Accelerate hydrogen bomb and ICBM development to maintain nuclear deterrence over the Soviets.",
    history:"After the USSR tested its first atomic bomb in 1949, both superpowers engaged in a terrifying arms race. The US developed the hydrogen bomb in 1952 — a thousand times more powerful than Hiroshima. By the late 1950s, both sides had enough weapons to destroy civilization many times over.",
    effect:"Slightly boosts US global influence. Significantly raises tension — the doomsday clock ticks forward.",
    narrative:"The test blast lights the Nevada sky. The Soviets match it within months. Humanity holds its breath.",
    tensionDelta:14,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.min(100,x.influence.USA+6),USSR:Math.max(0,x.influence.USSR-8)}})),
    aiScore:(_,__,t)=>t>60?-8:16,
  },
  {
    id:"nasa_program", name:"NASA Space Race", icon:"🚀", cooldown:3, era:"hot",
    description:"Fund NASA to beat the Soviets in space — from satellites to moon landings.",
    history:"After Sputnik shocked the world in 1957, the US poured resources into NASA. The space race became the ultimate Cold War theater — technological supremacy as national prestige. When Neil Armstrong walked on the moon in 1969, it was seen globally as a triumph of democracy over communism.",
    effect:"Moderately boosts US influence worldwide. Raises tension as competition intensifies.",
    narrative:"'We choose to go to the moon.' Not because it is easy, but because it matters who gets there first.",
    tensionDelta:5,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.min(100,x.influence.USA+9),USSR:x.influence.USSR}})),
    aiScore:()=>18,
  },
  {
    id:"eisenhower_doctrine", name:"Eisenhower Doctrine", icon:"🏛️", cooldown:3, era:"hot",
    description:"Pledge US military and economic support to any Middle Eastern nation threatened by communism.",
    history:"In 1957, Eisenhower asked Congress to authorize military intervention in the Middle East to counter Soviet influence after the Suez Crisis. The doctrine showed how the Cold War had expanded from Europe to every corner of the globe — and how the US saw all regional conflicts through the lens of superpower rivalry.",
    effect:"Meaningfully boosts US influence in the Middle East and Africa.",
    narrative:"The Middle East becomes a new battleground. Every coup, every pipeline, every election — a Cold War proxy fight.",
    tensionDelta:8,
    applyEffect:(r)=>r.map(x=>["middleeast","africa"].includes(x.id)?{...x,influence:{USA:Math.min(100,x.influence.USA+14),USSR:Math.max(0,x.influence.USSR-6)}}:x),
    aiScore:(r)=>{const m=r.find(x=>x.id==="middleeast");return m&&m.influence.USSR>m.influence.USA?22:12;},
  },
  {
    id:"vietnam_escalation", name:"Vietnam Troop Escalation", icon:"🪖", cooldown:3, era:"detente",
    description:"Commit hundreds of thousands of US ground troops to prevent South Vietnam from falling to communism.",
    history:"By 1968, over 500,000 US troops were in Vietnam — a commitment that grew gradually from advisors to full military engagement. The war divided America at home as fiercely as it did the battlefield. Despite massive military power, the US could not defeat a determined guerrilla insurgency, forcing withdrawal in 1973.",
    effect:"Strongly boosts US influence in Southeast Asia. Significantly raises tension and domestic unrest.",
    narrative:"Half a million troops. 58,000 names on a wall. Containment demands a price America will long debate.",
    tensionDelta:14,
    applyEffect:(r)=>r.map(x=>x.id==="vietnam"?{...x,influence:{USA:Math.min(100,x.influence.USA+22),USSR:Math.max(0,x.influence.USSR-8)}}:x),
    aiScore:(r)=>{const v=r.find(x=>x.id==="vietnam");return v&&v.influence.USSR>v.influence.USA?22:5;},
  },
  {
    id:"nixon_china", name:"Nixon Opens China", icon:"🐉", cooldown:5, era:"detente",
    description:"Exploit the Sino-Soviet split by opening diplomatic relations with communist China.",
    history:"Nixon's 1972 visit to China shocked the world — a staunch anti-communist shaking hands with Mao Zedong. By driving a wedge between China and the USSR, Nixon transformed the Cold War's geometry. Two communist giants, once allies, now eyed each other with as much suspicion as they did Washington.",
    effect:"Boosts US influence in Southeast Asia and Korea. Reduces tension by splitting the communist world.",
    narrative:"Nixon lands in Beijing. The world blinks. Geopolitics will never look the same again.",
    tensionDelta:-10,
    applyEffect:(r)=>r.map(x=>x.id==="vietnam"?{...x,influence:{USA:Math.min(100,x.influence.USA+16),USSR:Math.max(0,x.influence.USSR-14)}}:x.id==="korea"?{...x,influence:{USA:Math.min(100,x.influence.USA+12),USSR:Math.max(0,x.influence.USSR-10)}}:x),
    aiScore:()=>30,
  },
  {
    id:"proxy_support", name:"Support Anti-Soviet Proxies", icon:"🔐", cooldown:2, era:"detente",
    description:"Fund and arm resistance movements fighting Soviet-backed governments worldwide.",
    history:"The Carter Doctrine and later Reagan Doctrine formalized US support for anti-Soviet fighters worldwide — from Afghan mujahideen to Nicaraguan Contras. These proxy wars bled the Soviet military and economy. The Afghan operation alone cost the Soviets over $50 billion and demoralized an entire generation of soldiers.",
    effect:"Moderately boosts US influence and weakens Soviet control in up to two contested regions.",
    narrative:"Weapons arrive in crates marked 'agricultural equipment.' The empire fights shadows it can never quite catch.",
    tensionDelta:8,
    applyEffect:(r)=>{let c=0;return r.map(x=>{if(c<2&&x.influence.USSR>x.influence.USA){c++;return{...x,influence:{USA:Math.min(100,x.influence.USA+14),USSR:Math.max(0,x.influence.USSR-14)}};}return x;});},
    aiScore:(r)=>r.filter(x=>x.influence.USSR>x.influence.USA).length*9,
  },
  {
    id:"reagan_buildup", name:"Reagan Military Buildup", icon:"⚡", cooldown:3, era:"detente",
    description:"Massively increase defense spending to force the USSR into an arms race it cannot afford.",
    history:"Reagan's defense buildup — from $158B in 1981 to $304B in 1989 — was designed partly to bankrupt the Soviet economy. The Strategic Defense Initiative ('Star Wars') further alarmed Moscow. Many historians argue this economic pressure was a significant factor in the Soviet Union's eventual collapse in 1991.",
    effect:"Strongly boosts US global influence. Raises tension as the arms race accelerates again.",
    narrative:"The Pentagon budget doubles. Soviet planners run the numbers and find they simply cannot keep up.",
    tensionDelta:12,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.min(100,x.influence.USA+8),USSR:Math.max(0,x.influence.USSR-6)}})),
    aiScore:(_,__,t)=>t>65?-5:20,
  },
];

const USA_DIPLOMACY = [
  {
    id:"un_initiative", name:"UN Peace Initiative", icon:"🕊️", cooldown:2, era:"early",
    description:"Address the UN calling for disarmament talks and peaceful dispute resolution.",
    history:"The United Nations, founded in 1945, was meant to prevent another World War. The US championed it as a forum for diplomacy over conflict. Using the UN diplomatically allowed Washington to project moral leadership — particularly important to newly independent nations deciding which superpower to align with.",
    effect:"Moderately reduces tension. Boosts US influence with non-aligned nations in Africa and the Middle East.",
    narrative:"The US ambassador speaks. Non-aligned nations lean in. Washington looks like the reasonable party.",
    tensionDelta:-13,
    applyEffect:(r)=>r.map(x=>["africa","middleeast"].includes(x.id)?{...x,influence:{USA:Math.min(100,x.influence.USA+10),USSR:x.influence.USSR}}:x),
    aiScore:(_,__,t)=>t>40?20:10,
  },
  {
    id:"foreign_aid", name:"Aid to Non-Aligned Nations", icon:"🌾", cooldown:2, era:"early",
    description:"Offer development aid to Third World nations with no political strings attached.",
    history:"Point Four Program (1949) and later USAID provided billions in development assistance globally. The US hoped economic progress would make communist revolution less appealing. Aid programs built schools, hospitals, and infrastructure — but also created complex dependencies and, sometimes, resentment.",
    effect:"Slightly reduces tension. Boosts US influence across Africa, the Middle East, and Southeast Asia.",
    narrative:"American engineers arrive in villages that have never seen a hospital. Goodwill is harder to manufacture than weapons.",
    tensionDelta:-6,
    applyEffect:(r)=>r.map(x=>["africa","middleeast","vietnam"].includes(x.id)?{...x,influence:{USA:Math.min(100,x.influence.USA+11),USSR:x.influence.USSR}}:x),
    aiScore:()=>16,
  },
  {
    id:"fulbright_program", name:"Fulbright Scholarships", icon:"🎓", cooldown:2, era:"early",
    description:"Fund educational exchanges bringing foreign students and scholars to American universities.",
    history:"Senator Fulbright created his scholarship program in 1946, believing that international educational exchange was the best long-term investment in world peace. Over the decades, Fulbright scholars became leaders in government, academia, and culture worldwide — many carrying a nuanced, favorable view of American values.",
    effect:"Slightly reduces tension. Gradually builds US influence across Latin America, Europe, and Asia.",
    narrative:"A student from Cairo studies engineering in Ohio. A student from Seoul learns American democracy firsthand.",
    tensionDelta:-4,
    applyEffect:(r)=>r.map(x=>["latinamerica","europe","korea","vietnam"].includes(x.id)?{...x,influence:{USA:Math.min(100,x.influence.USA+8),USSR:x.influence.USSR}}:x),
    aiScore:()=>13,
  },
  {
    id:"cultural_diplomacy", name:"Cultural Diplomacy", icon:"🎨", cooldown:2, era:"hot",
    description:"Deploy jazz musicians, athletes, and artists as cultural ambassadors behind the Iron Curtain.",
    history:"The State Department sent Louis Armstrong, Dizzy Gillespie, and others on 'jazz ambassador' tours to Europe and Asia. American films, fashion, and music permeated Soviet bloc countries despite censorship. The appeal of blue jeans and rock-and-roll did more to undermine communist ideology than many military operations.",
    effect:"Slightly reduces tension. Boosts US soft power influence in Europe and Latin America.",
    narrative:"Louis Armstrong performs in Warsaw. The audience weeps. Ideology crumbles at the sound of a trumpet.",
    tensionDelta:-9,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:Math.min(100,x.influence.USA+11),USSR:x.influence.USSR}}:x.id==="latinamerica"?{...x,influence:{USA:Math.min(100,x.influence.USA+9),USSR:x.influence.USSR}}:x),
    aiScore:()=>14,
  },
  {
    id:"hotline", name:"Moscow–Washington Hotline", icon:"📞", cooldown:3, era:"hot",
    description:"Establish a direct telephone line between the White House and Kremlin to prevent accidental nuclear war.",
    history:"Established in 1963 after the Cuban Missile Crisis nearly caused nuclear war, the 'hotline' was a direct lesson learned from 13 days when the world nearly ended. It was used during the 1967 Arab-Israeli War, the 1971 India-Pakistan War, and other crises. A single phone line became a lifeline for humanity.",
    effect:"Significantly reduces tension. Slight boost to US global influence as allies trust American restraint.",
    narrative:"A red phone connects two world capitals. Neither side wants to use it — but the alternative is unthinkable.",
    tensionDelta:-22,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.min(100,x.influence.USA+4),USSR:x.influence.USSR}})),
    aiScore:(_,__,t)=>t>55?28:8,
  },
  {
    id:"peace_corps", name:"Peace Corps Expansion", icon:"🤝", cooldown:2, era:"hot",
    description:"Deploy thousands of American volunteers to developing nations for grassroots development work.",
    history:"Founded by Kennedy in 1961, the Peace Corps sent young Americans to live and work in communities across Africa, Asia, and Latin America. Unlike military or economic aid, Peace Corps volunteers lived alongside local people, building trust at the human level. Over 240,000 volunteers have served in 141 countries.",
    effect:"Slightly reduces tension. Builds steady US influence across Africa, Latin America, and Southeast Asia.",
    narrative:"A 22-year-old from Kansas teaches farming techniques in Mali. One person at a time, America gains a friend.",
    tensionDelta:-7,
    applyEffect:(r)=>r.map(x=>["africa","latinamerica","vietnam","middleeast"].includes(x.id)?{...x,influence:{USA:Math.min(100,x.influence.USA+9),USSR:x.influence.USSR}}:x),
    aiScore:()=>15,
  },
  {
    id:"salt_talks", name:"SALT Arms Limitation", icon:"📋", cooldown:4, era:"detente",
    description:"Negotiate treaties capping the nuclear arsenals of both superpowers.",
    history:"SALT I (1972) and SALT II (1979) were the first agreements to actually limit nuclear weapons. Nixon and Brezhnev recognized that unlimited arms racing was economically and strategically irrational. These treaties didn't end the arms race, but they established the principle that rivals could negotiate limits — a revolutionary idea.",
    effect:"Greatly reduces tension. Modest boost to US global influence through demonstrated statesmanship.",
    narrative:"Two leaders shake hands over numbers that could end civilization. It is not peace — but it is a beginning.",
    tensionDelta:-26,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.min(100,x.influence.USA+6),USSR:x.influence.USSR}})),
    aiScore:(_,__,t)=>t>60?35:5,
  },
  {
    id:"helsinki_accords", name:"Helsinki Accords", icon:"📰", cooldown:4, era:"detente",
    description:"Sign agreements embedding human rights protections into formal diplomatic treaties with the Soviet bloc.",
    history:"The 1975 Helsinki Accords were seen at the time as a Soviet victory — the West recognized Soviet domination of Eastern Europe. But the human rights clauses became a Trojan horse. Dissident groups across the Soviet bloc used Helsinki language to demand their rights, seeding movements that would eventually end communist rule.",
    effect:"Moderately reduces tension. Meaningfully boosts US influence in Europe — human rights become a weapon.",
    narrative:"On paper it looks like Soviet triumph. Within a decade, the human rights clauses will help topple empires.",
    tensionDelta:-16,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:Math.min(100,x.influence.USA+14),USSR:x.influence.USSR}}:{...x,influence:{USA:Math.min(100,x.influence.USA+4),USSR:x.influence.USSR}}),
    aiScore:(_,__,t)=>t>45?24:12,
  },
  {
    id:"apollo_soyuz", name:"Apollo-Soyuz Mission", icon:"🌌", cooldown:4, era:"detente",
    description:"Propose a joint US-Soviet space docking mission as a symbolic act of peaceful coexistence.",
    history:"In July 1975, American and Soviet spacecraft docked in orbit, and astronauts shook hands 140 miles above Earth. The image was broadcast worldwide. In the context of Mutual Assured Destruction and proxy wars, it showed that the two superpowers could cooperate — if they chose to.",
    effect:"Moderately reduces tension. Slight boost to US global influence by reframing space as shared achievement.",
    narrative:"Two capsules lock together in the void. Astronauts float through the hatch and shake hands for a watching world.",
    tensionDelta:-16,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.min(100,x.influence.USA+7),USSR:x.influence.USSR}})),
    aiScore:(_,__,t)=>t>50?22:10,
  },
  {
    id:"carter_human_rights", name:"Human Rights Campaign", icon:"✊", cooldown:3, era:"detente",
    description:"Make human rights a central pillar of US foreign policy, publicly criticizing Soviet abuses.",
    history:"President Carter elevated human rights to a foreign policy priority, criticizing Soviet treatment of dissidents and Jewish 'refuseniks.' While controversial — some allies resented the scrutiny — it gave the US moral authority and energized dissident movements behind the Iron Curtain who felt the world was watching.",
    effect:"Reduces tension slightly. Boosts US influence in Europe and Latin America through moral leadership.",
    narrative:"The world's most powerful nation says: how a government treats its people is the world's business.",
    tensionDelta:-10,
    applyEffect:(r)=>r.map(x=>["europe","latinamerica","africa"].includes(x.id)?{...x,influence:{USA:Math.min(100,x.influence.USA+10),USSR:x.influence.USSR}}:x),
    aiScore:()=>16,
  },
];

const USSR_PRESSURE = [
  {
    id:"warsaw_pact", name:"Form Warsaw Pact", icon:"⭐", cooldown:4, era:"early",
    description:"Bind Eastern European nations into a unified Soviet military alliance to counter NATO.",
    history:"Founded in 1955 as a direct response to West Germany joining NATO, the Warsaw Pact locked Eastern European nations into a Soviet-led military alliance. Member states had little choice — Hungary learned this in 1956 when Soviet tanks crushed their attempt to leave. The Pact was the military architecture of the Eastern Bloc.",
    effect:"Strongly boosts Soviet influence in Europe. Raises tension as NATO sees this as mirror escalation.",
    narrative:"The Pact is signed. Eastern Europe is bound — not with treaties alone, but with the memory of Soviet tanks.",
    tensionDelta:10,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:Math.max(0,x.influence.USA-16),USSR:Math.min(100,x.influence.USSR+26)}}:x),
    aiScore:(r)=>{const e=r.find(x=>x.id==="europe");return e&&e.influence.USA>=e.influence.USSR?32:14;},
  },
  {
    id:"blockade", name:"Berlin Blockade", icon:"🚧", cooldown:3, era:"early",
    description:"Cut off all Western land and rail access to West Berlin to force the West out of the city.",
    history:"In June 1948, Stalin ordered all road, rail, and canal routes to West Berlin cut off, attempting to force the Western powers to abandon the city. The Berlin Blockade was the first major international crisis of the Cold War. Its failure — the Berlin Airlift defeated it — was a major humiliation for Soviet power.",
    effect:"Boosts Soviet influence in Europe. Sharply raises tension — this is a direct confrontation.",
    narrative:"The roads are sealed. The rails go silent. The West must choose: surrender, or find another way.",
    tensionDelta:18,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:Math.max(0,x.influence.USA-14),USSR:Math.min(100,x.influence.USSR+16)}}:x),
    aiScore:(r,_,t)=>{const e=r.find(x=>x.id==="europe");return t>70?-12:e&&e.influence.USA>50?24:5;},
  },
  {
    id:"cominform", name:"Cominform Network", icon:"📢", cooldown:3, era:"early",
    description:"Coordinate communist parties worldwide through a centralized propaganda and intelligence network.",
    history:"The Communist Information Bureau (1947–1956) coordinated Soviet-aligned communist parties across Europe and beyond. It enforced ideological conformity, spread Soviet messaging, and organized labor and political movements. It was Stalin's tool to ensure that foreign communist parties served Soviet interests above their own nations'.",
    effect:"Boosts Soviet influence in Europe, Latin America, and Africa. Slightly raises tension.",
    narrative:"From Moscow, the signal goes out. In twenty countries, loyal hands begin to work.",
    tensionDelta:5,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:Math.max(0,x.influence.USA-7),USSR:Math.min(100,x.influence.USSR+11)}}:x.id==="latinamerica"?{...x,influence:{USA:Math.max(0,x.influence.USA-5),USSR:Math.min(100,x.influence.USSR+9)}}:x.id==="africa"?{...x,influence:{USA:Math.max(0,x.influence.USA-5),USSR:Math.min(100,x.influence.USSR+9)}}:{...x,influence:{USA:Math.max(0,x.influence.USA-3),USSR:x.influence.USSR}}),
    aiScore:()=>22,
  },
  {
    id:"atomic_bomb_test", name:"Soviet Atomic Bomb Test", icon:"💥", cooldown:4, era:"early",
    description:"Detonate the first Soviet atomic weapon, shattering America's nuclear monopoly.",
    history:"When the USSR tested 'Joe-1' in August 1949, it shocked the Western world — US intelligence had predicted the Soviets were years away. Soviet success was partly due to espionage (Julius Rosenberg, Klaus Fuchs) and partly to the brilliance of scientists like Andrei Sakharov. The nuclear age became truly bilateral.",
    effect:"Significantly boosts Soviet global influence. Raises tension as the nuclear balance shifts forever.",
    narrative:"The steppe flashes white. America's monopoly on Armageddon is over. The world changes at dawn.",
    tensionDelta:16,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.max(0,x.influence.USA-6),USSR:Math.min(100,x.influence.USSR+11)}})),
    aiScore:(_,__,t)=>t>65?-5:22,
  },
  {
    id:"h_bomb_test", name:"Test Hydrogen Bomb", icon:"💣", cooldown:4, era:"hot",
    description:"Detonate a thermonuclear weapon, demonstrating a bomb a thousand times more powerful than Hiroshima.",
    history:"The Soviet H-bomb test in 1953 — barely a year after the US — demonstrated extraordinary Soviet scientific capacity. The hydrogen bomb changed the calculus of deterrence: cities wouldn't just be destroyed, they'd be vaporized. This drove both sides toward 'Mutual Assured Destruction' — the doctrine that peace required the ability to end civilization.",
    effect:"Moderately boosts Soviet global influence and weakens US prestige. Significantly raises tension.",
    narrative:"The Siberian sky turns white. The yield is fifty times the Hiroshima bomb. Deterrence now means extinction.",
    tensionDelta:15,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.max(0,x.influence.USA-5),USSR:Math.min(100,x.influence.USSR+10)}})),
    aiScore:(_,__,t)=>t>65?-5:24,
  },
  {
    id:"sputnik", name:"Launch Sputnik", icon:"🛸", cooldown:5, era:"hot",
    description:"Launch the world's first artificial satellite, demonstrating Soviet technological leadership.",
    history:"On October 4, 1957, Sputnik began orbiting Earth, and its radio beeps could be heard by anyone with a shortwave radio. The shock in America was profound — if the Soviets could put a satellite in orbit, they could put a nuclear warhead anywhere on Earth. It directly triggered the creation of NASA and the space race.",
    effect:"Significantly boosts Soviet global influence while undermining US prestige. Slightly raises tension.",
    narrative:"*beep... beep... beep...* The whole world can hear it. The future just changed ownership.",
    tensionDelta:5,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.max(0,x.influence.USA-10),USSR:Math.min(100,x.influence.USSR+13)}})),
    aiScore:()=>26,
  },
  {
    id:"proxy_war", name:"Fund Communist Insurgency", icon:"🔫", cooldown:2, era:"hot",
    description:"Arm and train communist rebel forces in regions where US-backed governments are vulnerable.",
    history:"The Soviet Union funded insurgencies across the developing world — in Vietnam, Angola, Mozambique, Ethiopia, and elsewhere. These proxy conflicts allowed Moscow to expand Soviet influence without directly confronting the US military. The strategy imposed enormous costs on the West while keeping Soviet hands technically clean.",
    effect:"Strongly boosts Soviet influence and weakens US standing in a contested region.",
    narrative:"Soviet-made weapons arrive at midnight. A 'people's liberation army' announces itself at dawn.",
    tensionDelta:8,
    applyEffect:(r)=>{const ts=r.filter(x=>x.id!=="europe"&&x.influence.USA>x.influence.USSR);const pool=ts.length?ts:r.filter(x=>x.id!=="europe");const t=pool[Math.floor(Math.random()*pool.length)];return r.map(x=>x.id===t.id?{...x,influence:{USA:Math.max(0,x.influence.USA-12),USSR:Math.min(100,x.influence.USSR+22)}}:x);},
    aiScore:(r)=>r.filter(x=>x.id!=="europe"&&x.influence.USA>=x.influence.USSR).length*9+12,
  },
  {
    id:"khrushchev_ultimatum", name:"Berlin Ultimatum", icon:"⚡", cooldown:3, era:"hot",
    description:"Demand the Western powers withdraw from West Berlin within six months or face Soviet action.",
    history:"In 1958, Khrushchev demanded the Western powers recognize East Germany and withdraw from West Berlin. The 'ultimatum' (which he ultimately didn't enforce) destabilized European politics for years. It led directly to the Berlin Crisis of 1961 and the construction of the Berlin Wall — one of the Cold War's most iconic moments.",
    effect:"Boosts Soviet influence in Europe and Latin America. Significantly raises tension.",
    narrative:"'Six months,' Khrushchev says. 'Or we act.' The West scrambles. The clock starts ticking.",
    tensionDelta:16,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:Math.max(0,x.influence.USA-12),USSR:Math.min(100,x.influence.USSR+18)}}:x.id==="latinamerica"?{...x,influence:{USA:Math.max(0,x.influence.USA-5),USSR:Math.min(100,x.influence.USSR+8)}}:x),
    aiScore:(r)=>{const e=r.find(x=>x.id==="europe");return e&&e.influence.USA>e.influence.USSR?24:10;},
  },
  {
    id:"cuban_missiles", name:"Cuban Missile Deployment", icon:"🎯", cooldown:5, era:"detente",
    description:"Secretly deploy nuclear missiles to Cuba, 90 miles from the American mainland.",
    history:"The 1962 Cuban Missile Crisis brought the world closer to nuclear war than at any other moment. When US spy planes photographed Soviet missiles in Cuba, Kennedy blockaded the island. For 13 days, any miscalculation could have triggered nuclear war. Its resolution required both sides to back down quietly — a lesson in crisis management.",
    effect:"Strongly boosts Soviet influence in Cuba and Latin America. Significantly raises tension.",
    narrative:"Soviet missiles confirmed in Cuba. Washington goes to DEFCON 2. The world has 13 days to survive.",
    tensionDelta:18,
    applyEffect:(r)=>r.map(x=>x.id==="cuba"?{...x,influence:{USA:Math.max(0,x.influence.USA-22),USSR:Math.min(100,x.influence.USSR+26)}}:x.id==="latinamerica"?{...x,influence:{USA:Math.max(0,x.influence.USA-7),USSR:Math.min(100,x.influence.USSR+10)}}:x),
    aiScore:(r,_,t)=>{const cu=r.find(x=>x.id==="cuba");return t>75?-10:cu&&cu.influence.USA>cu.influence.USSR?28:8;},
  },
  {
    id:"kgb_ops", name:"KGB Global Espionage", icon:"🧥", cooldown:2, era:"detente",
    description:"Deploy KGB intelligence networks to steal Western secrets and subvert allied governments.",
    history:"At its peak, the KGB employed over 480,000 officers and had informants across the world. Soviet intelligence operations stole nuclear secrets, infiltrated Western governments, and ran disinformation campaigns. The Cambridge Five spy ring (including Kim Philby) passed British and American secrets to Moscow for decades.",
    effect:"Weakens US influence and boosts Soviet standing in up to two US-leading regions.",
    narrative:"The KGB's reach extends to every government, every boardroom, every secret. Moscow knows what Washington doesn't know it knows.",
    tensionDelta:5,
    applyEffect:(r)=>{let c=0;return r.map(x=>{if(c<2&&x.influence.USA>x.influence.USSR){c++;return{...x,influence:{USA:Math.max(0,x.influence.USA-14),USSR:Math.min(100,x.influence.USSR+10)}};}return x;});},
    aiScore:(r)=>r.filter(x=>x.influence.USA>x.influence.USSR).length*10+5,
  },
  {
    id:"afghan_invasion", name:"Invade Afghanistan", icon:"🏔️", cooldown:5, era:"detente",
    description:"Send Soviet troops to prop up the communist Afghan government against a US-backed insurgency.",
    history:"The 1979 Soviet invasion of Afghanistan was Moscow's Vietnam — a quagmire that lasted nine years, killed 15,000 Soviet soldiers, and cost billions. The US armed the mujahideen, turning Afghanistan into a Soviet bleeding wound. Many historians see it as a critical factor in the Soviet Union's eventual economic and political collapse.",
    effect:"Strongly boosts Soviet influence in the Middle East. Significantly raises tension.",
    narrative:"Soviet tanks roll into Kabul. The generals promise it will be over in months. They are wrong for nine years.",
    tensionDelta:20,
    applyEffect:(r)=>r.map(x=>x.id==="middleeast"?{...x,influence:{USA:Math.max(0,x.influence.USA-8),USSR:Math.min(100,x.influence.USSR+22)}}:x.id==="korea"?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+7)}}:x),
    aiScore:(r)=>{const m=r.find(x=>x.id==="middleeast");return m&&m.influence.USA>=m.influence.USSR?22:10;},
  },
];

const USSR_DIPLOMACY = [
  {
    id:"peaceful_coexistence", name:"Peaceful Coexistence", icon:"🤝", cooldown:3, era:"early",
    description:"Declare that capitalism and communism can coexist without inevitable war.",
    history:"Khrushchev's doctrine of 'peaceful coexistence,' articulated after Stalin's death, was a revolutionary shift in Soviet foreign policy. Rather than the Leninist assumption of inevitable war between capitalism and communism, Khrushchev argued that competition could be ideological and economic rather than military. Non-aligned nations found this message reassuring.",
    effect:"Significantly reduces tension. Boosts Soviet influence across non-aligned regions.",
    narrative:"After Stalin's death, a new voice from Moscow says: we do not need to destroy you to win. Non-aligned nations listen carefully.",
    tensionDelta:-20,
    applyEffect:(r)=>r.map(x=>["africa","middleeast","vietnam","latinamerica","korea"].includes(x.id)?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+11)}}:x),
    aiScore:(_,__,t)=>t>50?32:16,
  },
  {
    id:"soviet_aid", name:"Soviet Development Aid", icon:"🏗️", cooldown:2, era:"early",
    description:"Build dams, factories, and schools across the developing world to showcase socialist modernization.",
    history:"Soviet development aid built the Aswan Dam in Egypt, steel mills in India, and hospitals across Africa. The USSR presented itself as a fellow formerly-colonized nation helping others industrialize outside Western control. This 'Third World' solidarity was a powerful counter-narrative to American wealth and power.",
    effect:"Slightly reduces tension. Meaningfully boosts Soviet influence across Africa, Asia, and Latin America.",
    narrative:"Soviet engineers arrive with blueprints and no colonial history. For newly independent nations, that matters enormously.",
    tensionDelta:-5,
    applyEffect:(r)=>r.map(x=>["vietnam","africa","latinamerica","middleeast"].includes(x.id)?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+13)}}:x),
    aiScore:()=>20,
  },
  {
    id:"anti_colonial", name:"Anti-Colonial Solidarity", icon:"✊", cooldown:2, era:"early",
    description:"Champion independence movements and position the USSR as the natural ally of colonized peoples.",
    history:"As European empires collapsed after WWII, the Soviet Union loudly supported independence movements. Many newly independent African and Asian nations were suspicious of Western powers — their former colonizers — and found Soviet rhetoric of anti-imperialism appealing. The USSR's anti-colonial stance earned genuine goodwill across the developing world.",
    effect:"Moderately reduces tension. Boosts Soviet influence in Africa and the Middle East.",
    narrative:"'We too were once exploited,' Moscow says. 'We know what it means to fight for your freedom.' Many nations believe them.",
    tensionDelta:-8,
    applyEffect:(r)=>r.map(x=>["africa","middleeast"].includes(x.id)?{...x,influence:{USA:Math.max(0,x.influence.USA-5),USSR:Math.min(100,x.influence.USSR+12)}}:x),
    aiScore:()=>18,
  },
  {
    id:"un_diplomacy", name:"UN Diplomatic Offensive", icon:"🏛️", cooldown:2, era:"hot",
    description:"Rally newly independent nations at the UN with anti-imperialist messaging.",
    history:"As dozens of newly independent nations joined the UN in the late 1950s and 1960s, the Soviet Union cultivated them aggressively. The 'Non-Aligned Movement' often voted with the USSR on key UN resolutions. Soviet diplomats mastered the language of anti-imperialism, framing every conflict as colonialism vs. liberation.",
    effect:"Slightly reduces tension. Meaningfully boosts Soviet influence in Africa, the Middle East, and Latin America.",
    narrative:"The Soviet ambassador speaks of liberation. Forty newly-independent nations rise to applaud. Washington takes careful notes.",
    tensionDelta:-8,
    applyEffect:(r)=>r.map(x=>["africa","middleeast"].includes(x.id)?{...x,influence:{USA:Math.max(0,x.influence.USA-5),USSR:Math.min(100,x.influence.USSR+13)}}:x.id==="latinamerica"?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+7)}}:x),
    aiScore:()=>20,
  },
  {
    id:"cultural_ussr", name:"Soviet Cultural Exchange", icon:"🎭", cooldown:2, era:"hot",
    description:"Export Bolshoi Ballet, Soviet cinema, and literature as evidence of communist cultural achievement.",
    history:"Soviet cultural exports — the Bolshoi Ballet, chess grandmasters, Sputnik — were propaganda tools designed to prove that communism could produce beauty and brilliance, not just tanks and gulags. The Soviets sent artists on world tours, hosted international film festivals, and competed aggressively in the Olympic Games as a proxy Cold War battleground.",
    effect:"Slightly reduces tension. Boosts Soviet influence in Europe, the Middle East, and Latin America.",
    narrative:"The Bolshoi performs to standing ovations in Paris. Even ideological enemies acknowledge: this is extraordinary.",
    tensionDelta:-8,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+11)}}:x.id==="middleeast"?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+9)}}:x.id==="latinamerica"?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+7)}}:x),
    aiScore:()=>18,
  },
  {
    id:"space_prestige", name:"Soviet Space Achievements", icon:"🌙", cooldown:3, era:"hot",
    description:"Showcase space firsts — first satellite, first human in orbit — as proof of socialist superiority.",
    history:"Yuri Gagarin's 1961 flight made him an instant global hero. The Soviets accumulated an extraordinary list of space firsts: first satellite, first human in orbit, first spacewalk, first woman in space. These achievements were carefully choreographed propaganda victories, demonstrating that communist science could lead the world.",
    effect:"Moderately reduces tension. Significantly boosts Soviet global prestige.",
    narrative:"Gagarin orbits Earth and grins: 'I don't see any God up here.' Below, a billion people look up in wonder.",
    tensionDelta:-6,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:Math.max(0,x.influence.USA-6),USSR:Math.min(100,x.influence.USSR+11)}})),
    aiScore:()=>20,
  },
  {
    id:"arms_reduction", name:"Propose Arms Reduction", icon:"📋", cooldown:4, era:"detente",
    description:"Propose bilateral nuclear arms limits, signaling that the USSR seeks stability over endless escalation.",
    history:"Brezhnev pursued arms control negotiations as both genuine policy and strategic calculation. SALT I and II limited the nuclear arms race — but also froze Soviet advantages in certain categories. The Soviets saw arms control as legitimizing their superpower status while reducing the economic burden of the arms race.",
    effect:"Greatly reduces tension. Boosts Soviet global influence by projecting a desire for peace.",
    narrative:"Brezhnev offers to count missiles together. The world breathes. Even rivals can agree on not ending civilization.",
    tensionDelta:-26,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+8)}})),
    aiScore:(_,__,t)=>t>60?38:10,
  },
  {
    id:"summit_diplomacy", name:"Summit Diplomacy", icon:"✈️", cooldown:3, era:"detente",
    description:"Host direct summits with Western leaders to negotiate de-escalation and mutual recognition.",
    history:"The era of summitry — Nixon and Brezhnev's 1972 meetings, Carter and Brezhnev signing SALT II — represented a maturation of Cold War diplomacy. Both sides recognized that direct leader-to-leader contact reduced the risk of miscalculation. The summits produced real agreements, though trust remained fragile.",
    effect:"Significantly reduces tension. Boosts Soviet global influence through demonstrated statesmanship.",
    narrative:"Two men who could end civilization sit across a table and talk. For now, that is enough.",
    tensionDelta:-18,
    applyEffect:(r)=>r.map(x=>({...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+7)}})),
    aiScore:(_,__,t)=>t>45?28:12,
  },
  {
    id:"ostpolitik", name:"Ostpolitik Engagement", icon:"🕊️", cooldown:3, era:"detente",
    description:"Accept West Germany's diplomatic overtures and normalize relations across the Iron Curtain.",
    history:"West German Chancellor Willy Brandt's Ostpolitik ('Eastern Policy') normalized relations between West Germany and Eastern Bloc countries. Brandt visited Warsaw and famously knelt at the Warsaw Ghetto memorial. The policy accepted the post-WWII division of Europe in exchange for reduced tension — a pragmatic bargain.",
    effect:"Moderately reduces tension. Strongly boosts Soviet influence in Europe with a modest global effect.",
    narrative:"Brandt kneels in Warsaw. Both Germanys acknowledge what history made of them. The front line cools.",
    tensionDelta:-15,
    applyEffect:(r)=>r.map(x=>x.id==="europe"?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+13)}}:x.id==="middleeast"?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+6)}}:{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+4)}}),
    aiScore:(_,__,t)=>t>40?24:14,
  },
  {
    id:"socialist_solidarity", name:"Socialist Solidarity Fund", icon:"🌹", cooldown:2, era:"detente",
    description:"Provide economic aid and technical assistance to newly communist governments worldwide.",
    history:"As communist governments came to power in Cuba, Vietnam, Angola, Ethiopia, and Mozambique, the Soviet Union provided substantial economic and military support. This 'socialist solidarity' was expensive but extended Soviet influence globally. Cuba alone received billions in Soviet subsidies annually — a major economic commitment.",
    effect:"Reduces tension slightly. Boosts Soviet influence in Cuba, Latin America, and Africa.",
    narrative:"The new revolutionary government in Havana asks for help. Moscow says yes. Economics binds what ideology began.",
    tensionDelta:-7,
    applyEffect:(r)=>r.map(x=>["cuba","latinamerica","africa"].includes(x.id)?{...x,influence:{USA:x.influence.USA,USSR:Math.min(100,x.influence.USSR+12)}}:x),
    aiScore:()=>18,
  },
];

const WORLD_EVENTS = [
  { id:"korean_war_event", name:"Korean War Erupts", region:"korea", usaEffect:12, ussrEffect:10, tension:18,
    history:"When North Korean forces crossed the 38th parallel in June 1950, both superpowers were drawn into open conflict for the first time. The war ended in a stalemate in 1953, with the original border roughly restored — but 4 million people died. It established the pattern of costly proxy wars that would define the Cold War.",
    narrative:"North Korea crosses the 38th parallel. Both superpowers are suddenly, dangerously close." },
  { id:"cuban_crisis_event", name:"Cuban Missile Crisis", region:"cuba", usaEffect:-8, ussrEffect:8, tension:28,
    history:"For 13 days in October 1962, the world stood at the edge of nuclear war. Soviet missiles in Cuba faced a US naval blockade. Kennedy and Khrushchev communicated directly. The resolution — Soviets removed missiles, US pledged not to invade Cuba — was a lesson that both sides feared nuclear war enough to compromise.",
    narrative:"Soviet missiles confirmed in Cuba. For 13 days, humanity's fate rests on two men's judgment." },
  { id:"china_communist", name:"China Goes Communist", region:"vietnam", usaEffect:-14, ussrEffect:16, tension:14,
    history:"Mao Zedong's Communist Party defeated the US-backed Nationalists in 1949, winning the largest country on Earth for the communist bloc. 'Who lost China?' became a political weapon in America. The event supercharged fears of a 'domino effect' — that communism would spread across Asia if unchecked.",
    narrative:"The most populous nation on Earth falls to communism. Washington asks: how did we let this happen?" },
  { id:"non_aligned", name:"Non-Aligned Movement", region:"africa", usaEffect:-4, ussrEffect:-4, tension:-8,
    history:"In 1955, leaders from 29 newly independent nations met in Bandung, Indonesia, to chart a third path — neither American capitalism nor Soviet communism. The Non-Aligned Movement grew to over 100 nations. Both superpowers spent decades trying to woo these nations, whose independence made the Cold War more complex than a simple two-sided struggle.",
    narrative:"From Bandung to Belgrade, a new voice says: we will not choose your war. The Cold War's map just got complicated." },
  { id:"vietnam_war_event", name:"Vietnam War Escalates", region:"vietnam", usaEffect:-10, ussrEffect:14, tension:14,
    history:"As US involvement in Vietnam deepened through the 1960s, the war became a symbol of Cold War overreach. The Tet Offensive in 1968 shattered American confidence. The Vietnam War cost 58,000 American lives and divided American society more sharply than any event since the Civil War.",
    narrative:"The Tet Offensive shatters US confidence. The war in the living room is different from the war in briefings." },
  { id:"suez_crisis", name:"Suez Crisis", region:"middleeast", usaEffect:6, ussrEffect:10, tension:10,
    history:"When Egypt nationalized the Suez Canal in 1956, Britain and France secretly coordinated with Israel to invade. Eisenhower, furious at not being consulted, forced them to withdraw. The Soviet Union threatened nuclear retaliation if they didn't. The crisis ended British and French imperial power and opened the Middle East to Soviet-American competition.",
    narrative:"Britain and France invade Egypt. America forces them to withdraw. An empire ends. A new competition begins." },
  { id:"hungarian_uprising", name:"Hungarian Uprising", region:"europe", usaEffect:11, ussrEffect:-12, tension:12,
    history:"In October 1956, Hungarians rose against Soviet rule, and for a few days it seemed the revolution might succeed. But Soviet tanks crushed it brutally, killing thousands. The West watched helplessly — unwilling to risk nuclear war to help. It proved that the USSR would use force to hold its empire, and the West would not directly challenge it.",
    narrative:"Soviet tanks crush Budapest's revolution. The West watches and does nothing. The limits of containment are clear." },
  { id:"berlin_wall", name:"Berlin Wall Constructed", region:"europe", usaEffect:-6, ussrEffect:14, tension:16,
    history:"On August 13, 1961, East Germany began building a wall through Berlin overnight. Over 100 miles of concrete and wire sealed the border. The Wall became the Cold War's most powerful symbol — not of communist strength, but of a system that had to imprison its own people to survive. 136 people died trying to cross it.",
    narrative:"Overnight, families are separated by concrete. The Wall tells the world everything about who is free and who is not." },
  { id:"moon_landing", name:"Apollo 11 Moon Landing", region:"korea", usaEffect:16, ussrEffect:-10, tension:-5,
    history:"On July 20, 1969, Neil Armstrong became the first human to walk on the moon — watched live by 600 million people worldwide. It was the defining achievement of the space race and a massive propaganda victory for the US. The Soviets, who had their own secret lunar program, buried news of their failure and never officially conceded the race.",
    narrative:"'One small step.' 600 million people watch. The stars and stripes on the lunar surface speaks louder than any speech." },
];

function aiChooseAction(actions, cooldowns, regions, tension, turn) {
  const era = getEra(turn).id;
  const eraActions = actions.filter(a=>a.era===era||a.era==="all");
  const available = eraActions.filter(a=>!(cooldowns[a.id]>0));
  const pool = available.length>0?available:actions.filter(a=>!(cooldowns[a.id]>0));
  if(!pool.length) return actions[0];
  let best=pool[0], bestScore=-Infinity;
  pool.forEach(a=>{const s=a.aiScore(regions,cooldowns,tension);if(s>bestScore){bestScore=s;best=a;}});
  return best;
}

const tensionStatus = (t) => t>=80?{label:"CRITICAL ☢️",color:"#ff4444"}:t>=60?{label:"HIGH",color:"#ff7722"}:t>=40?{label:"ELEVATED",color:"#ffbb33"}:{label:"STABLE",color:"#44cc88"};

export default function App() {
  const [phase, setPhase]                   = useState("intro");
  const [playerSide, setPlayerSide]         = useState(null);
  const [turn, setTurn]                     = useState(1);
  const [playerTurn, setPlayerTurn]         = useState(true);
  const [aiThinking, setAiThinking]         = useState(false);
  const [regions, setRegions]               = useState(REGIONS_INIT);
  const [tension, setTension]               = useState(30);
  const [log, setLog]                       = useState([]);
  const [playerCooldowns, setPlayerCooldowns] = useState({});
  const [aiCooldowns, setAiCooldowns]       = useState({});
  const [selectedAction, setSelectedAction] = useState(null);
  const [activeTab, setActiveTab]           = useState("pressure");
  const [worldEvent, setWorldEvent]         = useState(null);
  const [showEvent, setShowEvent]           = useState(false);
  const [pendingAi, setPendingAi]           = useState(false);
  const [pendingRegs, setPendingRegs]       = useState(null);
  const [pendingTens, setPendingTens]       = useState(null);
  const [winner, setWinner]                 = useState(null);
  const [aiResponse, setAiResponse]         = useState(null);
  const [showHistoryPanel, setShowHistoryPanel] = useState(null);

  const maxTurns = 20;
  const era = getEra(turn);
  const playerPressure  = playerSide==="USA"?USA_PRESSURE.filter(a=>a.era===era.id):USSR_PRESSURE.filter(a=>a.era===era.id);
  const playerDiplomacy = playerSide==="USA"?USA_DIPLOMACY.filter(a=>a.era===era.id):USSR_DIPLOMACY.filter(a=>a.era===era.id);
  const aiAllActions    = playerSide==="USA"?[...USSR_PRESSURE,...USSR_DIPLOMACY]:[...USA_PRESSURE,...USA_DIPLOMACY];

  const pKey    = playerSide;
  const aKey    = playerSide==="USA"?"USSR":"USA";
  const pColor  = playerSide==="USA"?"#3a8fe8":"#e84040";
  const pAccent = playerSide==="USA"?"#7fc4ff":"#ffaaaa";
  const aColor  = playerSide==="USA"?"#e84040":"#3a8fe8";
  const aAccent = playerSide==="USA"?"#ffaaaa":"#7fc4ff";
  const pLabel  = playerSide==="USA"?"🇺🇸 United States":"☭ Soviet Union";
  const aLabel  = playerSide==="USA"?"☭ Soviet Union":"🇺🇸 United States";
  const dColor  = "#44bb88";
  const dAccent = "#88ffcc";

  const calcScores = (regs) => {
    let p=0,a=0;
    if(!regs||!pKey) return {p,a};
    regs.forEach(r=>{if(r.influence[pKey]>r.influence[aKey])p++;else if(r.influence[aKey]>r.influence[pKey])a++;});
    return {p,a};
  };
  const scores = calcScores(regions);
  const addLog = (msg,type,t) => setLog(prev=>[{msg,type,turn:t||turn},...prev.slice(0,29)]);

  const checkEnd = (tens,nextTurn,regs) => {
    if(tens>=100){setWinner("NUCLEAR");setPhase("gameover");return true;}
    if(nextTurn>maxTurns){const s=calcScores(regs);setWinner(s.p>s.a?"PLAYER":s.a>s.p?"AI":"TIE");setPhase("gameover");return true;}
    return false;
  };

  const runAiTurn = (regs,tens,currentTurn) => {
    setAiThinking(true);
    setTimeout(()=>{
      setAiCooldowns(prevCd=>{
        const pressureActions = playerSide==="USA"?USSR_PRESSURE:USA_PRESSURE;
        const diplomacyActions = playerSide==="USA"?USSR_DIPLOMACY:USA_DIPLOMACY;
        let usePool;
        if(tens>65&&Math.random()<0.45){
          usePool=diplomacyActions.filter(a=>a.era===getEra(currentTurn).id&&!(prevCd[a.id]>0));
          if(!usePool.length) usePool=aiAllActions.filter(a=>a.era===getEra(currentTurn).id&&!(prevCd[a.id]>0));
        } else {
          usePool=aiAllActions.filter(a=>a.era===getEra(currentTurn).id&&!(prevCd[a.id]>0));
        }
        if(!usePool.length) usePool=aiAllActions.filter(a=>!(prevCd[a.id]>0));
        if(!usePool.length) usePool=[aiAllActions[0]];
        let best=usePool[0],bestScore=-Infinity;
        usePool.forEach(a=>{const s=a.aiScore(regs,prevCd,tens);if(s>bestScore){bestScore=s;best=a;}});
        const action=best;
        const newRegs=action.applyEffect(regs);
        const rawTens=Math.min(100,Math.max(0,tens+(action.tensionDelta||0)));
        const newTens=Math.max(0,rawTens-2);
        const nextTurn=currentTurn+1;
        const isDiplo=action.tensionDelta<0;
        setPlayerCooldowns(prev=>{const n={};Object.keys(prev).forEach(k=>{if(prev[k]>0)n[k]=prev[k]-1;});return n;});
        const nextAiCd={};
        Object.keys(prevCd).forEach(k=>{if(prevCd[k]>0)nextAiCd[k]=prevCd[k]-1;});
        nextAiCd[action.id]=action.cooldown;
        setAiThinking(false);
        setAiResponse({action,newRegs,newTens,nextTurn,isDiplo,logTurn:currentTurn});
        return nextAiCd;
      });
    },1200+Math.random()*800);
  };

  const acknowledgeAiResponse = () => {
    if(!aiResponse) return;
    const {action,newRegs,newTens,nextTurn,isDiplo,logTurn}=aiResponse;
    const flag=playerSide==="USA"?"☭":"🇺🇸";
    setRegions(newRegs);setTension(newTens);setTurn(nextTurn);
    addLog(`${flag}${isDiplo?" 🕊️":""} ${aLabel.split(" ").slice(1).join(" ")}: ${action.name} — ${action.narrative}`,isDiplo?"ai-diplo":"ai",logTurn);
    setAiResponse(null);
    if(!checkEnd(newTens,nextTurn,newRegs)) setPlayerTurn(true);
  };

  const executePlayerAction = (action) => {
    if(playerCooldowns[action.id]>0||!playerTurn||aiThinking) return;
    const newRegs=action.applyEffect(regions);
    const newTens=Math.min(100,Math.max(0,tension+(action.tensionDelta||0)));
    setRegions(newRegs);setTension(newTens);
    setPlayerCooldowns(prev=>({...prev,[action.id]:action.cooldown}));
    const isDiplo=action.tensionDelta<0;
    const flag=playerSide==="USA"?"🇺🇸":"☭";
    addLog(`${flag}${isDiplo?" 🕊️":""} YOU: ${action.name} — ${action.narrative}`,isDiplo?"player-diplo":"player");
    setSelectedAction(null);setShowHistoryPanel(null);setPlayerTurn(false);
    if(checkEnd(newTens,turn,newRegs)) return;
    if(Math.random()<0.28){
      const ev=WORLD_EVENTS[Math.floor(Math.random()*WORLD_EVENTS.length)];
      setWorldEvent(ev);setPendingRegs(newRegs);setPendingTens(newTens);setPendingAi(true);setShowEvent(true);
    } else {runAiTurn(newRegs,newTens,turn);}
  };

  const continueAfterEvent = () => {
    if(!worldEvent) return;
    const base=pendingRegs||regions,baseTens=pendingTens!==null?pendingTens:tension;
    const newRegs=base.map(r=>r.id===worldEvent.region?{...r,influence:{USA:Math.min(100,Math.max(0,r.influence.USA+worldEvent.usaEffect)),USSR:Math.min(100,Math.max(0,r.influence.USSR+worldEvent.ussrEffect))}}:r);
    const newTens=Math.min(100,Math.max(0,baseTens+worldEvent.tension));
    addLog(`🌍 WORLD EVENT: ${worldEvent.name} — ${worldEvent.narrative}`,"event");
    setRegions(newRegs);setTension(newTens);setShowEvent(false);
    setWorldEvent(null);setPendingRegs(null);setPendingTens(null);
    if(checkEnd(newTens,turn,newRegs)) return;
    if(pendingAi){setPendingAi(false);runAiTurn(newRegs,newTens,turn);}
  };

  const getCtrlColor = (region) => {
    if(!pKey) return "#448866";
    const d=region.influence[pKey]-region.influence[aKey];
    return d>20?pColor:d<-20?aColor:"#448866";
  };
  const getCtrlLabel = (region) => {
    if(!pKey) return "Contested";
    const d=region.influence[pKey]-region.influence[aKey];
    if(d>30) return "Your Sphere";if(d>10) return "Leaning You";
    if(d<-30) return "Enemy Sphere";if(d<-10) return "Leaning Foe";
    return "Contested";
  };

  const startGame = (side) => {
    setPlayerSide(side);setPhase("playing");setTurn(1);setPlayerTurn(true);
    setRegions(REGIONS_INIT.map(r=>({...r,influence:{...r.influence}})));
    setTension(30);setLog([]);setPlayerCooldowns({});setAiCooldowns({});
    setWinner(null);setAiThinking(false);setSelectedAction(null);
    setActiveTab("pressure");setShowEvent(false);setWorldEvent(null);
    setPendingAi(false);setPendingRegs(null);setPendingTens(null);setAiResponse(null);
    setShowHistoryPanel(null);
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Oswald:wght@400;600;700&family=Source+Serif+4:ital,wght@0,300;0,400;1,300&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0d0f14; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: #0d0f14; }
    ::-webkit-scrollbar-thumb { background: #2a2e3a; border-radius: 2px; }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
    @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
    @keyframes slideIn { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:translateX(0)} }
    .action-card { transition: all 0.18s ease; }
    .action-card:hover { transform: translateY(-1px); }
    .region-bar { transition: width 0.7s ease; }
    .tab-btn:hover { opacity: 0.85; }
  `;

  const S = {
    root: { minHeight:"100vh", background:"#0d0f14", fontFamily:"'Share Tech Mono', monospace", color:"#d8dde8" },
    modal: { position:"fixed", inset:0, background:"rgba(0,0,0,0.92)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100, padding:"1rem" },
    card: (border="#2a2e3a",bg="rgba(16,18,24,0.98)") => ({ border:`1px solid ${border}`, background:bg, borderRadius:"2px" }),
    heading: (size="1rem",color="#e8ecf4",weight=700) => ({ fontFamily:"'Oswald', sans-serif", fontSize:size, color, fontWeight:weight, letterSpacing:"0.04em" }),
    label: (color="#666") => ({ fontFamily:"'Share Tech Mono',monospace", fontSize:"0.62rem", color, letterSpacing:"0.15em", textTransform:"uppercase" }),
    serif: (size="0.85rem",color="#b8c0cc") => ({ fontFamily:"'Source Serif 4', Georgia, serif", fontSize:size, color, lineHeight:1.75, fontStyle:"italic" }),
    btn: (bg,color="#fff",border="none") => ({ background:bg, border:border==="none"?`1px solid ${bg}`:border, color, padding:"0.5rem 1.25rem", cursor:"pointer", fontFamily:"'Oswald', sans-serif", fontWeight:600, fontSize:"0.82rem", letterSpacing:"0.1em", borderRadius:"2px", transition:"all 0.15s" }),
  };

  if(phase==="intro") return (
    <div style={{...S.root, display:"flex", alignItems:"center", justifyContent:"center", padding:"2rem", position:"relative", overflow:"hidden"}}>
      <style>{css}</style>
      <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 25% 50%, rgba(58,143,232,0.08) 0%, transparent 55%), radial-gradient(ellipse at 75% 50%, rgba(232,64,64,0.08) 0%, transparent 55%)",pointerEvents:"none"}}/>
      <div style={{maxWidth:"760px",width:"100%",animation:"fadeIn 0.6s ease"}}>
        <div style={{textAlign:"center",marginBottom:"2.5rem"}}>
          <div style={{...S.label("#555"), marginBottom:"0.75rem"}}>── CLASSIFIED: LEVEL ALPHA ──</div>
          <h1 style={{fontFamily:"'Oswald',sans-serif",fontSize:"clamp(2.4rem,7vw,4.2rem)",fontWeight:700,letterSpacing:"0.05em",lineHeight:1,background:"linear-gradient(135deg, #7fc4ff 0%, #ffffff 40%, #ffaaaa 100%)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",marginBottom:"0.5rem"}}>IRON CURTAIN</h1>
          <div style={{...S.label("#666"), fontSize:"0.72rem", letterSpacing:"0.22em"}}>A Cold War Containment Simulation · 1947–1975</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"0.75rem",marginBottom:"2rem"}}>
          {ERAS.map(e=>(
            <div key={e.id} style={{...S.card(`${e.color}44`,`${e.color}0a`),padding:"0.85rem"}}>
              <div style={{...S.label(e.color),marginBottom:"0.3rem"}}>{e.badge} · {e.years}</div>
              <div style={{...S.heading("0.95rem",e.color)}}>{e.label}</div>
              <div style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.72rem",color:"#889",marginTop:"0.35rem",lineHeight:1.5}}>Turns {e.turns[0]}–{e.turns[1]}</div>
            </div>
          ))}
        </div>
        <div style={{...S.card(),padding:"1.5rem",marginBottom:"2rem"}}>
          <p style={{...S.serif("0.92rem","#c0c8d8"),marginBottom:"1rem"}}>The year is 1947. Two superpowers emerge from the wreckage of World War II — ideologically opposed, nuclear-armed, and competing for the soul of the world. You will navigate three eras of Cold War history, making the actual decisions that defined an age.</p>
          <p style={{...S.serif("0.88rem","#8899aa")}}>Choose between <strong style={{color:"#e8ecf4",fontStyle:"normal"}}>Pressure</strong> to advance influence and <strong style={{color:dAccent,fontStyle:"normal"}}>Diplomacy</strong> to manage tension. Each action includes its real historical context. Read it — history is the game's best teacher.</p>
          <div style={{marginTop:"1rem",padding:"0.75rem",background:"rgba(232,64,64,0.08)",border:"1px solid rgba(232,64,64,0.3)",borderRadius:"2px"}}>
            <span style={{...S.label("#ff8888"),fontSize:"0.68rem"}}>⚠️ Warning — </span>
            <span style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.8rem",color:"#ffaaaa"}}>If global tension reaches 100, nuclear war ends the simulation with no winner. History shows this was always possible.</span>
          </div>
        </div>
        <div style={{marginBottom:"1.5rem"}}>
          <div style={{...S.label("#444"),marginBottom:"0.85rem",textAlign:"center"}}>── Choose Your Side ──</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
            {[
              {side:"USA",flag:"🇺🇸",name:"United States",color:"#3a8fe8",accent:"#7fc4ff",desc:"From Marshall Plan to SALT treaties — balance military power with moral leadership across three decades of containment strategy."},
              {side:"USSR",flag:"☭",name:"Soviet Union",color:"#e84040",accent:"#ffaaaa",desc:"From Warsaw Pact to détente — expand the socialist bloc through pressure and solidarity while managing the ever-present risk of overreach."},
            ].map(opt=>(
              <button key={opt.side} onClick={()=>startGame(opt.side)}
                style={{background:"transparent",border:`2px solid ${opt.color}44`,color:"#fff",padding:"1.5rem",cursor:"pointer",textAlign:"left",transition:"all 0.2s",fontFamily:"inherit",borderRadius:"2px",display:"block",width:"100%"}}
                onMouseEnter={e=>{e.currentTarget.style.background=`${opt.color}14`;e.currentTarget.style.borderColor=opt.color;}}
                onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.borderColor=`${opt.color}44`;}}>
                <div style={{fontSize:"2rem",marginBottom:"0.5rem"}}>{opt.flag}</div>
                <div style={{...S.heading("1.1rem",opt.accent),marginBottom:"0.5rem"}}>{opt.name}</div>
                <div style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.82rem",color:"#889",lineHeight:1.6}}>{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>
        <div style={{...S.card("#1a1e28","#111418"),padding:"1rem",fontSize:"0.76rem",color:"#555",lineHeight:1.7,fontFamily:"'Source Serif 4',serif"}}>
          <strong style={{color:"#778",fontFamily:"'Share Tech Mono',monospace",fontSize:"0.68rem"}}>HOW TO PLAY: </strong>
          Each turn select one action. Click any action to read its historical significance before deciding. Control 4 or more of 7 regions after 20 turns to win. Actions unlock and retire as history progresses through three eras.
        </div>
      </div>
    </div>
  );

  if(phase==="gameover"){
    const fs=calcScores(regions);
    return(
      <div style={{...S.root,display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem"}}>
        <style>{css}</style>
        <div style={{...S.card("#2a2e3a"),padding:"3rem",maxWidth:"620px",width:"100%",textAlign:"center",animation:"fadeIn 0.5s ease"}}>
          {winner==="NUCLEAR"&&<><div style={{fontSize:"4rem",marginBottom:"1rem"}}>☢️</div><div style={{...S.heading("2rem","#ff4444"),marginBottom:"1rem"}}>NUCLEAR WAR</div><p style={{...S.serif("0.95rem","#cc9999"),marginBottom:"0.75rem"}}>Global tension reached the breaking point. The missiles flew. There are no winners in nuclear war — only survivors, and not many of those.</p><p style={{...S.serif("0.82rem","#775555")}}>This outcome was always possible. It nearly happened in October 1962. The men who prevented it called it the most terrifying experience of their lives.</p></>}
          {winner==="TIE"&&<><div style={{fontSize:"4rem",marginBottom:"1rem"}}>🤝</div><div style={{...S.heading("2rem","#aab"),marginBottom:"1rem"}}>COLD STALEMATE</div><p style={{...S.serif("0.95rem","#9aa")}}>Neither side achieved dominance. The world remains divided — much as it did for four decades of actual Cold War history.</p></>}
          {winner==="PLAYER"&&<><div style={{fontSize:"4rem",marginBottom:"1rem"}}>{playerSide==="USA"?"🇺🇸":"☭"}</div><div style={{...S.heading("2rem",pAccent),marginBottom:"1rem"}}>{playerSide==="USA"?"CONTAINMENT SUCCESSFUL":"SOCIALIST VICTORY"}</div><p style={{...S.serif("0.95rem",pAccent+"aa")}}>You controlled {fs.p} of 7 regions — outmaneuvering your opponent through careful strategy.</p></>}
          {winner==="AI"&&<><div style={{fontSize:"4rem",marginBottom:"1rem"}}>{playerSide==="USA"?"☭":"🇺🇸"}</div><div style={{...S.heading("2rem",aAccent),marginBottom:"1rem"}}>{playerSide==="USA"?"CONTAINMENT FAILED":"US VICTORY"}</div><p style={{...S.serif("0.95rem",aAccent+"aa")}}>The opponent controlled {fs.a} of 7 regions. Study where you lost influence — each region has a historical lesson.</p></>}
          <div style={{display:"flex",justifyContent:"space-around",margin:"2rem 0",padding:"1.25rem",background:"#111418",borderRadius:"2px"}}>
            <div><div style={{...S.heading("2rem",pAccent)}}>{fs.p}</div><div style={{...S.label("#555"),marginTop:"0.25rem"}}>Your Regions</div></div>
            <div style={{color:"#2a2e3a",alignSelf:"center",fontSize:"1.5rem"}}>vs</div>
            <div><div style={{...S.heading("2rem",aAccent)}}>{fs.a}</div><div style={{...S.label("#555"),marginTop:"0.25rem"}}>AI Regions</div></div>
          </div>
          <div style={{textAlign:"left",marginBottom:"2rem",padding:"1.25rem",background:"#111418",borderRadius:"2px"}}>
            <div style={{...S.label("#445"),marginBottom:"0.75rem"}}>Discussion Questions</div>
            {["Why did both superpowers avoid direct military conflict despite enormous hostility?",
              "How did your available options change across the three eras — and why historically?",
              "When did you use diplomacy instead of pressure? Did reducing tension help your strategy?",
              "Was it possible to 'win' the Cold War without risking nuclear war? Did history bear this out?",
              "Which world events most surprised you? What do they reveal about Cold War dynamics?"
            ].map((q,i)=>(
              <div key={i} style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.82rem",color:"#778",padding:"0.45rem 0",borderBottom:"1px solid #1a1e28",lineHeight:1.6}}><span style={{color:"#445",marginRight:"0.5rem"}}>{i+1}.</span>{q}</div>
            ))}
          </div>
          <button onClick={()=>setPhase("intro")} style={{...S.btn("#1a1e28","#99aacc","1px solid #2a2e3a")}}>↩ PLAY AGAIN</button>
        </div>
      </div>
    );
  }

  const displayActions = activeTab==="pressure"?playerPressure:playerDiplomacy;
  const nextEra = ERAS.find(e=>e.turns[0]===turn+1);
  const ts = tensionStatus(tension);

  return(
    <div style={{...S.root,padding:"0.85rem"}}>
      <style>{css}</style>

      {aiResponse&&(
        <div style={S.modal}>
          <div style={{...S.card(`${aColor}66`,"#0f1218"),padding:"2rem",maxWidth:"540px",width:"100%",animation:"fadeIn 0.3s ease"}}>
            <div style={{...S.label(aColor),marginBottom:"0.75rem"}}>{playerSide==="USA"?"── Soviet Union Response ──":"── US Response ──"}</div>
            <div style={{display:"flex",alignItems:"center",gap:"0.85rem",marginBottom:"1.25rem"}}>
              <span style={{fontSize:"2.2rem"}}>{aiResponse.action.icon}</span>
              <div>
                <div style={{...S.heading("1.2rem","#e8ecf4")}}>{aiResponse.action.name}</div>
                {aiResponse.isDiplo&&<div style={{...S.label(dColor),fontSize:"0.62rem",marginTop:"0.2rem"}}>🕊️ Détente / Diplomacy</div>}
              </div>
            </div>
            <p style={{...S.serif("0.9rem","#c0c8d8"),marginBottom:"1.25rem"}}>{aiResponse.action.narrative}</p>
            <div style={{...S.card(`${aColor}33`,`${aColor}08`),padding:"1rem",marginBottom:"0.85rem"}}>
              <div style={{...S.label("#556"),marginBottom:"0.4rem"}}>Historical Context</div>
              <p style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.82rem",color:"#889",lineHeight:1.7}}>{aiResponse.action.history}</p>
            </div>
            <div style={{...S.card(`${aColor}22`,"transparent"),padding:"0.75rem",marginBottom:"1.25rem"}}>
              <div style={{...S.label("#556"),marginBottom:"0.35rem"}}>Strategic Impact</div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.8rem",color:aAccent,lineHeight:1.5}}>{aiResponse.action.effect}</div>
              {aiResponse.action.tensionDelta!==0&&<div style={{marginTop:"0.4rem",fontSize:"0.75rem",fontFamily:"'Share Tech Mono',monospace",color:aiResponse.action.tensionDelta>0?"#ff8888":dAccent}}>{aiResponse.action.tensionDelta>0?"⚠ Tension likely increases":"🕊️ Tension likely decreases"}</div>}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{...S.label("#445"),fontSize:"0.6rem"}}>Turn {turn} of {maxTurns} — your move next</div>
              <button onClick={acknowledgeAiResponse} style={{...S.btn(aColor)}}>ACKNOWLEDGED ▶</button>
            </div>
          </div>
        </div>
      )}

      {showEvent&&worldEvent&&(
        <div style={S.modal}>
          <div style={{...S.card("#cc8822","#100e06"),padding:"2rem",maxWidth:"520px",width:"100%",animation:"fadeIn 0.3s ease"}}>
            <div style={{...S.label("#cc8822"),marginBottom:"0.5rem"}}>── Breaking World Event ──</div>
            <div style={{...S.heading("1.35rem","#ffe8aa"),marginBottom:"0.75rem"}}>🌍 {worldEvent.name}</div>
            <p style={{...S.serif("0.9rem","#ccbb88"),marginBottom:"1.25rem"}}>{worldEvent.narrative}</p>
            <div style={{...S.card("#442200","#0e0900"),padding:"1rem",marginBottom:"1.25rem"}}>
              <div style={{...S.label("#887755"),marginBottom:"0.4rem"}}>Historical Significance</div>
              <p style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.82rem",color:"#aa9977",lineHeight:1.7}}>{worldEvent.history}</p>
            </div>
            <div style={{display:"flex",justifyContent:"center",gap:"3rem",marginBottom:"1.5rem"}}>
              {[{label:"US Influence",val:worldEvent.usaEffect,color:"#7fc4ff"},{label:"Tension",val:worldEvent.tension,color:worldEvent.tension>0?"#ff8888":dAccent},{label:"Soviet Influence",val:worldEvent.ussrEffect,color:"#ffaaaa"}].map(item=>(
                <div key={item.label} style={{textAlign:"center"}}>
                  <div style={{...S.heading("1rem",item.color)}}>{item.val>0?"↑ Rises":item.val<0?"↓ Falls":"─ Stable"}</div>
                  <div style={{...S.label("#665"),marginTop:"0.25rem",fontSize:"0.6rem"}}>{item.label}</div>
                </div>
              ))}
            </div>
            <div style={{textAlign:"center"}}>
              <button onClick={continueAfterEvent} style={{...S.btn("#cc8822")}}>ACKNOWLEDGE & CONTINUE</button>
            </div>
          </div>
        </div>
      )}

      {showHistoryPanel&&(()=>{
        const allActions=[...playerPressure,...playerDiplomacy];
        const act=allActions.find(a=>a.id===showHistoryPanel);
        if(!act) return null;
        return(
          <div style={S.modal} onClick={()=>setShowHistoryPanel(null)}>
            <div style={{...S.card("#3a8fe844","#0d1018"),padding:"2rem",maxWidth:"560px",width:"100%",animation:"fadeIn 0.25s ease"}} onClick={e=>e.stopPropagation()}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"1.25rem"}}>
                <div style={{display:"flex",gap:"0.85rem",alignItems:"center"}}>
                  <span style={{fontSize:"2rem"}}>{act.icon}</span>
                  <div>
                    <div style={{...S.heading("1.1rem","#e8ecf4")}}>{act.name}</div>
                    <div style={{...S.label("#667"),fontSize:"0.6rem",marginTop:"0.2rem"}}>Historical Context</div>
                  </div>
                </div>
                <button onClick={()=>setShowHistoryPanel(null)} style={{background:"none",border:"none",color:"#556",cursor:"pointer",fontSize:"1.2rem",padding:"0"}}>✕</button>
              </div>
              <div style={{...S.card("#1a2030","#0e1218"),padding:"1.1rem",marginBottom:"1.25rem"}}>
                <p style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.88rem",color:"#c0c8d8",lineHeight:1.8}}>{act.history}</p>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem",marginBottom:"1.25rem"}}>
                <div style={{...S.card("#1a2030"),padding:"0.75rem"}}>
                  <div style={{...S.label("#556"),marginBottom:"0.3rem"}}>Gameplay Effect</div>
                  <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.75rem",color:"#aabbcc",lineHeight:1.5}}>{act.effect}</div>
                </div>
                <div style={{...S.card(act.tensionDelta<0?dColor+"44":"#443322"),padding:"0.75rem"}}>
                  <div style={{...S.label("#556"),marginBottom:"0.3rem"}}>Tension Effect</div>
                  <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.75rem",color:act.tensionDelta<0?dAccent:act.tensionDelta>0?"#ff9988":"#778",lineHeight:1.5}}>{act.tensionDelta<0?"🕊️ Reduces tension":act.tensionDelta>0?`⚠ Raises tension (+${act.tensionDelta})`:"— Neutral"}</div>
                </div>
              </div>
              <button onClick={()=>{setShowHistoryPanel(null);setSelectedAction(act);}} style={{...S.btn(activeTab==="diplomacy"?dColor:pColor),width:"100%",padding:"0.65rem"}}>SELECT THIS ACTION</button>
            </div>
          </div>
        );
      })()}

      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #1a1e28",paddingBottom:"0.7rem",marginBottom:"0.6rem",flexWrap:"wrap",gap:"0.5rem"}}>
        <div>
          <div style={{...S.heading("1.15rem","#e8ecf4")}}>IRON CURTAIN</div>
          <div style={{...S.label("#444"),fontSize:"0.58rem"}}>Cold War Simulation</div>
        </div>
        <div style={{display:"flex",gap:"1.5rem",alignItems:"center",flexWrap:"wrap"}}>
          <div style={{textAlign:"center"}}><div style={{...S.label("#445")}}>Turn</div><div style={{...S.heading("1rem","#c8d0e0")}}>{turn}<span style={{color:"#334",fontSize:"0.7rem"}}>/{maxTurns}</span></div></div>
          <div style={{textAlign:"center"}}><div style={{...S.label("#445")}}>Tension</div><div style={{...S.heading("0.95rem",ts.color)}}>{ts.label}</div></div>
          <div style={{padding:"0.35rem 0.9rem",fontSize:"0.78rem",fontFamily:"'Oswald',sans-serif",fontWeight:600,letterSpacing:"0.08em",border:`1px solid ${aiResponse?aColor:aiThinking?aColor:playerTurn?pColor:"#222"}`,color:aiResponse?aAccent:aiThinking?aAccent:playerTurn?pAccent:"#445",background:aiResponse?`${aColor}18`:aiThinking?`${aColor}18`:playerTurn?`${pColor}14`:"transparent",transition:"all 0.4s"}}>
            {aiResponse?"📋 READ OPPONENT MOVE":aiThinking?"⚙ AI DELIBERATING...":playerTurn?"▶ YOUR MOVE":"PROCESSING..."}
          </div>
        </div>
      </div>

      <div style={{...S.card(`${era.color}44`,`${era.color}0c`),padding:"0.5rem 0.85rem",marginBottom:"0.6rem",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div style={{display:"flex",gap:"0.85rem",alignItems:"center"}}>
          <span style={{...S.label(era.color),fontSize:"0.65rem"}}>{era.badge}</span>
          <span style={{...S.heading("0.95rem","#e0e4ee")}}>{era.label}</span>
          <span style={{...S.label("#556"),fontSize:"0.62rem"}}>{era.years}</span>
        </div>
        {nextEra?<div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.65rem",color:"#445"}}>Next era in <strong style={{color:nextEra.color}}>{nextEra.turns[0]-turn} turn{nextEra.turns[0]-turn!==1?"s":""}</strong> → {nextEra.label}</div>:<div style={{...S.label("#334"),fontSize:"0.6rem"}}>Final era · Turns {era.turns[0]}–{era.turns[1]}</div>}
      </div>

      <div style={{marginBottom:"0.75rem"}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
          <span style={{...S.label("#445"),fontSize:"0.6rem"}}>Global Tension</span>
          <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.64rem",color:dColor}}>🕊️ Diplomacy actions reduce tension</span>
        </div>
        <div style={{height:"6px",background:"#141820",borderRadius:"3px",overflow:"hidden",border:"1px solid #1e2230"}}>
          <div className="region-bar" style={{height:"100%",width:`${tension}%`,background:`linear-gradient(90deg, #44cc88, ${ts.color})`,borderRadius:"3px"}}/>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 290px",gap:"0.85rem"}}>
        <div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.6rem",marginBottom:"0.7rem"}}>
            {[{key:"player",label:pLabel,score:scores.p,color:pColor,accent:pAccent,tag:"YOU",active:playerTurn},{key:"ai",label:aLabel,score:scores.a,color:aColor,accent:aAccent,tag:"AI",active:aiThinking}].map(s=>(
              <div key={s.key} style={{...S.card(`${s.color}44`,s.active?`${s.color}0e`:"#0f1218"),padding:"0.75rem",transition:"all 0.3s"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{...S.label(s.color),fontSize:"0.6rem",marginBottom:"0.2rem"}}>{s.label} · {s.tag}</div>
                    <div style={{...S.heading("1.6rem",s.accent)}}>{s.score} <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.72rem",color:"#445",fontWeight:400}}>regions</span></div>
                  </div>
                  <div style={{...S.label(s.score>=4?"#44cc88":"#334"),fontSize:"0.75rem",marginTop:"0.2rem"}}>{s.score>=4?"WINNING":"TRAILING"}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{marginBottom:"0.75rem"}}>
            <div style={{...S.label("#445"),marginBottom:"0.45rem"}}>── Geopolitical Map ──</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))",gap:"0.45rem"}}>
              {regions.map(region=>{
                const total=region.influence[pKey]+region.influence[aKey];
                const pPct=total>0?(region.influence[pKey]/total)*100:50;
                const ctrl=getCtrlColor(region);
                return(
                  <div key={region.id} style={{...S.card(`${ctrl}44`,`${ctrl}07`),padding:"0.6rem",transition:"all 0.4s"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"0.35rem"}}>
                      <div style={{...S.heading("0.82rem","#d0d8e8")}}>{region.flag} {region.name}</div>
                      <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.6rem",color:ctrl}}>{getCtrlLabel(region)}</div>
                    </div>
                    <div style={{height:"5px",background:`${aColor}55`,borderRadius:"2px",overflow:"hidden",marginBottom:"0.3rem",border:"1px solid #1a1e28"}}>
                      <div className="region-bar" style={{height:"100%",width:`${pPct}%`,background:`linear-gradient(90deg,${pColor}cc,${pColor})`,borderRadius:"2px"}}/>
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",fontFamily:"'Share Tech Mono',monospace",fontSize:"0.65rem"}}>
                      <span style={{color:pAccent}}>YOU {region.influence[pKey]}</span>
                      <span style={{color:aAccent}}>{region.influence[aKey]} AI</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{display:"flex",gap:"0.45rem",marginBottom:"0.55rem",alignItems:"center",flexWrap:"wrap"}}>
              {[{id:"pressure",label:`⚔ PRESSURE (${playerPressure.length})`,color:pColor},{id:"diplomacy",label:`🕊️ DIPLOMACY (${playerDiplomacy.length})`,color:dColor}].map(tab=>(
                <button key={tab.id} className="tab-btn" onClick={()=>{setActiveTab(tab.id);setSelectedAction(null);setShowHistoryPanel(null);}}
                  style={{padding:"0.4rem 1rem",fontFamily:"'Oswald',sans-serif",fontWeight:600,fontSize:"0.75rem",letterSpacing:"0.08em",cursor:"pointer",border:`1px solid ${activeTab===tab.id?tab.color:"#2a2e3a"}`,background:activeTab===tab.id?`${tab.color}22`:"transparent",color:activeTab===tab.id?tab.color:"#556",borderRadius:"2px",transition:"all 0.18s"}}>
                  {tab.label}
                </button>
              ))}
              <div style={{marginLeft:"auto",fontFamily:"'Share Tech Mono',monospace",fontSize:"0.62rem",color:"#445"}}>
                {activeTab==="diplomacy"?<span style={{color:dColor}}>Reduces tension · Builds influence</span>:<span>Stronger gains · Raises tension</span>}
              </div>
            </div>

            {activeTab==="diplomacy"&&<div style={{...S.card(`${dColor}33`,`${dColor}08`),padding:"0.55rem 0.85rem",marginBottom:"0.55rem",fontFamily:"'Source Serif 4',serif",fontSize:"0.78rem",color:dAccent}}>🕊️ <strong>Diplomacy actions</strong> reduce global tension while still building influence — essential when tension is high.</div>}
            {displayActions.length===0&&<div style={{...S.card(),padding:"1.5rem",textAlign:"center",color:"#445",fontFamily:"'Source Serif 4',serif",fontSize:"0.85rem"}}>No {activeTab} actions available this era.</div>}

            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:"0.5rem"}}>
              {displayActions.map(action=>{
                const cd=playerCooldowns[action.id]||0;
                const locked=cd>0||!playerTurn||aiThinking||!!aiResponse;
                const isSel=selectedAction?.id===action.id;
                const isDiplo=activeTab==="diplomacy";
                const acColor=isDiplo?dColor:pColor;
                const acAccent=isDiplo?dAccent:pAccent;
                return(
                  <div key={action.id} className="action-card"
                    style={{...S.card(isSel?acColor:locked?"#161a22":"#1e2230",isSel?`${acColor}14`:"#0f1218"),padding:"0.8rem",cursor:locked?"not-allowed":"pointer",opacity:locked?0.32:1,outline:isSel?`1px solid ${acColor}`:"none"}}
                    onClick={()=>!locked&&setSelectedAction(isSel?null:action)}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"0.3rem"}}>
                      <span style={{fontSize:"1.2rem"}}>{action.icon}</span>
                      <div style={{display:"flex",gap:"0.3rem",alignItems:"center"}}>
                        {isDiplo&&<span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.58rem",color:dColor,background:`${dColor}18`,padding:"2px 5px",borderRadius:"2px"}}>DÉTENTE</span>}
                        {cd>0&&<span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.6rem",color:"#445",background:"#141820",padding:"2px 5px",borderRadius:"2px"}}>CD {cd}</span>}
                      </div>
                    </div>
                    <div style={{...S.heading("0.85rem",isSel?acAccent:"#c8d0e0"),marginBottom:"0.25rem"}}>{action.name}</div>
                    <div style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.75rem",color:"#778",lineHeight:1.55,marginBottom:isSel?"0.65rem":"0"}}>{action.description}</div>
                    {isSel&&(
                      <div style={{animation:"fadeIn 0.2s ease"}}>
                        <div style={{...S.card("#1a2030","#0e1218"),padding:"0.6rem",marginBottom:"0.5rem"}}>
                          <div style={{...S.label("#445"),marginBottom:"0.25rem",fontSize:"0.58rem"}}>Effect</div>
                          <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.73rem",color:acAccent,lineHeight:1.5}}>{action.effect}</div>
                          <div style={{marginTop:"0.3rem",fontFamily:"'Share Tech Mono',monospace",fontSize:"0.68rem",color:action.tensionDelta<0?dAccent:action.tensionDelta>0?"#ff9977":"#556"}}>{action.tensionDelta<0?"🕊️ Reduces tension":action.tensionDelta>0?"⚠ Raises tension":"— No tension change"}</div>
                        </div>
                        <div style={{display:"flex",gap:"0.4rem"}}>
                          <button onClick={e=>{e.stopPropagation();setShowHistoryPanel(action.id);}}
                            style={{...S.btn("transparent",acAccent,`1px solid ${acColor}55`),flex:1,padding:"0.42rem",fontSize:"0.7rem",fontFamily:"'Share Tech Mono',monospace"}}>📖 History</button>
                          <button onClick={e=>{e.stopPropagation();executePlayerAction(action);}}
                            style={{...S.btn(acColor),flex:2,padding:"0.42rem",fontSize:"0.75rem"}}>▶ EXECUTE</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:"0.6rem"}}>
          <div>
            <div style={{...S.label("#445"),marginBottom:"0.4rem"}}>── Intelligence Briefing ──</div>
            <div style={{...S.card(),padding:"0.65rem",height:"280px",overflowY:"auto"}}>
              {log.length===0?<div style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.78rem",color:"#1e2230",fontStyle:"italic"}}>Awaiting first move...</div>
                :log.map((entry,i)=>(
                  <div key={i} style={{padding:"0.4rem 0",borderBottom:"1px solid #111620",fontSize:"0.72rem",lineHeight:1.55,color:entry.type==="player"?pAccent:entry.type==="player-diplo"?`${dColor}ee`:entry.type==="ai"?aAccent:entry.type==="ai-diplo"?`${dColor}88`:entry.type==="event"?"#ffbb44":"#667",animation:"slideIn 0.3s ease"}}>
                    <div style={{...S.label("#334"),fontSize:"0.56rem",marginBottom:"1px"}}>Turn {entry.turn}</div>
                    <span style={{fontFamily:"'Share Tech Mono',monospace"}}>{entry.msg}</span>
                  </div>
                ))}
            </div>
          </div>

          {aiThinking&&<div style={{...S.card(`${aColor}44`,`${aColor}0a`),padding:"0.6rem",textAlign:"center"}}><div style={{fontFamily:"'Oswald',sans-serif",color:aAccent,fontSize:"0.8rem",animation:"pulse 1s infinite"}}>⚙ OPPONENT DELIBERATING...</div></div>}

          <div style={{...S.card(),padding:"0.75rem"}}>
            <div style={{...S.label("#445"),marginBottom:"0.5rem"}}>── Era Roadmap ──</div>
            {ERAS.map(e=>{
              const isActive=e.id===era.id;
              const isPast=e.turns[1]<turn;
              return(
                <div key={e.id} style={{display:"flex",gap:"0.6rem",padding:"0.35rem 0",borderBottom:"1px solid #111620",alignItems:"center",opacity:isPast?0.35:1}}>
                  <div style={{width:"3px",minHeight:"32px",background:isActive?e.color:"#1e2230",borderRadius:"2px",flexShrink:0,transition:"background 0.3s"}}/>
                  <div>
                    <div style={{...S.heading("0.72rem",isActive?e.color:"#445"),fontWeight:isActive?600:400}}>{e.badge}: {e.label}</div>
                    <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.6rem",color:"#2a2e3a",marginTop:"1px"}}>{e.years} · Turns {e.turns[0]}–{e.turns[1]} {isPast?"· COMPLETE":isActive?"· ACTIVE":""}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{...S.card(`${dColor}33`,`${dColor}06`),padding:"0.75rem"}}>
            <div style={{...S.label(dColor),marginBottom:"0.5rem"}}>── Tension Guide ──</div>
            {[{label:"Stable",desc:"Use pressure freely",color:"#44cc88"},{label:"Elevated",desc:"Mix in diplomacy",color:"#ffbb33"},{label:"High",desc:"Prioritize détente",color:"#ff7733"},{label:"Critical ☢️",desc:"Diplomacy only!",color:"#ff4444"}].map(t=>(
              <div key={t.label} style={{display:"flex",gap:"0.6rem",padding:"0.28rem 0",borderBottom:"1px solid #111620",alignItems:"center"}}>
                <div style={{fontFamily:"'Oswald',sans-serif",fontSize:"0.7rem",color:t.color,minWidth:"52px",fontWeight:600}}>{t.label}</div>
                <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.62rem",color:"#445"}}>{t.desc}</div>
              </div>
            ))}
          </div>

          <div style={{...S.card(),padding:"0.75rem"}}>
            <div style={{...S.label("#445"),marginBottom:"0.5rem"}}>── Key Actors ──</div>
            {[{name:"NATO Allies",flag:"🇬🇧🇫🇷🇩🇪",note:"Collective Western defense",color:pAccent},{name:"China (PRC)",flag:"🇨🇳",note:"Sino-Soviet split — pivotal",color:"#ffaaaa"},{name:"Non-Aligned",flag:"🌍",note:"Neither side — contested",color:"#88bb88"},{name:"Korea/Vietnam",flag:"⚔️",note:"The proxy war fronts",color:"#ffbb44"}].map(a=>(
              <div key={a.name} style={{padding:"0.3rem 0",borderBottom:"1px solid #111620",display:"flex",gap:"0.5rem",alignItems:"center"}}>
                <span style={{fontSize:"0.95rem"}}>{a.flag}</span>
                <div>
                  <div style={{fontFamily:"'Oswald',sans-serif",fontSize:"0.72rem",color:a.color,fontWeight:500}}>{a.name}</div>
                  <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:"0.6rem",color:"#445"}}>{a.note}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{...S.card("#1a2030"),padding:"0.65rem"}}>
            <div style={{...S.label("#445"),marginBottom:"0.4rem"}}>── Win Condition ──</div>
            <div style={{fontFamily:"'Source Serif 4',serif",fontSize:"0.78rem",color:"#889",lineHeight:1.6}}>Control <strong style={{color:"#c0c8d8",fontStyle:"normal"}}>4 or more</strong> of 7 regions after Turn 20. Avoid nuclear war (tension = 100).</div>
            <div style={{marginTop:"0.5rem",display:"flex",justifyContent:"space-between",fontFamily:"'Share Tech Mono',monospace",fontSize:"0.65rem",color:"#445"}}>
              <span style={{color:scores.p>=4?"#44cc88":"#334"}}>You: {scores.p}/7 {scores.p>=4?"✓":""}</span>
              <span style={{color:scores.a>=4?"#ff8888":"#334"}}>AI: {scores.a}/7 {scores.a>=4?"!":""}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}