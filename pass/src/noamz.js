/* ===== The installed app without Amazon (see AMZOFF in party-i18n.js) =====
   The tips stay as plain words ("Roasting pan with a rack"); every link, search box and partner note goes. Does nothing on the website. */
Object.assign(I18N.hu,{"The fonts load from Google Fonts.":"A betűk a Google Fonts-ból töltődnek be."});
Object.assign(I18N.de,{"The fonts load from Google Fonts.":"Die Schriften werden von Google Fonts geladen."});
Object.assign(I18N.es,{"The fonts load from Google Fonts.":"Las fuentes se cargan desde Google Fonts."});
if(AMZOFF)(function(){document.body.classList.add('noamz');
 function strip(){
  $$('form.amz,.shipn').forEach(e=>e.remove());
  $$('a[rel~="sponsored"]').forEach(a=>{if(a.matches('.btn,.btn2,.btn3,[data-bamz]')||/^\W*Amazon\W*$/i.test(a.textContent)){a.remove();return}
   const s=document.createElement('div');s.className='noa '+a.className;s.innerHTML=a.innerHTML;if(a.closest('.fine'))s.style.display='inline';a.replaceWith(s)});
  $$('.view p,.view span,.view small,.view div,.view h2,.view h3,.sheet p,.sheet span,.sheet div').forEach(e=>{if(!e.children.length&&/amazon/i.test(e.textContent))e.remove()})}
 document.addEventListener('submit',e=>{if(e.target.closest&&e.target.closest('form.amz')){e.preventDefault();e.stopImmediatePropagation()}},true);
 strip();new MutationObserver(strip).observe(document.body,{childList:true,subtree:true})})();
