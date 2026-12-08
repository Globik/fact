const ya_metric=function(n){
	const agree=(n.kuk && n.kuk=="yes"?true:false);
	//if(agree){
	return `
	<!-- Yandex.Metrika counter -->
<script type="text/javascript">
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=114761719', 'ym');

    ym(114761719, 'init', {ssr:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
</script>
<!-- <noscript><div><img src="https://mc.yandex.ru/watch/114761719" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
 Yandex.Metrika counter -->`;
 //}else{
//	 return '';
 //}
}
const ya_noscript=function(n){
	const agree=(n.kuk && n.kuk=="yes"?true:false);
	//if(agree){
	return `<noscript>У вас яваскрипт отключен.<div><img src="https://mc.yandex.ru/watch/114761719" style="position:absolute; left:-9999px;" alt="" /></div>
	<strong>We're sorry but chatikon doesn't work properly without JavaScript enabled. Please enable it to continue.</strong></noscript>`;
	//}else{return '';}
}
module.exports={ya_metric,ya_noscript}
