const $=s=>document.querySelector(s), pet=$('#pet'), tray=$('#tray'), modal=$('dialog'), bunny=pet.innerHTML
const defaults=()=>({name:'Mochi',art:{},size:100,values:[54,48,81,66],bond:0,time:Date.now(),sleep:false})
let p=defaults(),mode=0,stage=0,timer,pose='Idle',draft,drag=false,last=0
try{p=JSON.parse(localStorage.cozykin)||p}catch{}
const actions=['🍙 Feed','🚿 Shower','💕 Pet','🌙 Sleep'],poses=['Idle','Happy','Eating','Bath','Sleeping']
function save(){
 try{localStorage.cozykin=JSON.stringify(p);return true}catch{return false}
}
function tick(){
 let n=Date.now(),m=Math.max(0,(n-p.time)/60000)
 p.time=n
 p.values=p.values.map((v,i)=>Math.min(100,Math.max(0,v+m*[-.32,-.21,-.19,p.sleep?180:-.27][i])))
 render()
}
function render(){
 $('#stats').innerHTML=['Food','Clean','Joy','Energy'].map((a,i)=>a+' '+Math.round(p.values[i])+'<i><em style="background:'+['#ef9860','#61b8ca','#ea8299','#a89ae4'][i]+';width:'+p.values[i]+'%"></em></i>').map(x=>'<div>'+x+'</div>').join('')
 $('#who').textContent=p.name
 $('#bond').textContent='♥ Bond Lv. '+(1+Math.floor(p.bond/10))+' · '+p.bond%10+'/10'
}
function show(k){
 pose=k
 let src=p.art[k]||p.art.Idle
 if(src){let img=new Image();img.src=src;img.draggable=false;pet.replaceChildren(img)}
 else pet.innerHTML=bunny
 pet.style.height=.52*p.size+'%'
 $('#room').classList.toggle('sleep',p.sleep)
}
function say(s){$('#speech').textContent=s}
function particles(icon,rain=false){
 for(let i=0;i<10;i++){
 let a=document.createElement('span')
 a.textContent=icon;a.style.left=25+Math.random()*45+'%';a.style.top=(rain?18:50)+Math.random()*22+'%'
 if(rain)a.style.animationName='rain'
 a.style.animationDelay=Math.random()*.35+'s'
 $('#fx').append(a);setTimeout(()=>a.remove(),1500)
 }
}
function care(i,n,icon,msg,k='Happy'){
 p.values[i]=Math.min(100,p.values[i]+n);p.bond++;render();show(k);say(msg);particles(icon)
 pet.animate([{translate:'0 0'},{translate:'0 -15px'},{translate:'0 0'}],{duration:380})
 clearTimeout(timer);timer=setTimeout(()=>{show(mode===1?'Bath':'Idle');hint()},1800)
 if(!save())say('Storage full • session only')
}
function buttons(el,items,fn){
 el.replaceChildren()
 items.forEach((x,i)=>{let b=document.createElement('button'),[icon,label]=x.split(' ');b.innerHTML='<span>'+icon+'</span>'+label;b.onclick=()=>fn(i);el.append(b)})
}
function hint(){
 say(p.sleep?'Sweet dreams… 💤':mode===1?['Rub me with soap!','Rinse the bubbles!','Towel time!'][stage]:mode===2?'Stroke or tap me ♡':p.values[0]<35?'Time for a snack?':p.values[1]<35?'Can I have a shower?':p.values[3]<35?'Feeling sleepy…':'What’s on the menu?')
}
function choose(i){
 clearTimeout(timer);tick();stage=0
 if(i===3&&p.sleep)i=0
 mode=i;p.sleep=i===3
 buttons($('nav'),actions.map((a,j)=>j===3&&p.sleep?'☀️ Wake':a),choose)
 $('nav').children[i].className='active'
 show(p.sleep?'Sleeping':i===1?'Bath':'Idle');hint()
 if(i===0)buttons(tray,['🍓 Berry','🍙 Rice','🥕 Carrot','🥛 Milk','🍰 Cake'],j=>{
 if(p.values[0]>99)return say('I’m full, thank you!')
 let food=['🍓','🍙','🥕','🥛','🍰'][j]
 p.values[1]=Math.max(0,p.values[1]-4)
 care(0,[12,30,15,10,20][j],food,['So juicy!','Yum, rice!','Crunch crunch!','Gulp!','Save me a slice!'][j],'Eating')
 })
 if(i===1)bath()
 if(i===2)tray.textContent='Swipe gently over your character to earn hearts.'
 if(i===3)tray.textContent='Resting restores energy. Tap Wake to get up.'
 save()
}
function bath(){
 buttons(tray,['🧼 Soap','🚿 Rinse','🧺 Dry'],i=>{if(i===stage)wash();else hint()})
 tray.children[stage].className='active'
}
function wash(){
 clearTimeout(timer)
 if(stage===0)particles('🫧')
 if(stage===1)particles('💧',true)
 stage=(stage+1)%3;bath()
 if(stage===0)care(1,55,'✨','Fresh and fluffy!')
 else hint()
}
function stroke(){
 if(p.sleep){particles('💤');return}
 if(mode===1){wash();return}
 care(2,8,'💕','That feels nice!')
}
pet.onpointerdown=e=>{drag=true;last=Date.now();pet.setPointerCapture(e.pointerId);stroke()}
pet.onpointermove=e=>{if(drag&&mode!==1&&Date.now()-last>360){stroke();last=Date.now()}}
pet.onpointerup=pet.onpointercancel=()=>drag=false
pet.onclick=e=>{if(!e.detail)stroke()}
document.addEventListener('dblclick',e=>e.preventDefault())
$('#edit').onclick=()=>{
 draft={...p.art};$('#nickname').value=p.name;$('#size').value=p.size;$('#error').textContent=''
 $('#files').innerHTML=poses.map(k=>'<label>'+k+(draft[k]?' ✓':'')+'<input type=file accept="image/png,image/jpeg,image/webp"></label>').join('')
 modal.showModal()
}
$('#reset').onclick=()=>{draft={};$('#nickname').value='Mochi';$('#size').value=100;$('#files').querySelectorAll('input').forEach(a=>a.value='');$('#error').textContent='Bunny selected. Save to apply.'}
$('#cancel').onclick=()=>modal.close()
$('form').onsubmit=async e=>{
 e.preventDefault()
 let art={...draft},files=Array.from($('#files').querySelectorAll('input'),f=>f.files[0])
 if(files[0])art={}
 try{
 for(let i=0;i<files.length;i++)if(files[i]){
 let im=await createImageBitmap(files[i]),c=document.createElement('canvas'),scale=Math.min(1,900/Math.max(im.width,im.height))
 c.width=Math.max(1,im.width*scale);c.height=Math.max(1,im.height*scale)
 c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close()
 art[poses[i]]=c.toDataURL('image/webp',.93)
 }
 if(!modal.open)return
 if(!art.Idle&&Object.keys(art).length)throw Error('Choose an Idle image first.')
 let old=p
 p={...p,art,name:$('#nickname').value.trim()||'Mochi',size:+$('#size').value}
 if(!save()){p=old;throw Error('Could not save. Try smaller images or allow browser storage.')}
 modal.close();choose(mode===3?0:mode)
 }catch(err){$('#error').textContent=err.message}
}
let asleep=p.sleep; p.sleep=false;if(asleep){p.sleep=true;tick();p.sleep=false}
choose(asleep?3:0)
setInterval(tick,1000)
window.onpagehide=()=>{tick();save()}
