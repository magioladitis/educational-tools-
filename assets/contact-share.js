/* Progressive enhancement: no external request or private form values. */
(function(){
  'use strict';
  function init(){
    var field=document.getElementById('shareUrl');
    var copy=document.getElementById('copyShare');
    var native=document.getElementById('nativeShare');
    var status=document.getElementById('shareStatus');
    if(!field||!copy||!native||!status)return;
    function message(text){status.textContent=text;}
    function fallback(){
      field.focus();field.select();
      try{
        if(document.execCommand('copy')){message('Ο σύνδεσμος αντιγράφηκε.');return;}
      }catch(error){}
      message('Ο σύνδεσμος έχει επιλεγεί. Αντιγράψτε τον από τη συσκευή σας.');
    }
    function copyLink(){
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(field.value).then(function(){message('Ο σύνδεσμος αντιγράφηκε.');},fallback);
      }else fallback();
    }
    copy.hidden=false;
    copy.addEventListener('click',copyLink);
    if(typeof navigator.share==='function'){
      native.hidden=false;
      native.addEventListener('click',function(){
        try {
          navigator.share({title:'Εργαλειοθήκη Εκπαιδευτικού',url:field.value}).catch(function(error){
            if(!error||error.name!=='AbortError')copyLink();
          });
        } catch(error){copyLink();}
      });
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
