const backBar=function(n){
	return `
	<a href="${n.back?n.back:'/'}" class="back-link" aria-label="Назад" title="Назад" ${n.abs?'style="position:absolute;left:16px;top:16px;"':''}>
	<div class="back-bar">
  
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2"
         stroke-linecap="round" stroke-linejoin="round">
      <path d="M19 12H5M12 19l-7-7 7-7"/>
    </svg>
  
</div></a>
	`;
}
module.exports={backBar}
