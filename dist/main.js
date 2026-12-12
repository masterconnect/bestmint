const modal=document.querySelector('dialog'),saved=new Set(JSON.parse(localStorage.getItem('mint')||'[]'))
let searching=false
function toggleMenu(){menu.hidden=!menu.hidden}
document.addEventListener('click',e=>{if(!e.target.closest('header')||e.target.closest('a'))menu.hidden=true})
function refresh(){
 document.querySelectorAll('.save').forEach(b=>{let on=saved.has(b.parentNode.dataset.url);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})
 let count=0
 results.querySelectorAll('article').forEach(a=>{
 a.hidden=searching?!query.value.toLowerCase().trim().split(/\s+/).every(w=>(a.textContent.toLowerCase()+' '+a.dataset.key).includes(w)):!saved.has(a.dataset.url)
 if(!a.hidden)count++
 })
 empty.textContent=count?'':searching?'No matches. Try “headphones” or “treadmill”.':'Tap the bookmark on a guide to save it on this device.'
}
document.querySelectorAll('.save').forEach(b=>b.onclick=()=>{let u=b.parentNode.dataset.url;saved.has(u)?saved.delete(u):saved.add(u);localStorage.setItem('mint',JSON.stringify([...saved]));refresh()})
function openBox(mode,val=''){menu.hidden=true;searching=mode;heading.textContent=mode?'Search guides':'Saved guides';query.hidden=!mode;query.value=val;refresh();modal.showModal();if(mode)query.focus()}
query.oninput=refresh
const form=document.querySelector('form')
if(form){form.onsubmit=e=>{e.preventDefault();openBox(1,form.querySelector('input').value)};document.getElementById('all').onclick=e=>{e.target.textContent=guides.classList.toggle('more')?'Show fewer':'View all guides'}}
refresh()
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.hidden=true})
