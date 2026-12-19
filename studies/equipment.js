import { group,mat,paint,rand,box,cyl,ring,line,shadow,pi,sides,black,iron,metal,rubber,orange,leather,ink,white } from './studio.js'
const red=mat(0xb72b21,.24,.45), ocean=mat(0x176589,.18,.48), yellow=mat(0xf6ac1d,.18,.47), vinyl=mat(0xbd431b,.08,.42)
function plate(p,x,y,z,r,m=black){
  cyl(p,m,x,y,z,r,.074,'x',36)
  for(const s of sides){
    ring(p,m,x+s*.033,y,z,r-.019,.015);ring(p,iron,x+s*.037,y,z,r*.68,.006)
    cyl(p,metal,x+.042*s,y,z,.068,.012,'x');cyl(p,ink,x+.05*s,y,z,.031,.01,'x')
    for(const a of [0,2.094,4.189])box(p,m===black?metal:white,x+.038*s,y+Math.cos(a)*r*.79,z+Math.sin(a)*r*.79,.006,.016,.064).rotation.x=a
  }
}
function bar(p,y,z,m,n=2){
  cyl(p,metal,0,y,z,.026,2.55,'x')
  for(const s of sides){
    cyl(p,iron,.48*s,y,z,.027,.36,'x');cyl(p,metal,.455*s,y,z,.029,.027,'x')
    cyl(p,metal,s*1.067,y,z,.04,.44,'x');cyl(p,iron,s*.866,y,z,.061,.046,'x')
    for(let j=0;j<n;j++)plate(p,s*(.934+j*.088),y,z,.282,j===n-1?m:black)
    cyl(p,orange,s*(.916+n*.088),y,z,.063,.053,'x');cyl(p,ink,1.29*s,y,z,.024,.01,'x')
  }
}
function base(p,x,z,w,d,m=iron){
  box(p,m,x,.077,z,w,.102,d,.018);shadow(p,x,z,w*1.95+.08,d*1.88+.18)
  for(const s of sides){const X=x+(w>d?s*(w*.5-.06):0),Z=z+(d>=w?s*(d*.5-.06):0)
    box(p,rubber,X,.068,Z,.16,.13,.16,.022);cyl(p,metal,X,.14,Z,.025,.02,'y',6)
  }
}
function cushion(p,x,y,z,w,h,d,m=leather,angle=0){
  const g=group(x,y,z,0,p);g.rotation.x=angle
  box(g,black,0,-h*.45,0,w*.95,.04,d*.96,.02);box(g,m,0,0,0,w,h,d,.052)
  box(g,m===leather?iron:orange,0,-.018,0,w+.005,.011,d+.005,.005)
  box(g,m===leather?orange:leather,0,h*.5,-d*.34,w*.92,.006,.041)
}
// Olympic platform, inlaid strips of maple and bumper plates.
const maple=paint(512,1024,(c,w,h)=>{
  for(let j=0;j<w;j+=32){c.fillStyle=`hsl(${30+rand()*5},56%,${53+rand()*14}%)`;c.fillRect(j,0,31,h)
    for(let k=0;k<320;k++){c.fillStyle=rand()<.5?'#ffeac626':'#6d3e1e24';c.fillRect(j+rand()*31,rand()*h,rand()*1.5,rand()*170)}
  }
  c.fillStyle='#6d341b';c.font='bold italic 85px sans-serif';c.textAlign='center';c.fillText('S I S U',256,905)
})
const lift=group(-3.6,0,-3.74,pi/2)
shadow(lift,0,0,4.8,4);box(lift,black,0,.051,0,3.24,.104,2.45,.045);box(lift,mat(0xffffff,.06,.45,{map:maple}),0,.108,0,1.54,.035,2.34)
for(const s of sides){box(lift,rubber,s*1.17,.105,0,.76,.04,2.34,.02);box(lift,yellow,s*1.48,.13,0,.04,.008,2.28);shadow(lift,s*1.014,0,.76,.7,.132)}
bar(lift,.405,0,red,3);shadow(lift,0,0,3,.44,.134)
// Squat cage with punched uprights, J cups, safety arms and rear plate storage.
const cage=group(-4.32,0,-.07,pi/2)
shadow(cage,0,0,3.7,3.2)
for(const s of sides){const x=s*.73
  base(cage,x,0,.12,1.98)
  for(const z of [-.68,.48]){
    box(cage,z<0?iron:orange,x,1.27,z,.116,2.4,.116,.009)
    box(cage,black,x,2.47,z,.125,.044,.125,.009);box(cage,black,x,.18,z,.153,.25,.153,.015)
    line(cage,iron,[x,.12,z+.31],[x,.47,z],.081,.081)
    for(let i=0;i<19;i++){const y=.42+i*.1;cyl(cage,ink,x,y,z+.059,.021,.007,'z',8);cyl(cage,ink,x+s*.059,y,z,.022,.007,'x',8)}
    for(const y of [.18,2.34])cyl(cage,metal,x+s*.077,y,z,.034,.025,'x',6)
  }
  box(cage,black,x,2.34,-.1,.093,.136,1.37,.015);box(cage,iron,x,.85,-.1,.11,.086,1.37,.009)
  box(cage,black,x,1.49,.55,.15,.23,.11,.009);box(cage,iron,x,1.44,.642,.14,.07,.21,.012)
  cyl(cage,metal,s*.901,.58,-.68,.03,.48,'x');plate(cage,s*.856,.58,-.68,.241,black);plate(cage,s*.953,.58,-.68,.241,ocean)
}
for(const y of [.13,2.31])box(cage,black,0,y,-.68,1.41,.139,.11,.012)
cyl(cage,metal,0,2.35,.39,.035,1.42,'x');for(const s of sides)cyl(cage,black,s*.48,2.35,.39,.043,.36,'x')
bar(cage,1.506,.665,red)
// Bench press with incline pad and spotter catches.
const bench=group(-.22,0,4.01)
shadow(bench,0,0,3.39,2.67);base(bench,0,-.55,1.86,.134);base(bench,0,.81,.73,.121)
box(bench,iron,0,.23,.115,.127,.102,1.62,.013)
for(const z of [-.58,.81])box(bench,iron,0,.273,z,.102,.34,.124)
for(const s of sides){const x=s*.723
  base(bench,x,-.52,.126,1.025);box(bench,iron,x,.57,-.58,.114,1.014,.114,.012)
  line(bench,iron,[x,.131,-.043],[x,.653,-.58],.094,.094);box(bench,metal,x,1.117,-.58,.077,.576,.077)
  for(let i=0;i<6;i++)cyl(bench,ink,x,1.09+i*.054,-.54,.012,.005,'z',8)
  box(bench,orange,x,1.245,-.51,.121,.071,.22,.018);box(bench,orange,x,1.294,-.415,.121,.14,.042,.009)
  cyl(bench,orange,x,.99,-.49,.036,.054,'z')
}
cushion(bench,0,.505,-.203,.49,.16,1.34,leather,.074);cushion(bench,0,.459,.726,.468,.154,.436,vinyl)
bar(bench,1.308,-.491,ocean,2)
// Two-tier free-weight stand.
const db=group(3.52,0,3.63)
shadow(db,0,0,4.7,2.02)
for(const s of sides){base(db,s*1.32,0,.129,1.14);line(db,iron,[s*1.32,.1,.32],[s*1.32,1.05,-.345],.107,.119);line(db,iron,[s*1.32,.1,-.48],[s*1.32,.82,-.19],.091,.112)}
function dumbbell(p,x,y,z,r,m){
  cyl(p,metal,x,y,z,.025,.493,'z')
  for(const s of sides){cyl(p,black,x,y,z+s*.184,r,.14,'z',10);cyl(p,iron,x,y,z+s*.257,r*.76,.009,'z',10);cyl(p,m,x,y,z+s*.265,r*.54,.009,'z',10);cyl(p,black,x,y,z+s*.273,r*.35,.01,'z',10)}
}
for(let i=0;i<2;i++){
  const z=i?-.257:.229,y=i?.923:.416
  for(const s of sides){box(db,iron,0,y,z+s*.19,2.92,.065,.173,.011);box(db,black,0,y+.043,z+s*.261,2.94,.065,.042,.008)}
  for(let j=0;j<8;j++){const r=.149-i*.034;dumbbell(db,(j-3.5)*.32,y+.036+r,z,r,[orange,red,ocean,white][j>>1])}
}
const loose=group(2.2,0,4.7,.64);dumbbell(loose,0,.144,0,.146,orange);shadow(loose,0,0,.66,1)
// Linear leg press, inclined sled with rubber footboard and weight horns.
const press=group(-3.73,0,4.17,-pi/2)
shadow(press,0,0,3.2,3.45)
for(const s of sides){const x=s*.455
  base(press,x,-.064,.12,2.208);line(press,iron,[x,.126,-.99],[x,1.62,-1.007],.11,.104)
  line(press,iron,[x,.13,.54],[x,1.64,-1.06],.13,.132);line(press,metal,[x,.165,.664],[x,1.73,-.981],.042)
  line(press,iron,[x,.126,-.175],[x,.813,-1.01],.09,.09)
  line(press,orange,[x,.81,-.014],[x,1.185,-.414],.167,.158)
  line(press,iron,[x,.14,.713],[x,.472,.713],.035);cyl(press,rubber,x,.48,.658,.043,.324,'z')
  for(let i=0;i<3;i++)plate(press,s*(.626+i*.093),1.015,-.216,.276,i===2?ocean:black)
}
cyl(press,metal,0,1.015,-.216,.04,1.962,'x');box(press,black,0,1.1,-.199,.8,.545,.099,.022).rotation.x=.72
for(let j=-3;j<=3;j++)box(press,iron,0,1.1+j*.05,-.134+j*.043,.734,.018,.023).rotation.x=.72
for(const z of [-1,.585])box(press,iron,0,.119,z,.91,.123,.11)
box(press,black,0,.232,.614,.36,.274,.412);cushion(press,0,.4,.562,.542,.146,.466,vinyl,.08);cushion(press,0,.815,1.034,.576,.172,1.013,leather,-1.026)
// Selector stacks, guide rods, pulleys, cable routing and seat bolsters.
function stack(p,x,z,h){
  box(p,black,x,h*.5,z-.16,.766,h,.24,.085)
  for(const s of sides){box(p,iron,x+s*.342,h*.49,z,.097,h*.95,.166,.025);cyl(p,metal,x+s*.161,h*.5,z,.019,h-.1)}
  for(let j=0;j<14;j++){
    box(p,iron,x,.188+j*.058,z,.57,.05,.185,.012);cyl(p,ink,x,.188+j*.058,z+.094,.015,.008,'z',8)
    box(p,j===6?yellow:white,x+.195,.188+j*.058,z+.095,.072,.021,.009)
  }
  cyl(p,yellow,x,.538,z+.145,.039,.112,'z');box(p,orange,x,h-.102,z,.815,.176,.376,.054)
  box(p,black,x,h-.102,z+.19,.49,.072,.025,.012)
}
const cable=group(-.025,0,-4.55)
shadow(cable,0,0,3.5,2.91);stack(cable,0,-.171,2.44)
for(const s of sides){
  base(cable,s*.351,.346,.107,1.67);line(cable,iron,[s*.349,.15,.455],[s*.349,.79,-.173],.086,.089)
  line(cable,iron,[s*.32,2.375,-.18],[s*.091,2.51,.749],.077,.085)
  cyl(cable,rubber,s*.179,.815,.632,.097,.337,'x');cyl(cable,orange,s*.347,.815,.632,.051,.028,'x')
  line(cable,rubber,[s*.597,2.098,.749],[s*.995,1.933,.749],.045)
}
for(const z of [-.17,.749]){cyl(cable,black,0,2.499,z,.108,.106,'x');cyl(cable,metal,0,2.499,z,.048,.121,'x')}
line(cable,black,[0,.982,-.171],[0,2.59,-.171],.012);line(cable,black,[0,2.59,-.171],[0,2.59,.749],.012);line(cable,black,[0,2.59,.749],[0,2.153,.749],.012)
ring(cable,metal,0,2.145,.749,.061,.012,'z');cyl(cable,metal,0,2.098,.749,.031,1.24,'x')
box(cable,iron,0,.17,.501,.131,.123,1.424);box(cable,iron,0,.376,.938,.134,.461,.122);cushion(cable,0,.558,.94,.513,.156,.564,vinyl)
const leg=group(3.942,0,-.612,.31)
shadow(leg,0,0,3.4,3.28);stack(leg,.562,-.142,1.675)
for(const s of sides){base(leg,s*.521,.05,.119,1.79);line(leg,iron,[s*.365,.14,-.675],[s*.365,.718,-.234],.096,.104);cyl(leg,rubber,s*.394,.753,.108,.042,.366,'z')}
for(const z of [-.615,.528])box(leg,iron,0,.105,z,1.111,.134,.14)
box(leg,iron,-.087,.353,.287,.143,.556,.136);cushion(leg,-.087,.651,.053,.589,.172,.683,vinyl);cushion(leg,-.087,1.046,-.421,.564,.178,.836,leather,1.312)
line(leg,orange,[.288,.683,.42],[.288,.353,.892],.085,.111);cyl(leg,iron,.299,.678,.419,.119,.117,'x');cyl(leg,black,-.075,.353,.89,.125,.854,'x');cyl(leg,metal,-.075,.353,.89,.048,.9,'x')
