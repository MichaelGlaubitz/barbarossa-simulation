// Operation Barbarossa – a deliberately simple Monte Carlo model.
// One axis (Brest -> Moscow, 1,050 km), weekly steps from June 22, 1941 to the end of March 1942.
// Works in the browser (global `simulate`) and in Node (require('./sim.js')).

// Park–Miller random number generator: the same seed always gives the same run.
function rng(seed){let s=seed%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647}
// Standard normal random number (Box–Muller).
function gauss(r){let u=0,v=0;while(u===0)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}

const D0=1050; // km from Brest to Moscow

// p = scenario: { kiev: probability of the Kyiv detour (historical 1),
//                 japan: probability that Japan attacks the USSR (baseline 0.05),
//                 winterKit: Wehrmacht has winter clothing,
//                 warned: Stalin takes the warnings seriously,
//                 startShift: weeks the invasion starts EARLIER (+) or later (-) than June 22,
//                 reserves: share of the real Soviet reserves (default 1; German intelligence
//                           expected about 200 of the 360 divisions it later met, i.e. 0.56) }
function simulate(p,seed){
  const r=rng(seed), g=()=>gauss(r);
  const res=p.reserves??1; // scales second echelon, replacements and Siberian reserves
  const startShift=p.startShift||0; // weeks earlier (+) or later (-)
  const T=40+startShift; // always ends at the end of March 1942
  // simulation week w -> calendar week k = w - startShift (k counted from June 22, 1941)
  let A=3300+g()*100;            // German and allied strength in the East (thousands)
  let R=(p.warned?3150:2900)+g()*150; // Soviet strength in the western districts (thousands)
  let qA=1.0, qR=(p.warned?0.37:0.30)+g()*0.03; // combat effectiveness per soldier
  let pos=0, rail=0, peak=0, peakWeek=0;
  let lossA=0, lossR=0, fallen=false, fallWeek=null, collapse=false, debacle=false;
  const railSpeed=Math.max(15,30+g()*6);              // km per week the railhead follows
  const mudStart=16+g()*1.2, mudLen=Math.max(2,4+g()*1); // autumn mud season (calendar weeks)
  const winterSev=Math.max(0.5,1+g()*0.25);           // severity of the winter
  const kiev=r()<p.kiev;
  const japan=r()<p.japan;
  let flank=0; // flank threat when there is no Kyiv detour
  const path=[];
  for(let w=0;w<T;w++){
    const k=w-startShift; // calendar week since June 22, 1941 (negative = May/June)
    // Weather
    let W=1, Sw=1, attrA=0;
    if(k<0) W= -k>2?0.75:0.9; // wet spring in May/early June
    if(k>=mudStart&&k<mudStart+mudLen){W=0.45;Sw=0.6}
    else if(k>=mudStart+mudLen){
      const deep=k>=23;
      W=deep?0.55/winterSev:0.85;
      if(deep){attrA=A*0.006*winterSev*(p.winterKit?0.35:1)} // frostbite and cold losses
    }
    // Supply: the further the front runs ahead of the railhead, the weaker the attack
    if(w>0) rail+=railSpeed*(W<0.5?0.5:1);
    const gap=Math.max(0,pos-rail);
    const S=Sw/(1+(gap/380)**2);
    // The Kyiv decision (calendar weeks 8–13)
    let centerMove=1, powerMod=1;
    if(k>=8&&k<13){ if(kiev){centerMove=0.12} else {flank=1} }
    if(!kiev&&k>=9&&k<13)powerMod*=1.3;
    if(!kiev&&k>=13&&k<20){powerMod*=0.85; if(flank)lossA+=0, A-=8}
    if(k>=2&&k<7)R+=(95+g()*15)*res; // second strategic echelon
    if(k>=14&&k<18)powerMod*=kiev?1.55:1.2;
    if(k>=20&&k<23)powerMod*=kiev?1.2:1.1; // concentration for Operation Typhoon
    if(kiev&&k===12){const enc=Math.min(R*0.25,620+g()*80);R-=enc;lossR+=enc} // Kyiv pocket
    // Balance of forces
    const pA=A*qA*S*W*powerMod, pR=R*qR;
    const P=pA/pR;
    let adv=0, lR=0, lA=0;
    if(P>1){
      adv=Math.min(220,95*(P-1)**0.8)*centerMove*(1+0.15*g());
      lR=R*Math.min(0.22,0.06*(P-1)**1.3)*(0.7+0.6*r());
      lA=A*0.007*(1+0.3*r())*Math.min(1.6,1/P+0.4);
    } else {
      // Germans on the defensive (defender's advantage); the Red Army may counterattack
      const Q=pR/(A*qA*Math.max(S,0.5)*1.7*(k>=23&&!p.winterKit?0.8:1));
      const Wsov=(k>=mudStart&&k<mudStart+mudLen)?0.3:1;
      if(Q>1&&(k>=22||Q>1.4)){
        adv=-Math.min(110,60*(Q-1)**0.9)*Wsov*(1+0.15*g());
        lA=A*(0.006+0.01*Math.min(1.5,Q-1));
        lR=R*0.03*(0.8+0.4*r());
      } else {lA=A*0.004;lR=R*0.012}
    }
    adv=Math.max(-150,adv);
    pos=Math.max(0,Math.min(D0,pos+adv));
    if(pos<rail)rail=pos;
    lA+=attrA;
    A-=lA; R-=lR; lossA+=lA; lossR+=lR;
    // Replacements
    A+= k>=4? 28:10;
    let inflow=(k<3?120:175)*(fallen?0.7:1)*(japan?0.85:1);
    R+=inflow*res;
    // Siberian reserves (only if Japan stays out)
    if(!japan&&k>=18&&k<24){R+=(55+g()*10)*res; qR+=0.01}
    // Learning curves
    qR=Math.min(0.75,qR+0.008+(k>=22?0.01:0));
    qA=Math.max(0.75,qA-0.004);
    if(pos>peak){peak=pos;peakWeek=k}
    // Moscow falls; the Soviet Union may collapse
    if(!fallen&&pos>=D0-5){fallen=true;fallWeek=k;
      const pc=0.18+(japan?0.2:0)+(R<2000?0.15:0);
      if(r()<pc)collapse=true;
      R*=0.9;
    }
    if(R<1100&&!collapse){collapse=true}
    if(peak-pos>250||A<1900)debacle=true;
    path.push(Math.round(D0-pos));
    if(collapse)break;
  }
  // Outcome: 0 Soviet collapse, 1 Moscow falls, 2 halted before Moscow (closest <= 150 km),
  //          3 stalled early (never closer than 150 km), 4 German debacle
  let outcome;
  if(collapse)outcome=0;
  else if(debacle)outcome=4;
  else if(fallen)outcome=1;
  else if(D0-peak<=150)outcome=2;
  else outcome=3;
  return {mudStart,mudLen,outcome,closest:Math.round(D0-peak),peakWeek,lossA:Math.round(lossA),lossR:Math.round(lossR),kiev,japan,fallWeek,endDist:Math.round(D0-pos),path,startShift};
}
if(typeof module!=='undefined')module.exports={simulate,D0};
