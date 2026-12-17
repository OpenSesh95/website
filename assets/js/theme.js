const select=document.querySelector('#variant'), root=document.documentElement;
const valid=v=>/^[1-5]$/.test(v||'');
let query=new URLSearchParams(location.search).get('v');let saved=null;try{saved=localStorage.getItem('sesh-theme')}catch{}
const initial=valid(query)?query:valid(saved)?saved:'1';root.dataset.theme=initial;if(select)select.value=initial;
select?.addEventListener('change',()=>{root.dataset.theme=select.value;try{localStorage.setItem('sesh-theme',select.value)}catch{};const url=new URL(location.href);url.searchParams.set('v',select.value);history.replaceState({},'',url)});
