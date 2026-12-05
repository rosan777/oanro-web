
export function mount(root, signal) {
const h=document.querySelector('#hero-headline'),phrases=[...h.children],buttons=[...document.querySelectorAll('button[data-finish]')],reduce=matchMedia('(prefers-reduced-motion:reduce)');
let index=0,timer,animations=[];
function schedule(){
 clearTimeout(timer);
 if(!reduce.matches&&!document.hidden&&!h.matches(':hover,:focus'))timer=setTimeout(()=>show((index+1)%phrases.length),2800+phrases[index].childElementCount*210)
}
function show(i){
 // Read the word positions first, then change the page, so the browser lays the page out once.
 const words=reduce.matches?[]:[...phrases[i].children],tops=words.map(w=>w.offsetTop),rows=[...new Set(tops)];
 animations.forEach(a=>a.cancel());animations=[];index=i;
 phrases.forEach((p,j)=>p.setAttribute('aria-hidden',i!==j));
 if(!reduce.matches){
 words.forEach((w,k)=>{
 const delay=rows.indexOf(tops[k])*110;
 animations.push(w.animate([{opacity:0,transform:'translateY(.22em)'},{opacity:1,transform:'none'}],{duration:290,delay,fill:'backwards',easing:'cubic-bezier(.2,.75,.3,1)'}));
 if(h.dataset.finish)animations.push(w.animate([{backgroundPosition:'var(--start,0 0)'},{backgroundPosition:'var(--end,4px 0)'}],{duration:950,delay,fill:'both',easing:'ease-out'}))
 })
 }schedule()
}
if(buttons.length){
 function pick(n){h.dataset.finish=n;buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.finish===n));show(index)}
 const mode=new URL(location.href).searchParams.get('finish');pick(buttons.some(b=>b.dataset.finish===mode)?mode:'1');
 buttons.forEach(b=>b.onclick=()=>pick(b.dataset.finish));document.querySelector('#again').onclick=()=>show(index)
}else{
 // The first line already comes in with the page (native.css), so it is not played a second time
 // when this script starts. The rotation starts from here.
 index=0;schedule()
}
for(const ev of ['focus','blur','mouseenter','mouseleave'])h.addEventListener(ev,schedule);
document.addEventListener('visibilitychange',schedule,{signal});reduce.addEventListener('change',()=>show(0),{signal});signal.addEventListener('abort',()=>{clearTimeout(timer);animations.forEach(a=>a.cancel())},{once:true})

}
