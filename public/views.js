(()=>{
 const id=document.currentScript?.dataset.event;
 if(!id||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 fetch('/api/solicitudes?view=1',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({id})}).catch(()=>{});
})();
