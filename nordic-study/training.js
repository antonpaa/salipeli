// Equipment builders shared by the 13×13 studio and the 240 m² gym. Each takes a parent group and a pose.
export function trainingKit({group,shadow,box,cyl,ball,ring,rail,badge,root,steel,dark,graph,black,both,oak2,timber,bone,cream,mint,sage,rust,gray,leather,pi,H}){
let parent=root
function base(x,z,w,d,rotation=0){
 const p=group(x,.044,z,parent,rotation)
 shadow(p,0,0,w*1.65,d*1.65,-.04,.66)
 box(p,0,-.029,0,w,.029,d,'#2a3736',.014);box(p,0,-.012,0,w-.012,.024,d-.012,'#485655',.013)
 for(const s of both){box(p,0,.0001,s*(d/2-.053),w-.093,.002,.009,'#84918a');box(p,s*(w/2-.05),.0001,0,.009,.002,d-.1,'#84918a')}
 return p
}
function feet(p,x,z,w,finish=graph){
 shadow(p,x,z,w*1.31,.46)
 box(p,x,.083,z,w,.106,.105,finish,.015)
 for(const s of both){
  box(p,x+s*(w/2-.066),.071,z,.14,.14,.155,black,.019)
  cyl(p,x+s*(w/2-.163),.141,z,.018,.014,steel,'y',.018,6)
 }
}
function cushion(p,x,y,z,w,d,color,angle=0){
 const q=group(x,y,z,p);q.rotation.x=angle
 box(q,0,-.058,0,w*.91,.058,d*.97,black,.027)
 box(q,0,.007,0,w,.126,d,color,.052)
 box(q,0,.008,0,w+.005,.01,d+.004,color===leather?'#e69f72':'#a8bcaa',.005)
 box(q,0,.056,0,w-.04,.035,d-.04,color,.018)
 return q
}
function disc(p,x,y,z,r,width,s,ink,side){
 const q=group(x,y,z,p,side===1?0:pi)
 cyl(q,0,0,0,r,width,s,'x',r,40)
 for(let f of both) ring(q,width*.48*f,0,0,r-.014,.013,s,'x')
 cyl(q,width*.5,0,0,r*.71,.006,dark,'x');ring(q,width*.51,0,0,r*.8,.008,ink,'x')
 cyl(q,width*.5+.008,0,0,r*.34,.028,black,'x');ring(q,width*.5+.022,0,0,r*.245,.007,steel,'x')
 if(r>.215){badge(q,width*.5+.006,.114,0,.111,.047,'20 KG',dark,bone,H);badge(q,width*.5+.006,-.114,0,.085,.036,'SISU',dark,ink,H)}
}
function bar(parent,y,z,count=2){
 const p=group(0,0,0,parent)
 p.name='barbell'
 cyl(p,0,y,z,.021,2.37,steel,'x')
 for(let s of both){
  cyl(p,s*.403,y,z,.022,.32,gray,'x');cyl(p,s*.94,y,z,.032,.53,steel,'x');cyl(p,s*.713,y,z,.046,.051,graph,'x')
  for(let i=0;i<count;i++)disc(p,s*(.796+i*.109),y,z,.26-i*.012,.102,black,[bone,mint,rust][i],s)
  cyl(p,s*(.76+count*.109),y,z,.064,.038,rust,'x');cyl(p,s*1.204,y,z,.026,.012,graph,'x')
 }
}
function deadlift(x=2.59,z=2.47,rot=-H){
 const p=base(x,z,3.24,2.46,rot)
 box(p,0,.038,0,3.17,.074,2.37,black,.018)
 box(p,0,.084,0,3.125,.036,2.31,timber,.013)
 for(let j=0;j<10;j++)box(p,0,.108,-1.012+j*.225,1.453,.032,.222,[oak2,'#dab280','#e9bd8b','#d8ab77'][j%4],.004)
 for(const s of both){
  box(p,s*1.116,.104,0,.755,.041,2.266,dark,.013)
  for(const t of both)for(let w of [.793,1.441])cyl(p,s*w,.127,1.031*t,.018,.01,gray)
 }
 const contacts=group(0,0,0,p);contacts.name='barbell'
 for(const s of both)shadow(contacts,.9*s,0,.74,1.06,.13)
 shadow(contacts,0,0,3.29,.51,.132);bar(p,.387,0,3)
 return p
}
function squatRack(x=1.904,z=6.227,rot=H){
 const p=base(x,z,2.88,2.45,rot)
 // Offset rear storage yoke, front J-cups, safety spotters and pull-up rail.
 feet(p,0,-.887,1.798)
 shadow(p,0,-.21,2.88,2.42,.005,.52)
 for(const s of both){
  const x=.617*s
  for(const z of [-.82,.909])box(p,x,.08,z,.172,.16,.238,black,.017)
  box(p,x,.129,0,.127,.116,1.943,graph,.012)
  box(p,x,1.19,-.807,.083,2.255,.102,graph,.013)
  box(p,x,1.19,-.139,.099,2.276,.117,dark,.012)
  box(p,x,2.271,-.476,.133,.124,.872,graph,.013)
  box(p,x,1.336,-.072,.061,1.805,.019,gray,.005)
  for(let i=0;i<18;i++)cyl(p,x,.49+i*.098,-.061,.017,.009,black,'z')
  rail(p,[x,.17,.492],[x,.571,-.126],.074,graph)
  // A warm rubber accent marks the two adjustable safety arms.
  box(p,x,.918,.245,.097,.102,.881,graph,.014)
  box(p,x,.976,.299,.105,.028,.783,leather,.009)
  box(p,x,.991,.695,.102,.144,.042,black,.009)
  rail(p,[x,.541,-.092],[x,.872,.414],.064,gray)
  for(const y of [.896,1.497]){
   box(p,x,y,-.126,.132,.184,.172,black,.012)
   cyl(p,x+s*.081,y,-.131,.034,.036,rust,'x')
  }
  box(p,x,1.518,-.024,.12,.061,.25,graph,.008)
  box(p,x,1.551,.015,.12,.011,.146,rust,.004)
  box(p,x,1.569,.11,.123,.127,.039,black,.007)
  for(const [y,r] of [[.41,.239],[1.018,.2]]){
   cyl(p,x+s*.217,y,-.801,.031,.437,steel,'x')
   for(let i=0;i<2;i++)disc(p,x+s*(.149+i*.087),y,-.801,r,.081,dark,i===1?leather:gray,s)
  }
  for(const y of [.171,2.266])for(const z of [-.788,-.133])cyl(p,x+s*.068,y,z,.021,.022,steel,'x',.021,6)
  shadow(p,x,0,.521,2.824,.006,.86)
 }
 box(p,0,2.233,-.796,1.271,.159,.094,dark,.017)
 badge(p,0,2.233,-.747,.507,.103,'S I S U',dark,cream)
 cyl(p,0,2.265,-.109,.028,1.32,steel,'x')
 for(let x of [-.421,.421])cyl(p,x,2.265,-.109,.033,.331,black,'x')
 bar(p,1.571,0,2)
 return p
}
function benchPress(x=5.893,z=10.262,rot=0,col=sage,tilt=.041){
 const p=base(x,z,2.88,2.45,rot)
 feet(p,0,-.75,1.84)
 for(let s of both){
  let X=.635*s
  box(p,X,.127,-.427,.123,.119,1.277,graph,.013);box(p,X,.09,.15,.155,.16,.172,black,.018)
  box(p,X,.69,-.68,.121,1.262,.14,graph,.014)
  rail(p,[X,.17,.104],[X,.69,-.68],.074,gray)
  box(p,X,1.27,-.68,.084,.547,.092,steel,.008)
  box(p,X,1.075,-.68,.155,.09,.17,black,.009)
  cyl(p,X+s*.095,1.081,-.68,.027,.071,rust,'x')
  for(let i=0;i<6;i++)cyl(p,X,1.163+i*.065,-.63,.011,.014,dark,'z')
  box(p,X,1.245,-.583,.112,.055,.216,black,.011);box(p,X,1.29,-.497,.11,.11,.04,black,.009)
  box(p,X,1.56,-.68,.091,.042,.108,black,.01)
  cyl(p,X+s*.227,.361,-.72,.026,.447,steel,'x')
  for(let i=0;i<2;i++)disc(p,X+s*(.155+i*.083),.36,-.72,.217,.074,dark,i?gray:bone,s)
 }
 bar(p,1.302,-.561,1)
 feet(p,0,.86,.633);feet(p,0,-.437,.583)
 shadow(p,0,0,1.321,3.07,.004,.83)
 box(p,0,.232,.141,.093,.117,1.74,graph,.015)
 for(let j of [-.4,.852])box(p,0,.235,j,.113,.32,.128,graph,.009)
 const t=tilt
 cushion(p,0,.483+Math.sin(t)*.612,-.27,.459,1.267,col,t)
 cushion(p,0,.483,.647,.486,.572,col,-.049)
 for(let s of both){
  rail(p,[s*.073,.381,.286],[s*.073,.382+Math.sin(t)*1.1,-.77],.059,graph)
  rail(p,[s*.073,.243,-.207],[s*.073,.38+Math.sin(t)*.82,-.565],.053,steel)
  cyl(p,s*.1,.358,.273,.036,.047,steel,'x')
 }
 return p
}
function dumbbells(x=9.458,z=9.418,rot=0,pairs=7){
 const span=pairs*.33,p=base(x,z,span+.693,1.645,rot)
 for(let s of both){
  const x=s*span/2
  shadow(p,x,0,.451,1.48)
  for(let z of [-.492,.51])box(p,x,.066,z,.144,.129,.158,black,.015)
  box(p,x,.103,0,.121,.111,1.094,graph,.012)
  rail(p,[x,.104,.287],[x,1.069,-.431],.101,dark)
  rail(p,[x,.112,-.47],[x,.782,-.263],.079,graph)
  for(let j=0;j<3;j++)cyl(p,x+s*.061,.206+j*.362,.21-j*.267,.022,.046,steel,'x')
 }
 for(let j=0;j<3;j++){
  const row=group(0,.271+j*.349,.369-j*.338,p);row.rotation.x=.13
  box(row,0,-.046,0,span+.122,.064,.33,dark,.017)
  box(row,0,-.032,.181,span+.138,.071,.032,oak2,.007)
  for(let t of both)box(row,0,-.022,t*.12,span+.111,.053,.065,black,.01)
  for(let k=0;k<pairs;k++){
   const x=(k-(pairs-1)/2)*.33,r=.133-j*.012+(k%7)*.002
   cyl(row,x,r,0,.028,.451,steel,'z')
   for(let s of both){
    cyl(row,x,r,s*.153,r,.123,black,'z',r,10)
    cyl(row,x,r,s*.164,r*1.009,.023,[leather,sage,gray][j],'z',r*1.009,10)
    cyl(row,x,r,s*.217,r*.83,.017,dark,'z',r*.83,10)
    if(s===1){ring(row,x,r,.226,r*.641,.007,[rust,mint,oak2][j]);badge(row,x,r,.228,.094,.062,String((2-j)*pairs+4+k),dark,cream)}
   }
  }
 }
 shadow(p,0,0,span+1.29,1.96,.005)
 return p
}
function legPress(x=2.098,z=9.98,rot=-H,pad=sage){
 const p=base(x,z,2.313,2.963,rot)
 for(let z of [-1.134,1.178])feet(p,0,z,1.61)
 shadow(p,0,0,2.61,3.853)
 for(let s of both){let x=.629*s
  box(p,x,.152,.01,.108,.119,2.47,graph,.014)
  rail(p,[x,.179,-1.13],[x,1.497,-1.13],.105,graph);rail(p,[x,.18,1.027],[x,1.555,-1.191],.106,graph)
  rail(p,[x,.392,.985],[x,1.719,-1.135],.058,steel,true)
  rail(p,[x,.153,-.271],[x,1.45,-1.12],.075,gray)
  for(const [y,z] of [[.381,1.071],[1.623,-1.181]]){box(p,x,y,z,.152,.21,.154,black,.021).rotation.x=-.638;cyl(p,x+s*.08,y,z,.039,.021,steel,'x')}
  const q=group(x,1.28,-.511,p);q.rotation.x=-.99;box(q,0,0,0,.142,.551,.153,gray,.022);box(q,0,0,0,.147,.087,.161,black,.019)
  cyl(p,x+s*.283,1.286,-.514,.037,.603,steel,'x')
  for(let j=0;j<3;j++)disc(p,x+s*(.189+j*.122),1.286,-.514,.294,.116,black,j===2?mint:gray,s)
  rail(p,[s*.383,.29,.172],[s*.383,.545,.436],.054,steel,true);rail(p,[s*.383,.545,.433],[s*.383,.53,.786],.064,black,true)
 }
 box(p,0,1.273,-.517,1.327,.127,.122,dark)
 const q=group(0,1.171,-.393,p);q.rotation.x=-.93
 box(q,0,0,0,1.079,.119,.764,graph,.043)
 for(let i=0;i<11;i++)box(q,0,.064,-.305+i*.06,.976,.019,.028,black,.007)
 box(p,0,.272,.733,.098,.154,1.078,graph)
 rail(p,[0,.241,.563],[0,1.017,1.237],.097,graph)
 cushion(p,0,.391,.387,.617,.555,pad,.24);cushion(p,0,.74,.855,.554,.876,pad,-.901);cushion(p,0,1.14,1.16,.386,.279,pad,-.902)
 return p
}
function stack(p,x,h,width=.818){
 const q=group(x,0,0,p)
 box(q,0,.124,0,width+.105,.19,.513,black,.043)
 box(q,0,h/2,-.134,width,h-.08,.164,graph,.04)
 for(const s of both){
  cyl(q,s*.139,h*.5,.083,.019,h-.14,steel)
  box(q,width*.454*s,h*.5,0,.122,h-.143,.364,graph,.039)
  box(q,width*.463*s,h*.5,.179,.066,h-.349,.027,oak2,.011)
 }
 for(let j=0;j<13;j++){
  box(q,0,.253+j*.061,.068,.541,.054,.276,black,.009)
  cyl(q,0,.254+j*.061,.213,.012,.009,gray,'z');box(q,.181,.253+j*.061,.21,.074,.02,.006,j%5===0?rust:bone)
 }
 cyl(q,0,.681,.261,.031,.106,rust,'z');cyl(q,0,h*.687,0,.026,h*.53,steel)
 box(q,0,h-.06,0,width+.038,.143,.422,dark,.047)
 badge(q,0,h-.064,.216,.34,.087,'S I S U',dark,cream)
 shadow(q,0,0,1.574,1.19)
}
function lat(x=7.513,z=2.419,rot=H){
 const p=base(x,z,2.296,2.687,rot)
 const q=group(0,0,-.761,p);stack(q,0,2.12,.947)
 feet(p,0,.904,.969);box(p,0,.123,0,.112,.128,1.977,graph,.013)
 for(let s of both){
  rail(p,[s*.388,.128,-.669],[0,.134,.597],.093,dark)
  rail(p,[s*.154,2.036,-.72],[s*.154,2.401,-.425],.111,graph)
  rail(p,[s*.154,2.401,-.425],[s*.154,2.401,.57],.111,graph)
  rail(p,[s*.154,2.401,.56],[s*.154,2.34,.717],.111,graph)
  for(let z of [-.63,.654]){cyl(p,s*.218,2.316,z,.039,.041,steel,'x');cyl(p,s*.244,2.316,z,.02,.026,black,'x')}
  rail(p,[s*.41,2.014,.65],[s*.924,1.877,.652],.054,steel,true);rail(p,[s*.589,1.966,.65],[s*.971,1.864,.652],.065,black,true)
  cyl(p,s*.179,.768,.291,.102,.313,black,'x');cyl(p,s*.339,.768,.291,.061,.018,rust,'x')
 }
 for(let z of [-.63,.654])cyl(p,0,2.327,z,.119,.104,black,'x')
 rail(p,[0,2.446,-.63],[0,2.446,.65],.016,black,true);cyl(p,0,2.216,.65,.009,.388,black);ball(p,0,2.146,.65,.043,.043,.043,black)
 ring(p,0,2.064,.65,.051,.011,steel);cyl(p,0,2.016,.65,.022,.871,steel,'x')
 box(p,0,.431,.225,.098,.641,.098,steel,.008);box(p,0,.321,.789,.115,.485,.117,dark,.012);cushion(p,0,.533,.792,.529,.568,leather)
 shadow(p,0,.389,1.404,2.094)
 return p
}
function extension(x=9.982,z=5.612,rot=0){
 const p=base(x,z,2.128,2.39,rot)
 const q=group(.563,0,-.41,p);stack(q,0,1.558)
 for(let z of [-.729,.726]){feet(p,-.245,z,1.136)}
 box(p,-.25,.139,0,.125,.123,1.638,dark,.015)
 rail(p,[-.414,.141,.273],[-.414,.579,-.119],.138,graph);rail(p,[-.414,.186,-.799],[-.414,.67,-.35],.137,graph);rail(p,[-.414,.593,-.354],[-.414,1.26,-.561],.139,graph)
 cushion(p,-.413,.612,-.022,.624,.714,leather);cushion(p,-.413,1.017,-.479,.552,.815,leather,-1.3)
 // The roller arm moves with the lift; the 240 bake hides it while a body draws its own pad.
 const m=group(0,0,0,p);m.name='mover'
 for(let s of both){let x=-.408+s*.406
  rail(p,[x,.372,-.238],[x,.628,-.212],.053,steel,true);rail(p,[x,.627,-.212],[x,.627,.194],.062,black,true)
  cyl(m,-.383+s*.189,.304,.766,.106,.323,black,'x');cyl(m,-.383+s*.361,.304,.766,.062,.026,steel,'x')
 }
 rail(m,[.116,.616,.324],[.116,.3,.756],.085,graph);rail(p,[.114,.606,.315],[.378,.427,-.315],.091,gray);cyl(p,.116,.616,.324,.169,.104,dark,'x');ring(p,.17,.616,.324,.119,.011,steel,'x');cyl(p,.194,.616,.324,.047,.096,rust,'x');cyl(m,-.281,.303,.762,.029,.923,steel,'x')
 shadow(p,-.37,.046,1.904,2.491)
 return p
}
const into=g=>{parent=g}
return {into,base,feet,cushion,disc,bar,stack,deadlift,squatRack,benchPress,dumbbells,legPress,lat,extension}
}
export function buildTraining(k){
 const t=trainingKit(k)
 t.deadlift();t.squatRack();t.benchPress();t.dumbbells();t.legPress();t.lat();t.extension()
}
