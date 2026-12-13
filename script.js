"use strict";
var $=function(id){return document.getElementById(id);};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
var canvas=$("stage"),ctx=null;
try{ctx=canvas.getContext("2d");}catch(e){ctx=null;}
var currentFeatures=null;
function loadProfiles(){try{return JSON.parse(localStorage.getItem("tousi043_profiles")||"[]");}catch(e){return[];}}
function saveProfiles(p){try{localStorage.setItem("tousi043_profiles",JSON.stringify(p));}catch(e){}}
/* --- pure heuristic core (also unit-testable) --- */
function isSkinLike(r,g,b){
 /* classic RGB skin-colour rule of thumb; crude and lighting-sensitive */
 return r>95&&g>40&&b>20&&r>g&&r>b&&(r-b)>15&&(r-g)>10&&Math.abs(r-g)>15;
}
function analyzePixels(data,w,h){
 var n=w*h,skin=0,sum=0,sumSq=0,rSum=0,gSum=0,bSum=0;
 var minX=w,minY=h,maxX=-1,maxY=-1,dark=0;
 for(var i=0;i<n;i++){
  var r=data[i*4],g=data[i*4+1],b=data[i*4+2];
  var lum=0.299*r+0.587*g+0.114*b;
  sum+=lum;sumSq+=lum*lum;rSum+=r;gSum+=g;bSum+=b;
  if(lum<60)dark++;
  if(isSkinLike(r,g,b)){skin++;
   var x=i%w,y=Math.floor(i/w);
   if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}
 }
 var mean=sum/n,variance=Math.max(0,sumSq/n-mean*mean);
 var skinPct=n?skin/n*100:0;
 var box=(maxX>=0)?{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1}:null;
 var boxAreaPct=box?(box.w*box.h)/n*100:0;
 var features=[
  skinPct/100,
  mean/255,
  Math.sqrt(variance)/128,
  (rSum/n)/255,(gSum/n)/255,(bSum/n)/255,
  boxAreaPct/100,
  dark/n
 ];
 return{skinPct:skinPct,brightness:mean,contrast:Math.sqrt(variance),
  avgRGB:[Math.round(rSum/n),Math.round(gSum/n),Math.round(bSum/n)],
  darkPct:dark/n*100,box:box,boxAreaPct:boxAreaPct,features:features};
}
function cosine(a,b){
 var dot=0,na=0,nb=0;
 for(var i=0;i<a.length;i++){dot+=a[i]*b[i];na+=a[i]*a[i];nb+=b[i]*b[i];}
 return (na&&nb)?dot/(Math.sqrt(na)*Math.sqrt(nb)):0;
}
function syntheticFace(skin,dark,bg){
 /* build a pixel buffer with a face-like ellipse + two dark eyes, no canvas needed */
 var w=160,h=160,data=new Uint8ClampedArray(w*h*4);
 for(var y=0;y<h;y++)for(var x=0;x<w;x++){
  var i=(y*w+x)*4,c=bg;
  var dx=(x-80)/52,dy=(y-82)/64;
  if(dx*dx+dy*dy<=1)c=skin;
  function eye(ex,ey){var exx=x-ex,eyy=y-ey;return exx*exx+eyy*eyy<36;}
  if(eye(60,70)||eye(100,70))c=dark;
  if(y>112&&y<118&&x>62&&x<98)c=dark;
  data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];data[i+3]=255;
 }
 return{data:data,w:w,h:h};
}
function paintBuffer(buf){
 if(!ctx)return;
 var img;
 try{img=ctx.createImageData(buf.w,buf.h);}catch(e){return;}
 if(!img||!img.data||!img.data.set)return;
 img.data.set(buf.data);
 var tmp=document.createElement("canvas");tmp.width=buf.w;tmp.height=buf.h;
 try{tmp.getContext("2d").putImageData(img,0,0);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(tmp,0,0,canvas.width,canvas.height);}catch(e){}
}
function showReadout(res,source){
 currentFeatures=res.features;
 var verdict=res.skinPct<2?"Almost no skin-tone-like pixels found — the heuristic sees no face-like region.":
  res.skinPct>70?"Mostly skin-tone-like pixels — likely a close-up or a plain skin-coloured background; the heuristic cannot tell.":
  "A skin-tone-like region was found. That is a colour statistic, not a detected face.";
 $("readout").innerHTML=
  '<p class="hint">Source: '+esc(source)+' · heuristic only</p>'+
  '<div class="kv"><span>Skin-tone-like pixels</span><b>'+res.skinPct.toFixed(1)+'%</b></div>'+
  '<div class="meter"><div style="width:'+Math.min(100,res.skinPct)+'%"></div></div>'+
  '<div class="kv"><span>Mean brightness</span><b>'+res.brightness.toFixed(0)+' / 255</b></div>'+
  '<div class="kv"><span>Contrast (luminance SD)</span><b>'+res.contrast.toFixed(0)+'</b></div>'+
  '<div class="kv"><span>Average colour</span><b>rgb('+res.avgRGB.join(", ")+')</b></div>'+
  '<div class="kv"><span>Dark pixels (eyes/hair/shadow?)</span><b>'+res.darkPct.toFixed(1)+'%</b></div>'+
  '<div class="kv"><span>Skin-region bounding box</span><b>'+(res.box?res.box.w+"×"+res.box.h+" px ("+res.boxAreaPct.toFixed(0)+"% of frame)":"none")+'</b></div>'+
  '<p class="hint">'+verdict+'</p>';
}
function analyzeCanvas(){
 $("imgErr").textContent="";
 if(!ctx){$("imgErr").textContent="Canvas is not available in this browser, so pixel analysis cannot run. The synthetic samples still work.";return null;}
 var img;
 try{img=ctx.getImageData(0,0,canvas.width,canvas.height);}
 catch(e){$("imgErr").textContent="Could not read canvas pixels: "+e.message;return null;}
 var res=analyzePixels(img.data,canvas.width,canvas.height);
 showReadout(res,"canvas drawing / uploaded image");
 if(res.box){ctx.strokeStyle="#c0392b";ctx.lineWidth=3;
  ctx.strokeRect(res.box.x,res.box.y,res.box.w,res.box.h);}
 return res;
}
function renderProfiles(){
 var p=loadProfiles();
 $("profiles").innerHTML=p.length?p.map(function(x,i){
  return '<div class="profile"><b>'+esc(x.name)+'</b> <span class="hint">enrolled '+esc(x.at)+' · feature vector only, no image</span>'+
  '<div class="row"><button data-compare="'+i+'">Compare with current</button>'+
  '<button data-del-p="'+i+'">Delete</button></div></div>';}).join("")
  :'<div class="empty">No enrolled profiles yet. Analyse an image, name it, and enrol.</div>';
 Array.prototype.forEach.call(document.querySelectorAll("[data-del-p]"),function(b){
  b.addEventListener("click",function(){var arr=loadProfiles();arr.splice(+b.getAttribute("data-del-p"),1);
   saveProfiles(arr);renderProfiles();$("compareOut").innerHTML="";});});
 Array.prototype.forEach.call(document.querySelectorAll("[data-compare]"),function(b){
  b.addEventListener("click",function(){compareWith(+b.getAttribute("data-compare"));});});
}
function compareWith(i){
 var p=loadProfiles()[i];
 if(!p)return;
 if(!currentFeatures){$("compareOut").innerHTML='<p class="err">Analyse an image first, then compare.</p>';return;}
 var sim=cosine(currentFeatures,p.features);
 var pct=Math.max(0,Math.min(100,sim*100));
 $("compareOut").innerHTML='<div class="kv"><span>Heuristic similarity vs '+esc(p.name)+'</span><b>'+pct.toFixed(1)+'%</b></div>'+
  '<div class="meter"><div style="width:'+pct+'%"></div></div>'+
  '<p class="hint">Cosine similarity of 8 crude colour/brightness statistics. High scores happen for any similarly lit, similarly coloured image — this does <strong>not</strong> identify a person.</p>';
 return sim;
}
/* drawing */
var drawing=false;
function pos(e){var r=canvas.getBoundingClientRect();
 var cx=(e.touches?e.touches[0].clientX:e.clientX),cy=(e.touches?e.touches[0].clientY:e.clientY);
 return{x:(cx-r.left)*canvas.width/r.width,y:(cy-r.top)*canvas.height/r.height};}
if(ctx){
 ctx.fillStyle="#e9e6dd";ctx.fillRect(0,0,canvas.width,canvas.height);
 canvas.addEventListener("mousedown",function(e){drawing=true;var p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y);});
 canvas.addEventListener("mousemove",function(e){if(!drawing)return;var p=pos(e);
  ctx.strokeStyle=$("brush").value;ctx.lineWidth=16;ctx.lineCap="round";ctx.lineTo(p.x,p.y);ctx.stroke();});
 ["mouseup","mouseleave"].forEach(function(ev){canvas.addEventListener(ev,function(){drawing=false;});});
}
$("clearCanvas").addEventListener("click",function(){
 if(ctx){ctx.fillStyle="#e9e6dd";ctx.fillRect(0,0,canvas.width,canvas.height);}
 currentFeatures=null;
 $("readout").innerHTML='<div class="empty">Canvas cleared. Draw or load a sample, then analyse.</div>';
});
function loadSample(kind){
 var buf=kind==="A"?syntheticFace([224,172,105],[40,32,28],[233,230,221])
                   :syntheticFace([141,85,36],[25,20,18],[210,222,235]);
 paintBuffer(buf);
 showReadout(analyzePixels(buf.data,buf.w,buf.h),"synthetic sample face "+kind+" (drawn shapes, not a person)");
}
$("sampleA").addEventListener("click",function(){loadSample("A");});
$("sampleB").addEventListener("click",function(){loadSample("B");});
$("analyzeBtn").addEventListener("click",analyzeCanvas);
$("upload").addEventListener("change",function(){
 var f=$("upload").files&&$("upload").files[0];
 $("imgErr").textContent="";
 if(!f)return;
 if(f.type.indexOf("image/")!==0){$("imgErr").textContent="That file is not an image.";return;}
 var url=URL.createObjectURL(f),img=new Image();
 img.onload=function(){
  if(ctx){ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(img,0,0,canvas.width,canvas.height);}
  URL.revokeObjectURL(url);analyzeCanvas();
 };
 img.onerror=function(){$("imgErr").textContent="Could not load that image file.";URL.revokeObjectURL(url);};
 img.src=url;
});
$("enrolBtn").addEventListener("click",function(){
 var name=$("profileName").value.trim();
 $("enrolErr").textContent="";$("enrolOk").textContent="";
 if(!currentFeatures){$("enrolErr").textContent="Analyse an image first — there are no features to enrol.";return;}
 if(!name){$("enrolErr").textContent="Give the profile a name.";return;}
 var p=loadProfiles();
 if(p.some(function(x){return x.name.toLowerCase()===name.toLowerCase();})){
  $("enrolErr").textContent="A profile with that name already exists.";return;}
 p.push({name:name,features:currentFeatures,at:new Date().toLocaleDateString()});
 saveProfiles(p);renderProfiles();
 $("profileName").value="";
 $("enrolOk").textContent="Enrolled '"+name+"' (feature vector only, stored locally).";
});
renderProfiles();
window.App043={analyzePixels:analyzePixels,cosine:cosine,syntheticFace:syntheticFace,
 loadSample:loadSample,compareWith:compareWith,loadProfiles:loadProfiles,
 current:function(){return currentFeatures;}};
