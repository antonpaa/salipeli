export function amenities({group,shadow,box,cyl,ball,ring,rail,badge,root,steel,dark,graph,black,both,oak2,timber,bone,cream,mint,sage,rust,gray,leather,pi,H,paint,plane,palm}){
 const fern='#306055',cream2='#fffbeb'
 const p=group(10.862,0,2.019,root,.41)
 shadow(p,0,0,3.431,1.897,.003,.99)
 box(p,0,.066,0,1.98,.126,.814,graph,.035)
 box(p,0,.498,0,2.017,.81,.841,'#855438',.037)
 for(let i=0;i<25;i++)box(p,-.963+i*.08,.497,.43,.068,.808,.044,i%3===0?timber:oak2,.012)
 for(let s of both){
  for(let j=0;j<10;j++)box(p,s*1.009,.497,.368-j*.081,.042,.808,.069,oak2,.012)
  cyl(p,s*.934,1.573,-.29,.034,1.484,fern);cyl(p,s*.934,1.053,-.29,.052,.25,steel)
  rail(p,[s*.932,1.799,-.278],[s*.932,2.104,.464],.039,fern,true)
 }
 box(p,0,.926,0,2.18,.099,.983,cream,.026);box(p,0,.859,0,2.1,.035,.929,fern,.014)
 const angle=.223
 for(let i=0;i<11;i++){
  const x=(i-5)*.202,col=i%2?cream2:fern
  box(p,x,2.237,0,.202,.054,1.326,col,.006).rotation.x=angle
  box(p,x,2.045,.639,.202,.114,.039,col,.004)
  cyl(p,x,1.998,.639,.101,.039,col,'z')
 }
 box(p,0,.497,.467,1.761,.455,.059,cream2,.027)
 badge(p,0,.497,.501,1.713,.366,'PROTEIINIBAARI',cream2,fern)
 // Citrus, a countertop blender, stacked cups, menu board and juices.
 ball(p,-.774,1.031,.177,.199,.081,.198,fern)
 for(let j=0;j<5;j++)ball(p,-.774+.119*Math.cos(j*1.3),1.115,.168+.106*Math.sin(j*1.3),.074,.076,.074,j===2?'#a3b52a':'#f29625')
 ball(p,-.772,1.186,.165,.074,.076,.074,'#ffc732')
 const q=group(-.35,.979,-.142,p)
 box(q,0,.102,0,.241,.204,.231,graph,.036);cyl(q,0,.101,.121,.047,.028,steel,'z');cyl(q,0,.376,0,.133,.336,'#ec9a56','y',.082)
 cyl(q,0,.483,0,.132,.07,'#ffdfa1','y',.12);cyl(q,0,.555,0,.144,.048,black);ring(q,.13,.384,0,.079,.019,steel)
 for(let i=0;i<7;i++)cyl(p,.041,1.062+.027*i,.165,.075,.162,i===6?cream:bone,'y',.06)
 const menu=group(.431,.976,-.24,p);menu.rotation.x=-.152
 box(menu,0,.346,0,.611,.692,.066,oak2,.017);plane(menu,0,.343,.035,.554,.641,paint(440,508,(c,w,h)=>{
  c.fillStyle=fern;c.fillRect(0,0,w,h);c.fillStyle=cream;c.font='bold 55px Arial';c.fillText('PIRTELÖT',82,98);c.fillRect(37,119,365,5)
  c.font='38px Arial';['Vanilja','Suklaa','Mustikka','Banaani'].forEach((word,i)=>{c.fillText(word,37,200+78*i);c.fillText(i===2?'6 €':'5 €',338,200+78*i)})
 }))
 for(let i=0;i<5;i++){
  let x=.263+.145*i,col=['#d06732','#e98a27','#e9ad35','#789534','#637b2f'][i]
  cyl(p,x,1.094,.241,.063,.223,col);cyl(p,x,1.227,.241,.031,.056,col,'y',.063);cyl(p,x,1.271,.241,.034,.045,cream);cyl(p,x,1.101,.241,.064,.098,cream2)
 }
 const cooler=group(.746,0,11.755,root,1.333)
 shadow(cooler,0,0,1.041,1.085)
 box(cooler,0,.09,0,.513,.17,.527,graph,.047);box(cooler,0,.633,0,.529,1.081,.542,cream,.057);box(cooler,0,.817,.271,.39,.455,.031,dark,.033)
 box(cooler,0,.601,.31,.421,.044,.14,gray,.011)
 for(let s of both){box(cooler,s*.087,.972,.303,.076,.077,.073,s===1?'#337bbc':rust,.016);cyl(cooler,s*.087,.902,.318,.019,.091,steel)}
 box(cooler,0,1.174,0,.506,.049,.506,graph,.022);cyl(cooler,0,1.259,0,.215,.146,'#6fa5b9','y',.113)
 cyl(cooler,0,1.493,0,.218,.342,'#86bdd2');ball(cooler,0,1.66,0,.217,.055,.217,'#98c8db')
 for(let y of [1.356,1.39,1.581,1.615])ring(cooler,0,y,0,.22,.01,'#6fa4b9','y')
 badge(cooler,0,1.103,.276,.312,.058,'V E S I',cream,fern)
}
