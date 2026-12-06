// @ts-nocheck — procedural canvas geometry from the supplied woven-glass button.
export function createWovenRenderer() {
const pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],clamp(t)));
 const norm=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const profiles=Array.from({length:5},(_,index)=>({index,angle:-108+index*36,length:[190,180,196,182,187][index],spread:[36,40,37,40,36][index],width:[47,45,50,48,46][index],twist:.25+index*.13}));
 function shape(ctx,roundness){
  // The same eight cubic segments continuously change from capsule to circle.
  // Vertical expansion is applied by the caller so the material moves with it.
  const idle=[
   [-116,-53,-67,-53,-35,-53,0,-53],
   [0,-53,35,-53,67,-53,116,-53],
   [116,-53,148,-53,170,-29,170,0],
   [170,0,170,29,148,53,116,53],
   [116,53,67,53,35,53,0,53],
   [0,53,-35,53,-67,53,-116,53],
   [-116,53,-148,53,-170,29,-170,0],
   [-170,0,-170,-29,-148,-53,-116,-53]
  ];
  const handle=4/3*Math.tan(pi/16),rx=108,ry=53;
  ctx.beginPath();
  idle.forEach((segment,i)=>{
   const a=(-135+i*45)*pi/180,b=a+pi/4;
   const circle=[rx*Math.cos(a),ry*Math.sin(a),rx*(Math.cos(a)-handle*Math.sin(a)),ry*(Math.sin(a)+handle*Math.cos(a)),rx*(Math.cos(b)+handle*Math.sin(b)),ry*(Math.sin(b)-handle*Math.cos(b)),rx*Math.cos(b),ry*Math.sin(b)];
   const points=segment.map((value,k)=>mix(value,circle[k],roundness));
   if(i===0)ctx.moveTo(points[0],points[1]);ctx.bezierCurveTo(...points.slice(2));
  });ctx.closePath();
 }
 function ellipseGlow(ctx,x,y,rx,ry,stops){
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);stops.forEach(s=>g.addColorStop(...s));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,pi*2);ctx.fill();ctx.restore();
 }
 function capsule(ctx,pinch,alpha){
  if(alpha<=0)return;ctx.save();ctx.globalAlpha=alpha;
  shape(ctx,pinch);const base=ctx.createLinearGradient(0,-54,0,54);
  [[0,'#f86e71'],[.12,'#f4161b'],[.36,'#d11015'],[.68,'#bb0c11'],[.88,'#d21c20'],[1,'#f86266']].forEach(s=>base.addColorStop(...s));
  ctx.fillStyle=base;ctx.fill();ctx.save();shape(ctx,pinch);ctx.clip();ctx.scale(1-pinch*.3,1);
  ellipseGlow(ctx,-64,10,128,74,[[0,'rgba(156,7,11,.76)'],[.53,'rgba(172,8,12,.41)'],[1,'rgba(197,9,14,0)']]);
  ellipseGlow(ctx,104,23,115,88,[[0,'rgba(161,8,11,.59)'],[.5,'rgba(187,9,13,.2)'],[1,'rgba(187,9,13,0)']]);
  ellipseGlow(ctx,83,-53,130,65,[[0,'rgba(251,180,182,.95)'],[.27,'rgba(248,105,109,.72)'],[.63,'rgba(245,51,56,.16)'],[1,'rgba(245,51,56,0)']]);
  ellipseGlow(ctx,-143,-29,49,51,[[0,'rgba(248,113,116,.63)'],[.45,'rgba(236,11,17,.27)'],[1,'rgba(236,11,17,0)']]);
  ellipseGlow(ctx,0,64,175,30,[[0,'rgba(248,99,103,.81)'],[.6,'rgba(244,23,28,.17)'],[1,'rgba(244,23,28,0)']]);
  ctx.save();
  ctx.globalCompositeOperation='screen';
  [[-128,-33,43,16],[118,-37,39,13],[-110,40,43,10],[123,37,34,14]].forEach(([x,y,rx,ry])=>ellipseGlow(ctx,x,y,rx,ry,[[0,'rgba(252,193,195,.94)'],[.36,'rgba(248,108,111,.52)'],[1,'rgba(248,108,111,0)']]));
  ctx.restore();
  ctx.restore();
  const edge=ctx.createLinearGradient(0,-54,0,54);[[0,'#fa8c8e'],[.2,'#f6353a'],[.6,'#ca0a0e'],[1,'#f75e62']].forEach(s=>edge.addColorStop(...s));ctx.strokeStyle=edge;ctx.lineWidth=2;shape(ctx,pinch);ctx.stroke();
  ctx.save();ctx.scale(.982,.947);shape(ctx,pinch);const inner=ctx.createLinearGradient(0,-54,0,54);inner.addColorStop(0,'rgba(252,201,202,.65)');inner.addColorStop(.34,'rgba(250,148,150,.03)');inner.addColorStop(.84,'rgba(246,58,62,.01)');inner.addColorStop(1,'rgba(247,90,94,.7)');ctx.strokeStyle=inner;ctx.lineWidth=1;ctx.stroke();ctx.restore();
  ctx.restore();
 }
 function ribbon(profile,turn,open,gather=1){
  const index=profile.index+(turn?5:0),theta=(profile.angle+turn)*pi/180,cs=Math.cos(theta),sn=Math.sin(theta);
  const R=profile.length,S=profile.spread,N=32,M=6,grid=[];
  const angle=turn?1.02:-.62;
  const axis=norm([Math.cos(angle)*.83,Math.sin(angle)*.83,turn?.59:.36]);
  const beltLatitude=Math.asin([-.68,-.34,0,.34,.68][profile.index]);
  const U=norm(cross(axis,[0,1,0])),V=cross(axis,U);
  function rotate(point){const [x,y,z]=point,c=Math.cos(-.55),s=Math.sin(-.55),xx=x*c-y*s,yy=x*s+y*c;return [xx,yy*Math.cos(.24)-z*Math.sin(.24),yy*Math.sin(.24)+z*Math.cos(.24)]}
  for(let i=0;i<=N;i++){
   const t=i/N,a=pi*t,sa=Math.sin(a),radius=R*Math.pow(sa,.94),y=S*Math.sin(2*a)*Math.pow(sa,.35)+R*.23*sa*sa;
   const center=[radius,y,48*sa+32*Math.sin(2*a)*sa+(profile.index%2?15:-8)*sa];
   const dt=.0001,ta=Math.max(.00001,t-dt),tb=Math.min(.99999,t+dt);
   const X=t=>R*Math.pow(Math.sin(pi*t),.94),Y=t=>S*Math.sin(2*pi*t)*Math.pow(Math.sin(pi*t),.35)+R*.23*Math.sin(pi*t)**2;
   const tangent=norm([X(tb)-X(ta),Y(tb)-Y(ta),0]),twist=a*1.3+profile.twist;
   const width=profile.width*Math.pow(sa,.52),row=[];
   const orbit=t*2*pi+index*.24,r=100+2*Math.sin(orbit*4+index);
   const onRing=U.map((value,k)=>value*Math.cos(orbit)+V[k]*Math.sin(orbit));
   for(let j=0;j<=M;j++){
    const u=j/M*2-1,latitude=beltLatitude+u*13.5/r;
    let closed=rotate(onRing.map((value,k)=>(r+5*(1-u*u))*(value*Math.cos(latitude)+axis[k]*Math.sin(latitude))));
    if(gather<1){
     const delay=(profile.index%3)*.035,q=clamp((gather-delay)/(1-delay));
     const travel=q*q*(3-2*q),lift=Math.sin(pi*travel);
     const flat=[closed[0]*1.65,closed[1]*.5,closed[2]*.52];
     const moving=closed.map((value,k)=>mix(flat[k],value,travel));
     // Every strip peels outward, makes half a turn, then settles into its belt.
     const bulge=1+lift*(.22+.19*Math.sin(orbit+index)**2);
     const angle=(turn?-1:1)*pi*(1-travel),ca=Math.cos(angle),sa=Math.sin(angle);
     const x=moving[0]*bulge,y=moving[1]*bulge,z=moving[2]+lift*22*Math.sin(orbit*2+index);
     const tilt=lift*.45,yy=y*Math.cos(tilt)-z*Math.sin(tilt),zz=y*Math.sin(tilt)+z*Math.cos(tilt);
     closed=[x*ca-yy*sa,x*sa+yy*ca,zz];
    }
    const x=center[0]-tangent[1]*u*width*Math.cos(twist),yy=center[1]+tangent[0]*u*width*Math.cos(twist),z=center[2]+u*width*Math.sin(twist)+8*Math.pow(1-u*u,1.15)*sa;
    const px=x*cs-yy*sn,py=x*sn+yy*cs;
    const opened=[px,py*Math.cos(.15)-z*Math.sin(.15),py*Math.sin(.15)+z*Math.cos(.15)];
    const blended=closed.map((value,k)=>mix(value,opened[k],open)),length=Math.hypot(...blended)||1,targetLength=mix(Math.hypot(...closed),Math.hypot(...opened),open);
    row.push(blended.map(value=>value*targetLength/length));
   }grid.push(row);
  }
  const faces=[];
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){
   const v=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]];
   const a=v[1].map((x,k)=>x-v[0][k]),b=v[3].map((x,k)=>x-v[0][k]),normal=norm(cross(a,b));
   const mid=v[0].map((_,k)=>v.reduce((s,p)=>s+p[k],0)/4);
   const facing=Math.abs(normal[2]);let n=normal;if(n[2]<0)n=n.map(x=>-x);
   const reflection=[2*n[2]*n[0],2*n[2]*n[1],2*n[2]*n[2]-1];
   const sky=mix(Math.exp(-Math.pow((reflection[1]+.42)/.29,2)),Math.exp(-Math.pow((reflection[1]+.38)/.24,6)),open);
   const narrow=mix(Math.exp(-Math.pow((reflection[0]-.55)/.13,2)),Math.exp(-Math.pow((reflection[0]-.42)/.2,4)),open)*Math.exp(-Math.pow((reflection[1]+.1)/.75,2));
   const rim=Math.pow(1-facing,3);
   let color=blend([124,12,22],[220,38,38],.3+.3*Math.sin(i/N*pi*2+profile.twist));
   if(normal[2]<0)color=blend(color,[251,101,105],.28);
   color=blend(color,[255,225,218],Math.min(.95,sky*.95+narrow*.9+rim*.7));
   const alpha=1;
   faces.push({v,z:mid[2],color:`rgba(${color.map(x=>Math.round(x)).join(',')},${alpha.toFixed(3)})`});
  }
  return {faces};
 }
 // Rasterize the supplied ribbon geometry at navigation-button resolution.
 const frames = new Map();
 function petals(ctx, open, alpha, gather=1) {
   const unfold = Math.round(open*30), wrap = Math.round(gather*24);
   const key = unfold+':'+wrap;
   let tile = frames.get(key);
   if (!tile) {
     tile = document.createElement('canvas');
     tile.width = tile.height = 220;
     const brush = tile.getContext('2d');
     brush.translate(110,110);
     brush.scale(.48,.48);
     const faces = profiles.flatMap(profile => [0,180].flatMap(
       turn => ribbon(profile,turn,unfold/30,wrap/24).faces
     )).sort((a,b) => a.z-b.z);
     for (const face of faces) {
       brush.beginPath();
       face.v.forEach(([x,y,z],i) => {
         const p = 680/(680-z);
         if (i===0) brush.moveTo(x*p,y*p);
         else brush.lineTo(x*p,y*p);
       });
       brush.closePath();
       brush.fillStyle = brush.strokeStyle = face.color;
       brush.lineWidth = .8;
       brush.fill();
       brush.stroke();
     }
     frames.set(key,tile);
   }
   ctx.save();
   ctx.globalAlpha=alpha;
   ctx.drawImage(tile,-110/.48,-110/.48,220/.48,220/.48);
   ctx.restore();
 }
 function gathering(ctx,progress,alpha){petals(ctx,0,alpha,progress)}
 function draw(ctx,state={},w=800,h=620){
  const {collapse=0,open=0,press=0,alpha=1}=state;
  ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);ctx.scale(w/800,w/800);
  ellipseGlow(ctx,0,100,150+open*20,42,[[0,'rgba(223,35,39,.23)'],[.53,'rgba(235,50,54,.1)'],[1,'rgba(235,50,54,0)']]);
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const skin=1-smooth((collapse-.08)/.34),weave=smooth(collapse/.22);
  // The capsule stays elongated while the strips lift away from it.
  ctx.save();ctx.scale(1-collapse*.12,1);capsule(ctx,0,skin);ctx.restore();
  if(collapse>0){
   ctx.save();const pressScale=1-press*.085;ctx.scale(pressScale,pressScale);
   if(collapse<.9999)gathering(ctx,collapse,weave*alpha);
   else petals(ctx,open,alpha);
   ctx.restore();
  }
  if(open>.2)ellipseGlow(ctx,0,0,28,28,[[0,`rgba(235,235,235,${Math.min(1,open*1.1)*alpha})`],[.4,`rgba(251,175,177,${open*.25*alpha})`],[1,'rgba(250,148,151,0)']]);
  ctx.restore();
 }
 return {draw};
}
