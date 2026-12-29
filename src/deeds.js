// What the visitor did in 2026 and 2126 remembers. Kept for this browser tab only; works without storage too.
// Keys: window, tea, lantern0, lantern1, lantern2, cat.   Captures: ?deeds=window,tea
const KEY='qilou.deeds',done=new Set(),heard=[],q=new URLSearchParams(location.search)
if(q.get('shot'))for(const k of (q.get('deeds')||'').split(',').filter(Boolean))done.add(k)
else try{const a=JSON.parse(sessionStorage.getItem(KEY)||'[]');if(Array.isArray(a))for(const k of a)if(typeof k==='string')done.add(k)}catch{}
export const deeds={
  has:k=>done.has(k),
  set(k){if(done.has(k))return;done.add(k);if(!q.get('shot'))try{sessionStorage.setItem(KEY,JSON.stringify([...done]))}catch{};for(const f of heard)f(k)},
  // f(key) runs whenever something new is done. Use it to switch the 2126 variants.
  on(f){heard.push(f)}
}
