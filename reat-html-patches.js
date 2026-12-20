// === REat V2.0 Security & Reliability Patch ===
// Apply these replacements to both index.html and store.html

// 1. Add in <head>:
// <link rel="apple-touch-icon" href="logo.png">

// 2. Replace the visibilitychange listener:
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    keepScreenAwake();
  }
});

// 3. Remove these two lines (prevents mobile app-switching from taking the store offline):
// window.addEventListener('beforeunload', performAutoOffline);
// window.addEventListener('pagehide', performAutoOffline);

// 4. Add HTML escaper for innerHTML renders:
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 5. Fix deleted-topping TypeError & stock mutation in receiveOrder():
// Replace:
//   const price=m.price+i.toppings.reduce((a,n)=>a+state.toppings.find(t=>t.name===n).price,0)
// With:
//   const toppingSum = i.toppings.reduce((a, n) => {
//     const found = state.toppings.find(t => t.name === n);
//     if (!found) throw new Error('Topping no longer available');
//     return a + found.price;
//   }, 0);
//   const price = m.price + toppingSum;
//
// Replace:
//   for(const [m,q] of counts)if(m.stock>=0)next.menuItems[state.menuItems.indexOf(m)].stock-=q
// With:
//   for (const [m, q] of counts) {
//     if (m.stock >= 0) {
//       const target = next.menuItems.find(x => x.id === m.id);
//       if (target) target.stock -= q;
//     }
//   }

// 6. Clean up setRelay() field clearing:
// Replace:
//   for(const id of ['turnUser','turnPass','turnUrls','routeResults']){field(id).value='';field(id).textContent=''}
// With:
//   for (const id of ['turnUser', 'turnPass', 'turnUrls']) field(id).value = '';
//   field('routeResults').textContent = '';

// 7. Optional: Full offline PeerJS support
// Download https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js into your repo folder,
// update <script defer src="./peerjs.min.js"></script>,
// and add './peerjs.min.js' to the assets array in sw.js.
