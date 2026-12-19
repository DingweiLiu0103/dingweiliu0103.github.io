'use strict';
const $ = selector => document.querySelector(selector);
const root = document.documentElement;
function sectionEdge() {
  const header = $('.masthead');
  return (getComputedStyle(header).position==='sticky' ? header.offsetHeight : 0) + 36;
}
// The section anchors are always visible, even on a compact screen.
const links = [...document.querySelectorAll('#site-nav a')];
function active(){
  const bottom = window.scrollY + innerHeight >= root.scrollHeight - 2;
  const target = links.find(link=>link.hash===location.hash);
  const edge = sectionEdge();
  const current = window.scrollY < 5 ? links[0] :
    bottom ? (target && $(target.hash).getBoundingClientRect().top >= edge-44 ? target : links.at(-1)) :
    links.filter(a=>$(a.hash).getBoundingClientRect().top<=edge).at(-1);
  for(const a of links) {
    if(a===current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll',active,{passive:true});
addEventListener('resize',active);
addEventListener('hashchange',active);
active();

// Interpolate two cubic paths for each family of strands. All geometry stays local.
const wave=$('#wave');
function svg(type,attrs,parent=wave){
  const el=document.createElementNS('http://www.w3.org/2000/svg',type);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  parent.append(el);
  return el;
}
function ribbon(start,end,steps,width,alpha,dots=false) {
  const g=svg('g',{stroke:'url(#curve)','stroke-width':width,fill:'none','stroke-linecap':'round'});
  for(let i=0;i<=steps;i++){
    const t=i/steps;
    const pts=start.map((v,j)=>+(v*(1-t)+end[j]*t).toFixed(2));
    const d='M'+pts.slice(0,2).join(' ')+' C'+pts.slice(2).join(' ');
    const path=svg('path',{d,opacity:alpha*(.93-.42*t)},g);
    if(dots)path.setAttribute('stroke-dasharray','0.1 5');
  }
}
ribbon([-20,350, 158,405,211,58,393,175, 512,250,605,438,915,160],
       [-20,260, 175,456,220,38,424,128, 640,223,664,513,915,226],22,1.5,.32,true);
ribbon([-20,275, 127,14,261,351,468,348, 609,346,719,45,913,155],
       [-20,323, 144,133,240,427,481,389, 630,366,692,236,913,247],24,.85,.28);
ribbon([-20,352, 172,335,176,65,332,187, 508,323,556,462,925,97],
       [-20,419, 169,451,244,318,383,282, 583,229,681,-53,925,163],55,1.22,.91);
ribbon([-20,341, 191,127,277,421,469,267, 603,160,665,2,925,164],
       [-20,362, 179,70,287,486,483,330, 670,183,685,78,925,200],29,1.06,.69);
ribbon([-20,380, 176,493,253,173,440,319, 582,430,758,429,918,288],
       [-20,399, 173,550,276,247,460,354, 563,407,734,514,918,373],23,1.55,.5,true);

const viewer=$('#viewer');
function display(caption,src,desc) {
  $('#caption').textContent=caption;
  $('#citation').hidden=!!src;
  $('.media').hidden=!src;
  $('#note').hidden=!src;
  if(src) {
    $('#zoom').setAttribute('aria-pressed','false');
    $('#figure').src='assets/'+src;
    $('#figure').alt=caption;
    $('#note').textContent=desc;
    $('.media').scrollTo(0,0);
  }
  viewer.showModal();
}
$('#open-method').onclick=()=>display('MixCoT-SQL · Framework','framework.png',
 'Figure 2 · Liu et al., IEEE BigData 2025');
$('#cite').onclick=()=>{ $('#copy span').textContent='Copy citation';display('MixCoT-SQL · BibTeX'); };
$('#zoom').onclick=()=>{
  const btn=$('#zoom');
  const enlarge=btn.getAttribute('aria-pressed')!=='true';
  btn.setAttribute('aria-pressed',String(enlarge));
  if(!enlarge) $('.media').scrollTo(0,0);
};
$('#close').onclick=()=>viewer.close();
viewer.onclick=e=>{
  if(e.target!==viewer || !e.detail) return;
  const r=viewer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) viewer.close();
};
$('#copy').onclick=async()=>{
  const pre=$('#citation pre');
  try {
    await navigator.clipboard.writeText(pre.textContent);
    $('#copy span').textContent='Copied';
  } catch {
    const range=document.createRange();range.selectNodeContents(pre);
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    $('#copy span').textContent='Selected · press Ctrl/Cmd + C';
  }
};