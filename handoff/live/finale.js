(async () => {
 const stage=document.querySelector('.tk-announcement .tk-reel');
 const canvas=stage.querySelector('canvas');
 const ctx=canvas.getContext('2d');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const narrow=matchMedia('(max-width:700px)');
 // Reuse the cover's cutouts and their optical centres.
 const images=await Promise.all([
   [.504,.484,1.04],[.505,.491,1],[.507,.496,1.06],
   [.504,.499,1.07],[.504,.499,1.07],[.504,.498,1]
 ].map(async ([u,v,scale],i)=>{
   const image=new Image();
   image.src=document.getElementById('tk-s'+(i+1)).getAttribute('href');
   await image.decode();
   return {image,u,v,scale};
 }));
 const photos=[];
 const mix=document.createElement('canvas');
 const blend=mix.getContext('2d');
 // Resample once near the displayed size to avoid flickering rice grains on
 // subpixel moves. Reuse these textures through the whole animation.
 function preparePhotos(){
   const width=Math.min(320,Math.max(48,16*Math.ceil((narrow.matches?104:122)*canvas.width/W/16)));
   if(mix.width===width&&photos.length)return;
   mix.width=mix.height=width;
   photos.length=0;
   for(const {image,u,v,scale} of images){
     const sprite=document.createElement('canvas');
     sprite.width=sprite.height=width;
     const g=sprite.getContext('2d');
     g.imageSmoothingQuality='high';
     const size=width*300/320*scale;
     g.drawImage(image,width/2-u*size,width/2-v*size,size,size);
     photos.push(sprite);
   }
 }
 function photo(a,b,f){
   if(f<=0||a===b)return photos[a];
   if(f>=1)return photos[b];
   blend.globalCompositeOperation='copy';
   blend.globalAlpha=1-f;blend.drawImage(photos[a],0,0);
   blend.globalCompositeOperation='lighter';
   blend.globalAlpha=f;blend.drawImage(photos[b],0,0);
   return mix;
 }

 // Original demo/forms.ts presets, in projected grid coordinates [col-row, col+row, photo].
 const symbols={"koi":[[0,-6,3],[2,-6,3],[-1,-5,3],[1,-5,3],[3,-5,3],[9,-5,3],[-4,-4,2],[-2,-4,2],[0,-4,0],[2,-4,0],[8,-4,3],[10,-4,0],[-5,-3,2],[-3,-3,0],[-1,-3,0],[1,-3,1],[3,-3,0],[7,-3,0],[9,-3,0],[-8,-2,2],[-6,-2,2],[-4,-2,2],[-2,-2,0],[0,-2,1],[2,-2,1],[4,-2,0],[6,-2,3],[8,-2,0],[-9,-1,2],[-7,-1,2],[-5,-1,3],[-3,-1,0],[-1,-1,0],[1,-1,1],[3,-1,1],[5,-1,0],[7,-1,3],[-10,0,2],[-8,0,2],[-6,0,5],[-4,0,5],[-2,0,0],[0,0,1],[2,0,1],[4,0,0],[6,0,3],[-9,1,2],[-7,1,2],[-5,1,5],[-3,1,5],[-1,1,0],[1,1,1],[3,1,1],[5,1,0],[7,1,3],[-8,2,2],[-6,2,2],[-4,2,0],[-2,2,5],[0,2,1],[2,2,1],[4,2,0],[6,2,3],[8,2,0],[-5,3,2],[-3,3,0],[-1,3,0],[1,3,1],[3,3,0],[7,3,0],[9,3,0],[-4,4,2],[-2,4,2],[0,4,2],[2,4,2],[8,4,3],[10,4,0],[-1,5,3],[1,5,3],[9,5,3],[-4,6,3],[-2,6,3]],"spiral":[[0,-8,4],[1,-7,4],[2,-6,4],[3,-5,4],[4,-4,4],[5,-3,4],[6,-2,4],[7,-1,4],[8,0,4],[7,1,5],[6,2,5],[5,3,5],[4,4,5],[3,5,5],[2,6,5],[1,7,5],[0,8,5],[-1,7,2],[-2,6,2],[-3,5,2],[-4,4,2],[-5,3,2],[-6,2,2],[-7,1,2],[-8,0,0],[-7,-1,0],[-6,-2,0],[-5,-3,0],[-4,-4,0],[-3,-5,0],[-2,-6,1],[-1,-5,1],[0,-4,1],[1,-3,1],[2,-2,1],[3,-1,3],[4,0,3],[3,1,3],[2,2,3],[1,3,0],[0,4,0],[-1,3,0],[-2,2,1],[-3,1,1],[-4,0,1],[-3,-1,1],[-2,-2,1],[-1,-1,1],[0,0,1]],"sakura":[[-2,-7,1],[2,-7,1],[-3,-6,1],[-1,-6,1],[1,-6,1],[3,-6,1],[-2,-5,1],[0,-5,1],[2,-5,1],[-1,-4,1],[1,-4,1],[-6,-3,1],[-2,-3,1],[0,-3,1],[2,-3,1],[6,-3,1],[-7,-2,1],[-5,-2,1],[-3,-2,1],[-1,-2,1],[1,-2,1],[3,-2,1],[5,-2,1],[7,-2,1],[-6,-1,1],[-4,-1,1],[-2,-1,1],[0,-1,0],[2,-1,1],[4,-1,1],[6,-1,1],[-7,0,1],[-5,0,1],[-3,0,1],[-1,0,0],[1,0,0],[3,0,0],[5,0,1],[7,0,1],[-6,1,1],[-4,1,1],[-2,1,0],[0,1,0],[2,1,0],[4,1,1],[6,1,1],[-3,2,1],[-1,2,0],[1,2,0],[3,2,1],[-4,3,1],[-2,3,1],[0,3,1],[2,3,1],[4,3,1],[-5,4,1],[-3,4,1],[-1,4,1],[1,4,1],[3,4,1],[5,4,1],[-6,5,1],[-4,5,1],[-2,5,1],[2,5,1],[4,5,1],[6,5,1],[-5,6,1],[-3,6,1],[-1,6,1],[1,6,1],[3,6,1],[5,6,1],[-4,7,1],[4,7,1]],"heart":[[-4,-5,1],[-2,-5,1],[2,-5,1],[4,-5,1],[-5,-4,1],[-3,-4,1],[3,-4,1],[5,-4,1],[-6,-3,1],[-4,-3,0],[-2,-3,1],[2,-3,1],[4,-3,0],[6,-3,1],[-5,-2,1],[-3,-2,0],[-1,-2,1],[1,-2,1],[3,-2,0],[5,-2,1],[-6,-1,1],[-4,-1,0],[-2,-1,0],[0,-1,0],[2,-1,0],[4,-1,0],[6,-1,1],[-5,0,1],[-3,0,0],[-1,0,0],[1,0,0],[3,0,0],[5,0,1],[-4,1,1],[-2,1,0],[0,1,0],[2,1,0],[4,1,1],[-3,2,1],[-1,2,0],[1,2,0],[3,2,1],[-2,3,1],[0,3,0],[2,3,1],[-1,4,1],[1,4,1],[0,5,1]],"torii":[[-8,-8,3],[8,-8,3],[-7,-7,3],[-5,-7,3],[-3,-7,3],[-1,-7,3],[1,-7,3],[3,-7,3],[5,-7,3],[7,-7,3],[-6,-6,3],[-4,-6,3],[-2,-6,3],[0,-6,3],[2,-6,3],[4,-6,3],[6,-6,3],[-5,-5,0],[-3,-5,0],[-1,-5,0],[1,-5,0],[3,-5,0],[5,-5,0],[-4,-4,0],[0,-4,3],[4,-4,0],[-5,-3,0],[-3,-3,0],[3,-3,0],[5,-3,0],[-4,-2,0],[0,-2,3],[4,-2,0],[-7,-1,0],[-5,-1,0],[-3,-1,0],[-1,-1,0],[1,-1,0],[3,-1,0],[5,-1,0],[7,-1,0],[-6,0,0],[-4,0,0],[-2,0,0],[0,0,0],[2,0,0],[4,0,0],[6,0,0],[-5,1,0],[-3,1,0],[3,1,0],[5,1,0],[-4,2,0],[4,2,0],[-5,3,0],[-3,3,0],[3,3,0],[5,3,0],[-4,4,0],[4,4,0],[-5,5,0],[-3,5,0],[3,5,0],[5,5,0],[-4,6,0],[4,6,0],[-5,7,3],[-3,7,3],[3,7,3],[5,7,3],[-4,8,3],[4,8,3]]};
 const lerp=(a,b,n)=>a+(b-a)*n;
 // Invert the CSS time coordinate once, rather than solving each curve per roll per frame.
 function curve(x1,y1,x2,y2){
   const bezier=(t,a,b)=>3*t*(1-t)*((1-t)*a+t*b)+t*t*t;
   const samples=new Float64Array(513);
   for(let i=1;i<512;i++){
     let lo=0,hi=1;
     for(let j=0;j<18;j++){
       const t=(lo+hi)/2;
       if(bezier(t,x1,x2)<i/512)lo=t;else hi=t;
     }
     samples[i]=bezier((lo+hi)/2,y1,y2);
   }
   samples[512]=1;
   return n=>{
     if(n<=0)return 0;
     if(n>=1)return 1;
     const x=n*512,i=Math.floor(x);
     return lerp(samples[i],samples[i+1],x-i);
   };
 }
 // The same acceleration and recovery as the cover's burst and reply.
 const rise=curve(.23,1,.32,1),fall=curve(.77,0,.45,1);
 const shift=curve(.31,0,.22,1),settle=curve(.77,0,.175,1);
 const exchange=curve(.42,0,.58,1);

 // Pair nearby cells first. Extra pieces tuck into (or spring out of) a nearby roll.
 function routes(from,to){
   if(from.length>to.length)return routes(to,from).map(({a,b,extras})=>({a:b,b:a,extras}));
   const cost=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
   const targets=to.slice();
   for(let i=0;i<from.length;i++){
     let k=i;
     for(let j=i+1;j<to.length;j++)if(cost(from[i],targets[j])<cost(from[i],targets[k]))k=j;
     [targets[i],targets[k]]=[targets[k],targets[i]];
   }
   for(let pass=0;pass<10;pass++){
     let changed=false;
     for(let i=0;i<from.length;i++)for(let j=i+1;j<from.length;j++){
       const a=from[i],b=from[j],u=targets[i],v=targets[j];
       if(cost(a,v)+cost(b,u)<cost(a,u)+cost(b,v)-.01){
         targets[i]=v;targets[j]=u;changed=true;
       }
     }
     if(!changed)break;
   }
   // Keep each extra attached to the nearest retained cell on the denser side.
   // Reversing the route preserves that link, including the lead roll's clock.
   const pairs=from.map((a,i)=>({a,b:targets[i],extras:[]}));
   for(const extra of targets.slice(from.length)){
     const pair=pairs.reduce((u,v)=>cost(extra,u.b)<cost(extra,v.b)?u:v);
     pair.extras.push(extra);
   }
   return pairs;
 }
 // Broad, nested bands of the original photographs.
 const salmon=0,roe=1,rice=2,nori=3;
 function filling(name,col,row,type){
   if(name==='koi'){
     if(col===-7&&row===-1)return nori;
     const arc=col+.12*row*row;
     return arc<-4?rice:arc<1?roe:salmon;
   }
   if(name==='sakura')return type===salmon?salmon:Math.hypot(col,row)>6.6?rice:roe;
   if(name==='heart')return row+.62*Math.abs(col)<1.6?roe:salmon;
   return type;
 }
 let W,H,poses,moves,track;
 // Integer grid turns in projected coordinates [column - row, column + row].
 const turns=[[-8,1],[-4,5],[0,1],[-5,-4],[-3,-6],[2,-1],[4,-3],[8,1],[3,6],[0,3],[-3,6],[-8,1]];
 const startLength=23,bites=4,stride=5,stepMs=108,poseHold=268;
 const run=stride*stepMs,period=run+160;
 const swallow=delay=>rise(delay/80)-shift((delay-85)/155);
 function snakeTrack(small){
   const step=small?42:70,depth=small?0.99:0.56;
   const points=[];
   let [x,y]=turns[0];
   const push=()=>points.push({x:W/2+x*step,y:H*.51+y*step*depth,step});
   push();
   for(const [endX,endY] of turns.slice(1)){
     const dx=Math.sign(endX-x),dy=Math.sign(endY-y);
     for(let count=Math.abs(endX-x);count>0;count--){
       x+=dx;y+=dy;
       push();
     }
   }
   return points;
 }
 // Two vertical hops. Land one step before the head reaches this cell.
 function bounceFood(p,elapsed,span){
   const phase=2*elapsed/(span-stepMs);
   if(phase>=2)return;
   const t=phase%1;
   const up=rise((t-.14)/.34),down=fall((t-.55)/.33);
   const press=shift(t/.14)-up+down-rise((t-.88)/.12);
   p.y+=p.step*(.065*press-(phase<1?.90:1.04)*(up-down));
   p.sx=1+.06*press;
   p.sy=1-.10*press;
 }
 function onTrack(at,index,type,scale){
   const i=Math.floor(at),p=track[i],q=track[i+1]||p;
   return {...p,x:lerp(p.x,q.x,at-i),y:lerp(p.y,q.y,at-i),index,type,size:p.step*scale};
 }
 function snake(age){
   const t=Math.max(0,age-poseHold);
   const leg=Math.min(bites-1,Math.floor(t/period));
   const local=t-leg*period;
   const progress=Math.min(stride,local/stepMs);
   const whole=Math.floor(progress),f=progress-whole;
   // Hold on each cell, then move exactly one cell on the same beat.
   const advance=shift((f-.32)/.68);
   const head=startLength-1+leg*stride+whole+advance;
   const growing=progress===stride||(whole===stride-1&&advance>0);
   const length=startLength+leg+Number(growing);
   const body=[];
   for(let i=0;i<length;i++){
     // Keep the last cell occupied as the head advances onto the food.
     const at=growing&&i===length-1?(leg+1)*(stride-1):head-i;
     const type=i===0?nori:i<8?salmon:i<15?roe:rice;
     const p=onTrack(at,i,type,i===0?1.20:1-.2*shift((i-16)/7));
     // Let the bite pulse travel through the body without shifting the cells.
     const since=local-run-i*12;
     const pop=swallow(since)+(leg>0?swallow(since+period):0);
     p.size*=1+.12*pop;
     body.push(p);
   }
   const eaten=leg+Number(progress===stride);
   if(eaten<bites){
     const target=startLength-1+(eaten+1)*stride;
     const elapsed=eaten===0?age:t-eaten*period+160;
     const bite=whole===stride-1?advance:0;
     const snack=onTrack(target,length,salmon,1.04-.22*bite);
     bounceFood(snack,elapsed,eaten===0?poseHold+run:period);
     snack.alpha=eaten===0?1:rise(elapsed/100);
     body.push(snack);
   }
   return body;
 }
 function layout(){
   const small=narrow.matches;
   W=small?800:1440;H=small?760:648;
   preparePhotos();
   track=snakeTrack(small);
   function shape(name,step,depth,offset=0){
     return symbols[name].map(([col,row,type],index)=>({
       x:W/2+offset+col*step,y:H*.51+row*depth*step,step,depth,
       size:step*(name==='koi'?(small?1.13:1.07):name==='torii'?1.04:1),
       type:filling(name,col,row,type),index,col,row
     }));
   }
   poses=[
     shape('koi',small?34:51,small?1:.79,small?12:18),
     snake(cuts[2]-cuts[1]-990),
     shape('torii',small?43:51,small?.79:.60),
     shape('sakura',small?46:49,small?.77:.69),
     shape('heart',small?56:67,small?.78:.70)
   ];
   moves=poses.map((pose,i)=>routes(pose,i===0?snake(0):poses[(i+1)%poses.length]));
 }
 // Local 800 ms jump. Hold both axes for 100 ms before dropping into place.
 function jump(t){
   const ready=shift(t/100);
   const up=rise((t-100)/200),down=fall((t-400)/200);
   const back=rise((t-600)/100),rest=settle((t-700)/100);
   const push=ready-up,touch=down-back,rebound=back-rest;
   const high=up-down;
   return {
     travel:.94*shift((t-100)/200)+.06*down,
     swap:exchange((t-100)/100),
     sx:1+.06*push+.045*touch-.025*rebound,
     sy:1-.1*(push+touch)+.045*rebound,
     press:.065*(push+touch)-.14*rebound,
     high
   };
 }
 function order(phase,a){
   if(phase===0)return (10-a.col)/20;
   if(phase===1)return a.index/(poses[1].length-1);
   if(phase===2)return (8-a.row)/16;
   if(phase===3)return Math.hypot(a.col,a.row)/8.1;
   return Math.abs(a.col)/6;
 }
 // Every solo gesture resolves into the exact grid before the next take-off.
 function gesture(phase,age,a,p){
   if(phase===0){
     const tail=shift((a.col-2)/8);
     const t=age-100*(10-a.col)/20;
     const flick=-.17*shift(t/150)+1.17*rise((t-150)/250)
       -1.70*settle((t-400)/300)+.96*shift((t-700)/250)-.26*shift((t-950)/350);
     p.y-=a.step*(.10+tail*.95)*flick;
     p.x-=a.step*.18*flick;
     p.tilt-=tail*.15*flick;
   }else if(phase===2){
     // A beat travels up the pillars. The two ends of the lintel tip up together.
     const roof=a.row<=-5;
     const t=age-(roof?390+Math.abs(a.col)*19:(8-a.row)*29);
     const ready=shift(t/100),up=rise((t-100)/200),down=fall((t-400)/200);
     const air=up-down,press=ready-up+down-rise((t-600)/100);
     const tip=roof?Math.abs(a.col)/8:0;
     p.y+=a.step*(.055*press-(roof?.34+.45*tip*tip:.30)*air);
     p.sx+=.045*press;p.sy-=.08*press;
     p.tilt-=Math.sign(a.col)*tip*.11*air;
   }else if(phase===3){
     const distance=Math.hypot(a.col,a.row);
     const t=age-distance*41;
     const open=-.035*shift(t/140)+.118*rise((t-140)/300)-.083*shift((t-520)/320);
     p.x+=a.col*a.step*open;
     p.y+=a.row*a.step*a.depth*open;
     p.tilt+=Math.sign(a.col)*open;
   }else{
     const beat=(t,length)=>rise(t/(length*.4))-shift((t-length*.4)/(length*.6));
     const pulse=.042*(beat(age-100,300)+.64*beat(age-450,320));
     p.x+=(a.x-W/2)*pulse;
     p.y+=(a.y-H*.51)*pulse;
     p.size*=1+pulse;
   }
 }
 // The final beat has a longer rest before the credits.
 // Stretch the entire beat equally, including the stagger and the last rest.
 const tempo=1.08;
 const cuts=[0,2450,7000,9400,11930,14750];
 const duration=cuts.at(-1)*tempo;
 const restStart=(cuts.at(-2)+770)*tempo,restEnd=(cuts.at(-1)-990)*tempo;
 function draw(t){
   t/=tempo;
   const phase=cuts.findIndex(end=>end>t)-1;
   const age=t-cuts[phase];
   const until=cuts[phase+1]-t;
   const handoff=990-until;
   ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
   ctx.clearRect(0,0,W,H);
   if(phase===1&&handoff<0){
     // Tail first throughout a turn, even when the head moves up the page.
     paint(snake(age).map(p=>({sx:1,sy:1,...p,ground:snakeDepth(p),img:p.type,f:0,tilt:0})));
     return;
   }
   const growing=poses[phase].length<poses[(phase+1)%poses.length].length;
   const frame=[];
   for(const {a,b,extras} of moves[phase]){
     const rank=order(phase,a),time=handoff-150*rank;
     const {travel,swap,sx,sy,press,high}=jump(time);
     const size=lerp(a.size,b.size,travel);
     const x=lerp(a.x,b.x,travel),ground=lerp(a.y,b.y,travel);
     const height=(1.32-rank*.32)*size;
     const elevated=y=>y-high*Math.min(height,Math.max(0,y-1.15*size))+press*size;
     const lead={x,y:elevated(ground),ground,size,sx,sy,
       tilt:high*Math.max(-.16,Math.min(.16,(b.x-a.x)*.0016)),
       img:a.type,next:b.type,f:swap};
     // Match the drawing order at both ends of the snake's solo.
     if(phase===0)lead.ground=lerp(a.y,snakeDepth(b),travel);
     if(phase===1)lead.ground=lerp(snakeDepth(a),b.y,travel);
     if(handoff<0)gesture(phase,age,a,lead);
     frame.push(lead);
     // An extra starts/ends inside its moving partner. At the join its photo,
     // centre and angle coincide with the partner and it is fully behind it.
     const apart=growing?shift((time-100)/200):1-shift((time-100)/200);
     if(!apart)continue;
     const anchor=growing?b:a;
     for(const extra of extras){
       const dx=(extra.x-anchor.x)*apart,dy=(extra.y-anchor.y)*apart;
       const roll={x:x+dx,y:elevated(ground+dy),ground:lead.ground+dy,size:size*(.9+.1*apart),sx,sy,
         tilt:lead.tilt,img:growing?a.type:extra.type,next:growing?extra.type:b.type,f:swap};
       if(handoff<0){
         roll.tilt=0;
         gesture(phase,age,extra,roll);
       }
       // Bring the depth plane underneath the lead while their images coincide.
       if(apart<1)roll.ground=lerp(lead.ground-.01,roll.ground,shift((apart-.16)/.84));
       frame.push(roll);
     }
   }
   paint(frame);
 }
 function snakeDepth(p){
   return H*(1-p.index/(startLength+bites));
 }
 function paint(frame){
   // Depth belongs to the grid, so a lifted roll never jumps behind the row above it.
   for(const p of frame.sort((a,b)=>a.ground-b.ground||a.x-b.x)){
     const r=p.size*320/300;
     ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.tilt);ctx.scale(p.sx,p.sy);
     if(p.alpha!=null)ctx.globalAlpha=p.alpha;
     ctx.drawImage(photo(p.img,p.next,p.f),-r,-r,2*r,2*r);
     ctx.restore();
   }
 }
 // Keep the beat independent of scrolling and sleep through the held poses.
 let elapsed=0,epoch=null,raf,timer;
 const time=()=>epoch===null?elapsed:(elapsed+performance.now()-epoch)%duration;
 function tick(){
   const t=time();
   draw(t);
   const until=t>=restStart&&t<restEnd?restEnd:t;
   if(until>t)timer=setTimeout(()=>{raf=requestAnimationFrame(tick)},until-t);
   else raf=requestAnimationFrame(tick);
 }
 function sync(){
   cancelAnimationFrame(raf);clearTimeout(timer);
   elapsed=time();epoch=null;
   if(reduce.matches){draw(restStart);return}
   if(!stage.classList.contains('tk-running')){draw(elapsed);return}
   epoch=performance.now();tick();
 }
 function resize(){
   const density=Math.min(2,devicePixelRatio||1);
   canvas.width=Math.round(stage.clientWidth*density);
   canvas.height=Math.round(stage.clientHeight*density);
   layout();
   sync();
 }
 new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['class']});
 new ResizeObserver(resize).observe(stage);
 reduce.addEventListener('change',sync);
 resize();
})();
