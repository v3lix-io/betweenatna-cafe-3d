// Betweenatna Café — fixed detailed 2D background (exact reference alley),
// Fhamateur sprite with moods, ambient life + touch interactions.
// Rooms/AI/voice logic below unchanged; TTS kept.
const canvas=document.getElementById("scene"),ctx=canvas.getContext("2d");
let W=0,H=0,DPR=1;function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener("resize",resize);resize();
// design space 1600x900, cover-fit
let S=1,OX=0,OY=0;function fit(){S=Math.max(W/1600,H/900);OX=(W-1600*S)/2;OY=(H-900*S)/2}
const X=x=>OX+x*S,Y=y=>OY+y*S,U=v=>v*S;
function rr(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(X(x),Y(y),U(w),U(h),U(r));if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=U(3);ctx.stroke()}}
function ell(x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(X(x),Y(y),U(rx),U(ry),0,0,7);ctx.fillStyle=fill;ctx.fill()}
function line(x1,y1,x2,y2,col,w=3){ctx.beginPath();ctx.moveTo(X(x1),Y(y1));ctx.lineTo(X(x2),Y(y2));ctx.strokeStyle=col;ctx.lineWidth=U(w);ctx.stroke()}
function poly(pts,fill){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1])));ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
let mood="idle",moodUntil=0,bubble=null,gavelHit=0,wind=0;
const fx={cat:0,catTaps:0,coffee:0,lantern:1,lanternSwing:0,plant:0,chair:0,door:0,motor:-1,people:0,dish:0,dust:[],water:0,shop:0,womanAngry:0,laundryKick:0,fham:0};
function say(text,x=560,y=210,ms=2600){bubble={text,x,y,until:performance.now()+ms}}
function setMood(m,ms=3500){mood=m;moodUntil=performance.now()+ms}
function setView(){} // fixed background: no camera views
document.getElementById("lookFriend").onclick=()=>say("صاحبك جنبك هنا 👀",760,300);
document.getElementById("lookJudge").onclick=()=>{setMood("laugh");say("أنا الفهاماطور، سمعت كلشي 😏",560,190)};
document.getElementById("lookTable").onclick=()=>say("أتاي وقهوة وماء… الجلسة كاملة ☕",650,560);

function drawSky(t){
 const g=ctx.createLinearGradient(0,Y(0),0,Y(360));g.addColorStop(0,"#7ec8f2");g.addColorStop(1,"#dff3ff");ctx.fillStyle=g;ctx.fillRect(X(1050),Y(0),U(550),U(360));
 ctx.fillStyle="rgba(255,255,255,.92)";
 for(let i=0;i<4;i++){const cx=1150+((t*12+i*180)%520),cy=70+i*38;ell(cx,cy,62,20,"rgba(255,255,255,.92)");ell(cx+38,cy-12,44,18,"rgba(255,255,255,.92)");ell(cx-42,cy-6,38,15,"rgba(255,255,255,.92)")}
}
function zellige(x,y,w,h){const cols=["#175e63","#2a9d8f","#e8dcc0","#1d4e89","#d9a441"];for(let i=0;i<w/28;i++)for(let j=0;j<h/28;j++){rr(x+i*28,y+j*28,26,26,3,cols[(i+j*2)%5]);ell(x+i*28+13,y+j*28+13,5,5,"rgba(255,255,255,.55)")}}
function peeling(x,y,w,h,base){rr(x,y,w,h,4,base);const cols=["rgba(180,120,70,.35)","rgba(255,240,210,.5)","rgba(140,90,50,.28)"];for(let i=0;i<26;i++){const px=x+((i*97)%w),py=y+((i*61)%h);ell(px,py,18+(i%4)*12,10+(i%3)*9,cols[i%3])}}
function windowDraw(x,y,w,h,shutter="#6b3f22",open=0){
 rr(x-8,y-10,w+16,h+20,6,"#f3ead6");rr(x,y,w,h,4,"#241812");
 // iron grille
 for(let i=1;i<5;i++)line(x+i*w/5,y+6,x+i*w/5,y+h-6,"#111",4);
 for(let i=1;i<4;i++)line(x+5,y+i*h/4,x+w-5,y+i*h/4,"#111",3);
 ell(x+w/2,y+h/2,w*.22,h*.22,"rgba(217,164,65,.25)");
 const sw=w/2*(1-open*.82);
 rr(x-sw,y,sw,h,4,shutter);rr(x+w,y,sw,h,4,shutter);
 for(let i=0;i<6;i++){line(x-sw+8,y+18+i*h/6,x-8,y+18+i*h/6,"rgba(0,0,0,.35)",5);line(x+w+8,y+18+i*h/6,x+w+sw-8,y+18+i*h/6,"rgba(0,0,0,.35)",5)}
 rr(x-14,y+h+8,w+28,14,5,"#e8dcc0");
}
function plant(x,y,s=1,t=0){
 const sway=Math.sin(t*1.6+x)*4+fx.plant*10;
 poly([[x-34*s,y],[x+34*s,y],[x+24*s,y+58*s],[x-24*s,y+58*s]],"#a85424");rr(x-38*s,y-10*s,76*s,16*s,6,"#c46a32");
 zellige(x-24*s,y+18*s,48*s,28*s);
 for(let i=0;i<9;i++){const a=-2.6+i*.55;ell(x+Math.cos(a)*42*s+sway,y-38*s+Math.sin(a)*28*s,24*s,13*s,i%2?"#2e7d46":"#43a35c")}
 for(let i=0;i<5;i++)ell(x-30*s+i*16*s+sway,y-62*s+(i%2)*14*s,7*s,7*s,"#e85d8a");
}
function chair(x,y,s,col,rot=0){
 ctx.save();ctx.translate(X(x),Y(y));ctx.rotate(rot);ctx.scale(S*s,S*s);
 ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(-52,-118,104,118,28);ctx.fill();
 ctx.fillStyle="rgba(0,0,0,.18)";for(let i=0;i<3;i++){ctx.beginPath();ctx.roundRect(-38,-96+i*30,76,15,8);ctx.fill()}
 ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(-58,-8,116,24,10);ctx.fill();
 ctx.fillRect(-50,12,14,86);ctx.fillRect(36,12,14,86);ctx.fillStyle="#caa06a";ctx.beginPath();ctx.roundRect(-46,-2,92,14,7);ctx.fill();
 ctx.restore();
}
function table(x,y,s=1){ell(x,y,105*s,24*s,"#d8d8d8");ell(x,y-5*s,105*s,24*s,"#f2f2f2");line(x-62*s,y+8*s,x-78*s,y+105*s,"#333",6*s);line(x+62*s,y+8*s,x+78*s,y+105*s,"#333",6*s);line(x,y+10*s,x,y+105*s,"#333",6*s)}
function drawBackground(t){
 fit();drawSky(t);
 // distant alley / arch / shop
 peeling(1080,180,520,560,"#e8c49a");peeling(0,0,1120,760,"#efd3a8");peeling(1320,60,280,700,"#e0aa7e");
 poly([[1050,740],[1600,740],[1600,900],[760,900]],"#cbb493");
 // cobblestones perspective
 for(let r=0;r<9;r++)for(let i=0;i<12;i++){const x=760+i*76-r*18,y=742+r*20;ell(x,y,38-r*1.5,10+r,""+["#b8a88f","#a89880","#cdbc9f","#9c8c74"][(i+r)%4])}
 for(let i=0;i<40;i++)ell((i*173)%760,790+(i*37)%100,42,13,["#b8a88f","#cdbc9f","#a89880"][i%3]);
 // far arch + people + bike/motor + shop
 rr(1260,430,150,250,70,"#8a5a33");rr(1282,455,106,225,52,"#4a2f1c");
 const px=1305+Math.sin(t*.25)*28;ell(px,590,13,16,"#333");rr(px-11,604,22,58,9,"#333");ell(px+42,596,11,14,"#555");rr(px+33,608,18,50,8,"#555");
 rr(1435,470,150,190,8,"#7a4a22");rr(1450,490,120,92,5,"#ffe2a8");
 for(let i=0;i<12;i++)rr(1458+(i%4)*28,500+Math.floor(i/4)*26,20,18,3,["#c23b2e","#2e6fb7","#d9a441","#2e9e6b"][i%4]);
 if(fx.shop>0||Math.floor(t/9)%2===0)rr(1450,590,120,62,5,"rgba(255,220,140,.85)");
 // bicycle
 ctx.strokeStyle="#222";ctx.lineWidth=U(5);[1395,1455].forEach(cx=>{ctx.beginPath();ctx.arc(X(cx),Y(700),U(26),0,7);ctx.stroke()});line(1395,700,1425,650,"#222",5);line(1425,650,1455,700,"#222",5);line(1425,650,1448,642,"#222",5);
 if(fx.motor>=0){const mx=1600-fx.motor*520;ell(mx,705,34,22,"#222");ell(mx-48,722,24,24,"#111");ell(mx+48,722,24,24,"#111");rr(mx-18,650,58,42,16,"#8e2f2f");ell(mx+8,632,20,22,"#c98a5e")}
 // right buildings details
 windowDraw(1360,150,92,150,"#6b3f22",.7);windowDraw(1500,300,78,128,"#5a3418",.5);
 rr(1330,330,150,18,6,"#333");for(let i=0;i<7;i++)line(1342+i*20,348,1342+i*20,398,"#222",4); // balcony
 plant(1405,405,.75,t);plant(1535,430,.65,t);
 // satellite dishes
 for(const [dx,dy] of [[1245,205],[1335,180]]){ctx.save();ctx.translate(X(dx),Y(dy));ctx.rotate(-.5+fx.dish*.8);ctx.fillStyle="#d9dee3";ctx.beginPath();ctx.ellipse(0,0,U(48),U(20),0,0,7);ctx.fill();ctx.restore();line(dx,dy,dx+34,dy-28,"#666",4);ell(dx+36,dy-30,6,6,"#333")}
 // main left wall, zellige band, door, windows
 zellige(0,430,300,190);zellige(760,470,250,150);
 windowDraw(120,150,150,250,"#6b3f22",.25);
 // wooden door (opens on touch)
 const doorOpen=fx.door;rr(520,150,250,560,8,"#5a3418");rr(545,175,200-doorOpen*90,510,6,"#7a4a22");
 for(let i=0;i<5;i++)line(575+i*38,185,575+i*38,675,"rgba(0,0,0,.3)",5);
 ell(715-doorOpen*80,445,13,13,"#d9a441");if(doorOpen>.1)poly([[745,175],[790,210],[790,680],[745,685]],"rgba(20,10,5,.75)");
 rr(500,120,290,42,8,"#8a5a33"); // awning
 for(let i=0;i<8;i++)poly([[505+i*36,162],[523+i*36,190],[541+i*36,162]],"#a86f3d");
 // lantern (swings, toggles)
 const lx=430+Math.sin(t*1.4)*8+fx.lanternSwing*24,ly=210;
 line(360,70,lx,ly-72,"#222",5);ctx.save();ctx.translate(X(lx),Y(ly));ctx.rotate(Math.sin(t*1.4)*.08+fx.lanternSwing*.3);
 ctx.fillStyle=fx.lantern?"#d9a441":"#8a6428";ctx.beginPath();ctx.ellipse(0,0,U(42),U(66),0,0,7);ctx.fill();
 ctx.fillStyle=fx.lantern?"rgba(255,230,150,.95)":"rgba(80,60,30,.8)";ctx.beginPath();ctx.ellipse(0,4*S,U(27),U(48),0,0,7);ctx.fill();
 ctx.strokeStyle="#6b4a12";ctx.lineWidth=U(3);for(let i=-2;i<3;i++){ctx.beginPath();ctx.ellipse(i*11*S,0,U(12),U(58),0,0,7);ctx.stroke()}ctx.restore();
 if(fx.lantern)ell(lx,ly,86,86,"rgba(255,210,110,.16)");
 // vines / bougainvillea
 for(let i=0;i<42;i++){const x=330+(i*47)%760,y=35+(i*31)%170;ell(x,y,17,11,i%3?"#2e7d46":"#e85d8a")}
 plant(855,610,1.15,t);plant(1010,650,.9,t);plant(300,650,.8,t);
 // alley tables/chairs right + left foreground
 table(1120,640,.85);chair(1035,665,.9,"#19a7c9");chair(1210,660,.9,"#f2a81d");chair(1165,690,.85,"#e85d3d");
 table(1455,690,1);chair(1365,720,1.05,"#19a7c9");chair(1555,725,1.1,"#f2a81d");
 table(105,610,.95);chair(28,640,1,"#e85d3d");chair(190,625,.95,"#f2c21d");
 if(fx.chair>0)chair(1210+Math.sin(t*30)*4,660,.9,"#f2a81d",Math.sin(t*30)*.04);
 // cat asleep on red chair (left, as reference)
 chair(205,735,1.25,"#e83d3d");
 const catY=665+(fx.cat>0?-14:Math.sin(t*2.2)*2);
 ell(205,catY,72,34,"#e8913a");ell(150,catY-18,36,30,"#f0a04b");
 poly([[126,catY-42],[140,catY-68],[152,catY-40]],"#e8913a");poly([[158,catY-44],[176,catY-66],[182,catY-38]],"#e8913a");
 for(let i=0;i<4;i++)line(190+i*24,catY-28,200+i*24,catY+18,"#b85f1c",6);
 ctx.strokeStyle="#e8913a";ctx.lineWidth=U(13);ctx.beginPath();ctx.arc(X(262),Y(catY+8),U(38),.4,2.5+Math.sin(t*1.8)*.25);ctx.stroke();
 if(fx.cat>0){ell(140,catY-22,6,8,"#111");ell(162,catY-22,6,8,"#111");say("مياو… خليني نعس 😾",205,560,1800)}
 else{line(130,catY-20,148,catY-18,"#7a3b12",4);line(156,catY-20,174,catY-18,"#7a3b12",4)}
 // laundry line + clothes (wind + touch) ; gossip window near it (right of line)
 const ly2=250+Math.sin(t*1.2)*3;
 line(1040,ly2-30,1510,ly2-58,"#444",4);
 const clothes=[[1110,78,92,"#f3ead6"],[1205,72,86,"#3d7bd9"],[1295,76,90,"#e83d3d"],[1385,92,104,"#d96c8a"]];
 clothes.forEach(([cx,w,h,col],i)=>{const sway=Math.sin(t*2+i*1.4)*(7+wind*16)+fx.laundryKick*18;
  ctx.save();ctx.translate(X(cx),Y(ly2-38-i*7));ctx.rotate(sway*.012);
  ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(U(-w/2),0,U(w),U(h),U(8));ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.35)";ctx.fillRect(U(-w/2),U(h-14),U(w),U(8));
  ctx.fillStyle="#8a5a33";ctx.fillRect(U(-w/2+8),U(-10),U(8),U(16));ctx.fillRect(U(w/2-16),U(-10),U(8),U(16));ctx.restore()});
 // patterned rug hanging
 ctx.save();ctx.translate(X(1465),Y(300));ctx.rotate(Math.sin(t*1.7)*.05);ctx.fillStyle="#b8546e";ctx.beginPath();ctx.roundRect(U(-42),0,U(84),U(120),U(6));ctx.fill();ctx.fillStyle="#f5d76e";for(let i=0;i<4;i++)ctx.fillRect(U(-34),U(14+i*26),U(68),U(7));ctx.restore();
 drawGossip(t);
 drawBirds(t);
 // dust puffs
 fx.dust=fx.dust.filter(d=>performance.now()-d.at<900);
 fx.dust.forEach(d=>{const k=(performance.now()-d.at)/900;ell(d.x,d.y-k*36,16+k*30,10+k*18,`rgba(210,180,140,${.5*(1-k)})`)});
}
let gossipState={peek:0};
function drawGossip(t){
 // window near laundry line, clearly visible
 const wx=955,wy=118,ww=118,wh=168,c=t%19;
 let peek=0;if(c>11&&c<18)peek=Math.min(1,(c-11)/1.1,(18-c)/1.1);
 if(fx.womanAngry>0)peek=1;
 gossipState.peek=peek;
 windowDraw(wx,wy,ww,wh,"#6b3f22",peek);
 if(peek<=.02)return;
 const hx=wx+ww/2,hy=wy+78-(1-peek)*70;
 rr(hx-42,hy+38,84,92,26,"#7a3b6e");ell(hx,hy,44,50,"#d9a06b");
 ell(hx,hy-28,50,34,"#c23b6e");ell(hx,hy+34,46,28,"#e88ca0"); // headscarf
 const angry=fx.womanAngry>0;
 ell(hx-17,hy-2,7,angry?5:9,"#111");ell(hx+17,hy-2,7,angry?5:9,"#111");
 line(hx-28,hy-20,hx-6,hy-(angry?8:26),"#3a2412",6);line(hx+28,hy-20,hx+6,hy-(angry?8:26),"#3a2412",6);
 if(angry){ell(hx,hy+28,15,11,"#8e2f45");line(hx+38,hy+52,hx+72,hy+6,"#d9a06b",15)}
 else{ell(hx,hy+26,11,7,"#8e2f45"); // hand to ear
  ctx.strokeStyle="#d9a06b";ctx.lineWidth=U(15);ctx.beginPath();ctx.arc(X(hx+48),Y(hy+18),U(26),2.6,5.4);ctx.stroke();ell(hx+52,hy-4,15,18,"#d9a06b")}
 if(c>15.2&&c<16.9&&!angry)say("سمعت كلشي! 👀",wx+60,wy-42,1200);
}
const birds=Array.from({length:6},(_,i)=>({off:i*.55,dy:(i%3)*26-20}));
function drawBirds(t){
 const cyc=t%16;birds.forEach((b,i)=>{const lt=cyc-b.off;if(lt<0||lt>5)return;const k=lt/5,dir=Math.floor(t/16)%2?-1:1;
  const x=dir>0?-80+k*1760:1680-k*1760,y=105+b.dy+Math.sin(k*Math.PI)*-38+Math.sin(lt*3+i)*8,flap=Math.sin(t*16+i)*22;
  ell(x,y,26,11,"#24304a");ell(x+dir*24,y-3,13,11,"#8e3b2f");ell(x+dir*8,y+5,17,7,"#f3ead6");
  poly([[x,y-4],[x-dir*18,y-30-flap],[x-dir*42,y-8]],"#2c3a5c");
  poly([[x,y+2],[x-dir*14,y+24+flap*.6],[x-dir*38,y+6]],"#34466e");
  poly([[x-dir*24,y],[x-dir*58,y-12],[x-dir*52,y+2],[x-dir*58,y+14]],"#24304a")});
 // perched birds on laundry line
 if(cyc>7&&cyc<11)for(let i=0;i<3;i++){const x=1120+i*90,y=202-i*5;ell(x,y,17,12,"#34466e");ell(x+15,y-9,9,9,"#24304a");poly([[x+22,y-9],[x+34,y-5],[x+22,y-2]],"#d9a441")}
}
function drawFhamateur(t){
 const now=performance.now();if(moodUntil&&now>moodUntil)mood="idle";
 const bounce=Math.sin(Math.min(1,gavelHit)*Math.PI)*16, bob=Math.sin(t*1.6)*4-bounce;
 const cx=520,cy=520+bob;
 chair(cx,760,2.05,"#1d7fe0"); // blue plastic chair
 // legs + shoes
 rr(cx-118,690+bob,86,150,30,"#191922");rr(cx+34,690+bob,86,150,30,"#191922");
 rr(cx-92,700+bob,13,128,6,"#f5d76e");rr(cx+92,700+bob,13,128,6,"#f5d76e");
 ell(cx-82,852+bob,54,20,"#f3ead6");ell(cx+82,852+bob,54,20,"#f3ead6");
 // torso black jacket purple rim
 rr(cx-142,cy-62,284,250,58,"#20202b");rr(cx-122,cy-42,244,214,44,"#2a2a38");
 line(cx-142,cy-30,cx-118,cy+160,"#a855f7",9);line(cx+142,cy-30,cx+118,cy+160,"#ec4899",7);
 rr(cx-6,cy-52,12,228,6,"#d9a441");rr(cx-112,cy+6,224,16,8,"#7b2d8b");rr(cx-112,cy+34,224,9,5,"#f5d76e");
 // arms: right raised pinch (reference), left on table / tasbih
 ctx.strokeStyle="#20202b";ctx.lineWidth=U(58);ctx.lineCap="round";
 ctx.beginPath();ctx.moveTo(X(cx+118),Y(cy-6));ctx.quadraticCurveTo(X(cx+178),Y(cy+72),X(cx+104),Y(cy+92));ctx.stroke();
 ctx.beginPath();ctx.moveTo(X(cx-118),Y(cy-6));ctx.quadraticCurveTo(X(cx-178),Y(cy+92),X(cx-92),Y(cy+168));ctx.stroke();
 ctx.strokeStyle="#a855f7";ctx.lineWidth=U(8);ctx.beginPath();ctx.moveTo(X(cx-132),Y(cy+2));ctx.quadraticCurveTo(X(cx-178),Y(cy+92),X(cx-104),Y(cy+160));ctx.stroke();
 ell(cx+96,cy+86,34,32,"#d9a06b"); // raised hand
 line(cx+82,cy+62,cx+104,cy+44,"#d9a06b",13);line(cx+112,cy+66,cx+104,cy+44,"#d9a06b",13); // pinch fingers
 ell(cx-88,cy+176,36,30,"#d9a06b");
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2;ell(cx-88+Math.cos(a)*40,cy+228+Math.sin(a)*52,9,9,i%4?"#7a3b12":"#d9a441")} // tasbih
 // neck/head/earring
 rr(cx-28,cy-112,56,58,16,"#b97a4e");ell(cx-104,cy-176,24,36,"#d9a06b");ell(cx+104,cy-176,24,36,"#d9a06b");
 ctx.strokeStyle="#d9d9d9";ctx.lineWidth=U(5);ctx.beginPath();ctx.arc(X(cx-108),Y(cy-138),U(11),0,7);ctx.stroke();
 ell(cx,cy-188,104,118,"#e0aa72");
 // goatee + moustache
 ctx.fillStyle="#2c1e12";ctx.beginPath();ctx.ellipse(X(cx),Y(cy-96),U(58),U(48),0,0,Math.PI);ctx.fill();
 poly([[cx-30,cy-78],[cx+30,cy-78],[cx,cy-28]],"#2c1e12");ell(cx,cy-122,54,17,"#2c1e12");
 // mouth by mood
 if(mood==="laugh"||mood==="proud"){rr(cx-44,cy-118,88,36,17,"#fffdf5","#8e2f45");line(cx,cy-116,cx,cy-84,"#bbb",3)}
 else if(mood==="angry"){rr(cx-36,cy-104,72,16,8,"#fffdf5","#8e2f45")}
 else if(mood==="shocked")ell(cx,cy-102,20,26,"#8e2f45");
 else if(mood==="thinking")line(cx-28,cy-102,cx+30,cy-108,"#8e2f45",7);
 else{rr(cx-40,cy-116,80,28,14,"#fffdf5","#8e2f45");line(cx,cy-114,cx,cy-90,"#bbb",3)}
 ell(cx,cy-142,16,23,"#c98a5e");ell(cx-66,cy-128,22,13,"rgba(220,120,90,.45)");ell(cx+66,cy-128,22,13,"rgba(220,120,90,.45)");
 // purple sunglasses
 const tilt=mood==="thinking"?.06:mood==="angry"?-.04:0;
 ctx.save();ctx.translate(X(cx),Y(cy-196));ctx.rotate(tilt);ctx.scale(S,S);
 const lens=(x)=>{const g=ctx.createLinearGradient(x,-30,x+96,30);g.addColorStop(0,"#c084fc");g.addColorStop(.5,"#7b2d8b");g.addColorStop(1,"#ec4899");ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,-30,96,56,22);ctx.fill();ctx.strokeStyle="#2c0f4a";ctx.lineWidth=7;ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x+22,18);ctx.lineTo(x+52,-18);ctx.stroke()};
 lens(-108);lens(12);ctx.strokeStyle="#2c0f4a";ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(-12,-8);ctx.lineTo(12,-8);ctx.stroke();ctx.restore();
 // brows by mood
 const browY=mood==="shocked"?-252:mood==="angry"?-232:-242;
 line(cx-92,cy+browY+14,cx-24,cy+browY+(mood==="angry"?18:-4),"#2c1e12",11);
 line(cx+92,cy+browY+14,cx+24,cy+browY+(mood==="angry"?18:-4),"#2c1e12",11);
 // red fez + black tassel
 poly([[cx-82,cy-252],[cx-62,cy-382],[cx+62,cy-382],[cx+82,cy-252]],"#c1272d");
 ell(cx,cy-382,62,16,"#e03434");rr(cx-82,cy-270,164,20,9,"#8e1b20");
 ctx.strokeStyle="#111";ctx.lineWidth=U(8);ctx.beginPath();ctx.moveTo(X(cx-62),Y(cy-378));ctx.quadraticCurveTo(X(cx-112),Y(cy-330),X(cx-102),Y(cy-272));ctx.stroke();
 ell(cx-102,cy-258,13,22,"#111");
 // table in front + coffee + water (reference)
 table(700,742,1.55);
 ell(650,716,44,13,"#fff");rr(622,682,56,38,8,"#fff");ell(650,684,27,9,"#8a4a22"); // coffee
 for(let i=0;i<3;i++){const k=((t*.4+i*.33)%1);ell(638+i*12+Math.sin(t*3+i)*5,668-k*44,7+k*8,10+k*10,`rgba(255,255,255,${.55*(1-k)})`)}
 const rip=fx.water>0?Math.sin(t*18)*4:0;
 rr(742,664,52,76,7,"rgba(190,225,245,.55)");ell(768,682+rip*.2,24,7,"rgba(120,190,235,.8)");
 line(742,700+rip,794,700-rip,"rgba(255,255,255,.8)",3);
 if(fx.coffee>0)say("قهوة سخونة… والحكم أسخن ☕",700,610,1800);
}
function drawBubble(){
 if(!bubble||performance.now()>bubble.until)return;
 ctx.font=`bold ${U(30)}px system-ui,Tahoma,sans-serif`;const w=ctx.measureText(bubble.text).width/S+44;
 rr(bubble.x-w/2,bubble.y-38,w,62,28,"#fffdf5","#7a3b6e");
 poly([[bubble.x-14,bubble.y+22],[bubble.x+18,bubble.y+22],[bubble.x,bubble.y+52]],"#fffdf5");
 ctx.fillStyle="#33200a";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(bubble.text,X(bubble.x),Y(bubble.y-6));
}
// touch hotspots (design coords)
const spots=[
 ["woman",940,100,150,200],["laundry",1040,170,470,150],["cat",110,590,200,180],
 ["coffee",600,650,110,90],["water",730,650,80,100],["lantern",370,130,130,170],
 ["plant",790,520,150,170],["chair",1140,570,150,150],["door",510,140,270,560],
 ["dish",1190,150,210,100],["shop",1420,460,180,220],["fham",360,110,340,760],
 ["wall",0,430,300,220],["birds",1040,40,520,130],
];
canvas.addEventListener("pointerdown",e=>{
 fit();const dx=(e.clientX-OX)/S,dy=(e.clientY-OY)/S;
 const hit=spots.find(([,x,y,w,h])=>dx>=x&&dx<=x+w&&dy>=y&&dy<=y+h);if(!hit)return;
 const id=hit[0],now=performance.now();
 if(id==="woman"&&gossipState.peek>.15){fx.womanAngry=now+2600;say("آش كتشوف؟! سير بعد مني، بركاك! 😡",1015,70,2600);setMood("laugh")}
 else if(id==="laundry"){fx.laundryKick=1;wind=1;say("الحوايج كيرقصو مع الريح 👕",1260,150)}
 else if(id==="cat"){fx.cat=now+2200;fx.catTaps++;if(fx.catTaps>=3){say("صافي! القط هرب منك 🐱",260,520);fx.catTaps=0}}
 else if(id==="coffee"){fx.coffee=now+1800;setMood("proud")}
 else if(id==="water"){fx.water=now+1800;say("الماء كيتموج 💧",768,610)}
 else if(id==="lantern"){fx.lantern=!fx.lantern;fx.lanternSwing=1;say(fx.lantern?"الفانوس شعل ✨":"الفانوس طفا 🌙",430,110)}
 else if(id==="plant"){fx.plant=1;ell(855,540,8,8,"#43a35c");say("ورقة طاحت 🍃",855,500)}
 else if(id==="chair"){fx.chair=now+900;say("كرسي بلاستيك كيصفر 🪑",1210,540)}
 else if(id==="door"){fx.door=fx.door>.5?0:1;say(fx.door?"شكون ورا الباب؟ 👀":"تسد الباب 🚪",650,110)}
 else if(id==="dish"){fx.dish=1;say("إشارة… بيب بيب 📡",1280,130)}
 else if(id==="shop"){fx.shop=now+2200;fx.motor=0;say("الحانوت محلول، والموتور دايز 🏍️",1500,430)}
 else if(id==="fham"){setMood(["laugh","proud","thinking","shocked"][Math.floor(Math.random()*4)]);say(["حيد صبعك، أنا كنحكم 😏","ضحكتيني… زيد نقطة 😂","كنفكر فالحكم ⚖️","آش هاد الجواب؟! 😱"][Math.floor(Math.random()*4)],560,170)}
 else if(id==="birds"){say("الطيور دايزين فوق الدرب 🐦",1300,80)}
 else{fx.dust.push({x:dx,y:dy,at:now});say("غبار الدرب…",dx,dy-50,1400)}
});
const start=performance.now();
function animate(){
 requestAnimationFrame(animate);const t=(performance.now()-start)/1000,now=performance.now();
 wind=Math.max(0,wind-.008);fx.laundryKick*=.94;fx.plant*=.94;fx.lanternSwing*=.94;fx.dish*=.96;
 if(fx.cat&&now>fx.cat)fx.cat=0;if(fx.coffee&&now>fx.coffee)fx.coffee=0;if(fx.water&&now>fx.water)fx.water=0;
 if(fx.chair&&now>fx.chair)fx.chair=0;if(fx.shop&&now>fx.shop)fx.shop=0;if(fx.womanAngry&&now>fx.womanAngry)fx.womanAngry=0;
 if(fx.motor>=0){fx.motor+=.008;if(fx.motor>1)fx.motor=-1}
 gavelHit=Math.max(0,gavelHit-.025);
 ctx.clearRect(0,0,W,H);drawBackground(t);drawFhamateur(t);drawBubble();
}
animate();


/* ---------------- Game logic (server-backed) ---------------- */
const $ = id => document.getElementById(id);
let session = null;      // {code, seat, token}
let state = null;
let pollTimer = null, signalTimer = null, lastSignalId = 0;
let lastChatId = 0, lastPhase = "", spokenVerdictRound = -1;

function toast(msg) { $("toast").textContent = msg; setTimeout(() => $("toast").textContent = "", 3000); }
const MOUHAB_LINES = {
  intro: "أَهْلاً بِكُمْ فِي الْقَهْوَة! أَنَا مُهَاب، الْفَهَامَاطُور. اللِّي يْكَذَّبْ يْخَلَّصْ الْأَتَاي!",
  question: "سْمَعْ مَزْيَانْ، وَجَاوَبْ بِالصِّدْقْ… الْقَهْوَة كَامْلَة كَتْسْمَعْ!",
  verdict: "الْحُكْمْ صْدَرْ! مَا كَايْنْ لَا هْرُوبْ لَا تَبْرِيرْ!",
  objection: "اعْتِرَاضْ؟ وَاخَّا، نْقَلْبُو سِتَّة تِسْعَة!",
  final: "سَالَتْ الْجَلْسَة! الشَّهَادَة وَاجْدَة، وَالْأَتَاي عَلَى الْخَاسِرْ!",
};
let voiceOn = true;
function speak(text, lineKey) {
  // Mouhab voice lines: masculine Darija TTS written with harakat so it
  // sounds spoken, not literal translation-reading. Recorded Mouhab mp3
  // lines are NOT bundled in this repo; drop files in and play them here.
  if (!voiceOn) return;
  if (lineKey && MOUHAB_LINES[lineKey]) text = MOUHAB_LINES[lineKey];
  try {
    const u = new SpeechSynthesisUtterance(text);
    const voices = speechSynthesis.getVoices();
    const v = voices.find(v => /ar/i.test(v.lang) && /male|hamed|naayf/i.test(v.name))
      || voices.find(v => /ar/i.test(v.lang));
    if (v) u.voice = v;
    u.lang = "ar-MA"; u.pitch = 0.72; u.rate = 0.92;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch { /* voice is optional */ }
}
async function api(path, opts = {}) {
  const r = await fetch(path, {
    method: opts.method || "GET",
    headers: { "content-type": "application/json", ...(session ? { "x-player-token": session.token } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
  return data;
}
function saveSession() {
  if (session) localStorage.setItem("cafe-session", JSON.stringify(session));
}
function friendName() {
  return state?.players.find(p => p.seat !== state.me.seat)?.name || "صاحبك";
}
function render() {
  if (!state) return;
  const me = state.players.find(p => p.seat === state.me.seat);
  const friend = state.players.find(p => p.seat !== state.me.seat);
  // Bidi-safe score: LTR container, isolated names, Latin digits.
  $("scoreBox").innerHTML = "";
  const addScore = (name, val) => {
    const b = document.createElement("bdi"); b.textContent = name;
    const n = document.createElement("span"); n.dir = "ltr"; n.textContent = String(val);
    $("scoreBox").append(b, " ", n);
  };
  addScore(me?.name || "نتا", state.scores[state.me.seat]);
  $("scoreBox").append(" · ");
  addScore(friend?.name || "…", friend ? state.scores[friend.seat] : 0);
  $("roomInfo").textContent = state.code
    ? `الغرفة ${state.code} — شارك الرابط مع صاحبك: ${location.origin}/?room=${state.code}`
    : "";
  // Chat (append only new)
  for (const m of state.chat) {
    if (m.id <= lastChatId) continue;
    lastChatId = m.id;
    const d = document.createElement("div");
    d.textContent = `${m.name}: ${m.text}`;
    $("chatLog").appendChild(d);
  }
  $("chatLog").scrollTop = 1e6;

  if (state.phase === "lobby") {
    $("lobby").hidden = false; $("game").hidden = true; $("final").hidden = true;
    $("roomHint").textContent = `الغرفة ${state.code} واجدة ☕ صيفط الرابط لصاحبك يجلس جنبك: ${location.origin}/?room=${state.code}`;
    return;
  }
  $("lobby").hidden = true;
  if (state.phase === "final") {
    $("game").hidden = true; $("final").hidden = false;
    const [a, b] = state.players;
    const champ = state.winner === "tie"
      ? "تعادل! بجوجكم أبطال القهوة 🤝"
      : `بطل القهوة: ${state.players.find(p => p.seat === state.winner)?.name}`;
    $("certificate").textContent =
      `☕ محكمة القهوة — Betweenatna Café\n${champ}\nالنتيجة: ${a?.name} ${state.scores[0]} · ${b?.name} ${state.scores[1]}\nبتوقيع الفهاماطور ⚖️`;
    if (lastPhase !== "final") { gavelHit = 1; setMood("proud",6000); speak("", "final"); }
    lastPhase = state.phase;
    return;
  }
  $("final").hidden = true; $("game").hidden = false;
  $("roundLabel").textContent = `الجولة ${state.round + 1} / ${state.totalRounds}`;
  $("question").textContent = state.question;
  if (lastPhase !== "playing" && state.phase === "playing") speak("", "question");
  // Quick-answer chips
  const chipsBox = $("chips"); chipsBox.innerHTML = "";
  for (const chip of state.chips || []) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = chip;
    b.disabled = state.phase !== "playing" || state.submitted.includes(state.me.seat);
    b.onclick = () => { $("answer").value = chip; $("answer").focus(); };
    chipsBox.appendChild(b);
  }
  $("skipBtn").hidden = !state.canSkip;
  const submitted = state.submitted.includes(state.me.seat);
  const friendSubmitted = friend ? state.submitted.includes(friend.seat) : false;
  if (state.phase === "playing") {
    $("verdict").hidden = true; $("nextBtn").hidden = true; $("objectBtn").disabled = true;
    $("answer").disabled = submitted;
    if (submitted && document.activeElement !== $("answer")) $("answer").value = state.myAnswer || $("answer").value;
    $("submitBtn").disabled = submitted;
    $("submitBtn").textContent = submitted
      ? (state.judging ? "الفهاماطور كيحكم… ⚖️" : `تسجّل جوابك — كنتسنّاو ${friendName()} 👀`)
      : "صيفط الجواب";
    if (friendSubmitted && !submitted) toast(`${friendName()} جاوب، دورك نتا 👀`);
  }
  if (state.phase === "verdict" && state.verdict) {
    const v = state.verdict;
    $("answer").disabled = true; $("submitBtn").disabled = true;
    $("verdict").hidden = false;
    const mine = v.scores[state.me.seat], his = v.scores[1 - state.me.seat];
    const winner = mine > his ? me?.name : mine < his ? friendName() : "تعادل";
    let text = `⚖️ حكم الفهاماطور:\n${v.roast}\n` +
      `${v.names[0]}: «${v.answers[0]}» (${v.scores[0]}/10)\n` +
      `${v.names[1]}: «${v.answers[1]}» (${v.scores[1]}/10)\nالرابح فهاد الجولة: ${winner}`;
    if (v.objection) {
      text += v.objection.accepted
        ? `\n🔄 الاعتراض تقبل! قلبنا 6-9.`
        : `\n🔄 الاعتراض ترفض! الفهاماطور ما كيتبدّلش رأيو بالساهل.`;
    }
    $("verdict").textContent = text;
    $("objectBtn").disabled = state.objectionsUsed.includes(state.me.seat);
    $("nextBtn").hidden = false;
    const iReady = (state.ready || []).includes(state.me.seat);
    const otherReady = friend ? (state.ready || []).includes(friend.seat) || friend.isDemo : false;
    $("nextBtn").disabled = iReady && !otherReady;
    $("nextBtn").textContent = iReady && !otherReady
      ? `واحد واجد — كنتسنّاو ${friendName()} يكون واجد 👀`
      : state.round === state.totalRounds - 1 ? "شوف الشهادة 🏆" : "أنا واجد، الجولة الجاية ←";
    if (spokenVerdictRound !== state.round) {
      spokenVerdictRound = state.round; gavelHit = 1; setMood(mine>his?"laugh":mine<his?"angry":"thinking",6000);
      speak("", "verdict"); setTimeout(() => speak(`${v.names[0]} خدا ${v.scores[0]}، و${v.names[1]} خدا ${v.scores[1]}.`), 1800);
    }
  }
  lastPhase = state.phase;
}
async function refresh() {
  if (!session) return;
  try { state = await api(`/api/rooms/${session.code}/state`); render(); }
  catch (e) { /* transient; next poll retries */ }
}
function startPolling() {
  clearInterval(pollTimer); clearInterval(signalTimer);
  pollTimer = setInterval(refresh, 1500);
  signalTimer = setInterval(pollSignals, 1200);
  refresh();
}
async function enterRoom(data) {
  session = { code: data.code, seat: data.seat, token: data.token };
  saveSession();
  history.replaceState(null, "", `/?room=${data.code}`);
  lastChatId = 0; $("chatLog").innerHTML = "";
  startPolling();
  toast(`دخلتي للغرفة ${data.code} ☕`); speak("", "intro");
}
$("soloBtn").onclick = async () => {
  try { enterRoom(await api("/api/rooms", { method: "POST", body: { name: $("playerName").value, solo: true } })); }
  catch (e) { toast(e.message); }
};
$("roomBtn").onclick = async () => {
  try { enterRoom(await api("/api/rooms", { method: "POST", body: { name: $("playerName").value, solo: false } })); }
  catch (e) { toast(e.message); }
};
$("joinBtn").onclick = async () => {
  const code = $("roomCode").value.trim().toUpperCase();
  if (code.length < 4) { toast("دخّل كود صحيح"); return; }
  try { enterRoom(await api(`/api/rooms/${code}/join`, { method: "POST", body: { name: $("playerName").value } })); }
  catch (e) { toast(e.message); }
};
$("copyLinkBtn").onclick = async () => {
  if (!session) { toast("صاوب غرفة أولاً"); return; }
  const link = `${location.origin}/?room=${session.code}`;
  try { await navigator.clipboard.writeText(link); toast("تنسخ الرابط ✅ صيفطو لصاحبك"); }
  catch { toast(link); }
};
$("submitBtn").onclick = async () => {
  const text = $("answer").value.trim();
  if (text.length < 3) { toast("كتب جواب بصح، الفهاماطور كيتسنّى 👀"); return; }
  $("submitBtn").disabled = true;
  try { state = await api(`/api/rooms/${session.code}/answer`, { method: "POST", body: { text } }); render(); }
  catch (e) { toast(e.message); $("submitBtn").disabled = false; }
};
$("objectBtn").onclick = async () => {
  try { speak("", "objection"); setMood("shocked",4000); state = await api(`/api/rooms/${session.code}/object`, { method: "POST", body: {} }); gavelHit = 1; render(); }
  catch (e) { toast(e.message); }
};
$("nextBtn").onclick = async () => {
  try {
    state = await api(`/api/rooms/${session.code}/next`, { method: "POST", body: {} });
    if (state.phase === "playing") $("answer").value = "";
    render();
  } catch (e) { toast(e.message); }
};
$("skipBtn").onclick = async () => {
  try { state = await api(`/api/rooms/${session.code}/skip`, { method: "POST", body: {} }); $("answer").value = ""; render(); }
  catch (e) { toast(e.message); }
};
$("againBtn").onclick = () => $("soloBtn").click();
async function sendChat() {
  const text = $("chatInput").value.trim();
  if (!text) return;
  if (!session) { toast("دخل لغرفة أولاً"); return; }
  $("chatInput").value = "";
  try { state = await api(`/api/rooms/${session.code}/chat`, { method: "POST", body: { text } }); render(); }
  catch (e) { toast(e.message); }
}
$("chatBtn").onclick = sendChat;
$("chatInput").addEventListener("keydown", e => { if (e.key === "Enter") sendChat(); });

/* ---------------- Voice call (WebRTC, signalling via API) ---------------- */
let pc = null, micStream = null, remoteAudio = null, makingOffer = false;
async function sendSignal(type, payload) {
  if (!session) return;
  await api(`/api/rooms/${session.code}/signal`, { method: "POST", body: { type, payload } }).catch(() => {});
}
async function ensurePeer() {
  if (pc) return pc;
  const { iceServers, turn } = await api("/api/ice");
  pc = new RTCPeerConnection({ iceServers });
  pc.onicecandidate = e => { if (e.candidate) sendSignal("ice", e.candidate.toJSON()); };
  pc.ontrack = e => {
    if (!remoteAudio) { remoteAudio = new Audio(); remoteAudio.autoplay = true; }
    remoteAudio.srcObject = e.streams[0];
    toast(`متصل صوتياً مع ${friendName()} 🎙️`);
  };
  pc.onconnectionstatechange = () => {
    if (["failed", "disconnected"].includes(pc.connectionState)) {
      toast(turn ? "المكالمة تقطعات، عاود جرّب" : "المكالمة ما وصلاتش — الشبكة يمكن تحتاج TURN (شوف README)");
    }
  };
  if (micStream) micStream.getTracks().forEach(t => pc.addTrack(t, micStream));
  return pc;
}
async function pollSignals() {
  if (!session) return;
  let data;
  try { data = await api(`/api/rooms/${session.code}/signals?since=${lastSignalId}`); }
  catch { return; }
  for (const sig of data.signals) {
    lastSignalId = Math.max(lastSignalId, sig.id);
    try {
      const peer = await ensurePeer();
      if (sig.type === "offer") {
        await peer.setRemoteDescription(sig.payload);
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        await sendSignal("answer", peer.localDescription.toJSON());
      } else if (sig.type === "answer") {
        await peer.setRemoteDescription(sig.payload);
      } else if (sig.type === "ice") {
        await peer.addIceCandidate(sig.payload).catch(() => {});
      } else if (sig.type === "bye") {
        toast(`${friendName()} قطع المكالمة`);
      }
    } catch { /* stale signal */ }
  }
}
$("voiceBtn").onclick = async () => {
  if (!session) { toast("دخل لغرفة أولاً"); return; }
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop()); micStream = null;
    if (pc) { pc.close(); pc = null; }
    sendSignal("bye", null);
    $("voiceBtn").textContent = "🎙️ مكالمة"; toast("تقطعات المكالمة");
    return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch { toast("ما قدرناش نشغّلو الميكرو 🎙️"); return; }
  $("voiceBtn").textContent = "🔇 قطع المكالمة";
  const peer = await ensurePeer();
  micStream.getTracks().forEach(t => {
    if (!peer.getSenders().some(s => s.track === t)) peer.addTrack(t, micStream);
  });
  // Host (seat 0) initiates the offer; friend answers via signalling.
  if (session.seat === 0 && !makingOffer) {
    makingOffer = true;
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    await sendSignal("offer", peer.localDescription.toJSON());
    makingOffer = false;
    toast("كنعيّط لصاحبك… خاصو حتى هو يضغط مكالمة 🎙️");
  } else {
    toast("الميكرو خدام — كنتسنّاو صاحبك يعيّط 🎙️");
  }
};

/* Restore session / invite link */
(function init() {
  const params = new URLSearchParams(location.search);
  const room = params.get("room");
  if (room) $("roomCode").value = room.toUpperCase();
  try {
    const saved = JSON.parse(localStorage.getItem("cafe-session") || "null");
    if (saved && (!room || saved.code === room.toUpperCase())) {
      session = saved;
      startPolling();
    }
  } catch { /* fresh start */ }
})();
