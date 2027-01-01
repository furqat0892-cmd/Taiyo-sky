(function(){
  var root=document.documentElement,K="mhm_theme",btn=document.getElementById("thm");
  function dark(){var t=root.getAttribute("data-theme");return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;}
  var saved=null;try{saved=localStorage.getItem(K);}catch(e){}
  if(saved==="light"||saved==="dark")root.setAttribute("data-theme",saved);
  if(btn)btn.addEventListener("click",function(){
    var n=dark()?"light":"dark";root.setAttribute("data-theme",n);
    try{localStorage.setItem(K,n);}catch(e){}
  });
})();
