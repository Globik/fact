
//const { nav } = require('./nav.js');

//const { footer } = require('./footer.js')
//const { warnig } = require('./warnig.js');
const { backBar } = require('./backBar.js');
const { ya_metric,ya_noscript } = require('./ya_metric.js');
//const {ya_script,ya_adv}=require('./ya_adv.js');

const chatrul=function(n){
return `
 <!DOCTYPE html>
<html lang="${n.lang}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Чатикон — чат рулетка</title>
<meta name="description" content="Чатикон — бесплатная стриминговая платформа для отличного досуга. Стримьте с веб-камеры, пойте под гитару, общайтесь или играйте в браузерные игры. Без регистрации, поддержка OBS. Заходите просто весело провести время!">
<meta name="keywords" content="чатикон, стриминг, бесплатные стримы, стримить без регистрации, браузерные игры, трансляции, obs, общение, досуг, песни под гитару, свободный стриминг">

<meta property="og:title" content="Чатикон — стриминг и игры для души и веселого досуга">
<meta property="og:description" content="Бесплатная платформа без регистрации. Стримьте с веб-камеры, пойте под гитару, общайтесь или играйте в браузерные игры. Поддержка OBS. Заходите за хорошим настроением!">
<meta property="og:type" content="website">
<meta property="og:image" content="//chatikon.ru/og_image.png" >
   
    <link rel="icon" href="/favicon.ico">
    <meta name="yandex-verification" content="ce1d7ca1f03c0f9c"/>
  
		<link rel="icon" type="image/png" sizes="192x192"  href="/android-icon-192x192.png">
		<link rel="icon" type="image/png" sizes="144x144"  href="/android-icon-144x144.png">
		<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
		<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">
		<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png"> 
		<meta name="msapplication-TileColor" content="#ffffff">
		<meta name="msapplication-TileImage" content="/ms-icon-144x144.png">
		<meta name="theme-color" content="#ffffff">
		<link rel="canonical" href="https://chatikon.ru/rouletka">
  ${ya_metric(n)}
<script type="application/ld+json"> { "@context": "https://schema.org", "@type": "Organization", "url": "https://chatikon.ru/rouletka", "logo": "https://chatikon.ru/og_image.png" } </script>
  
		<link href="/css/main22.css" rel="stylesheet">
	    <link href="/css/rulframe.css" rel="stylesheet">
<script src="/js/globalik.js"></script>
</head><body>
  <div class="mymain">
  
<main class="pagemain">
<!-- ${backBar({back:'/',abs:true})} -->
<output id="out" style="display:none;"></output>
 <iframe onerror="someEri(this);" src="https://rouletka.ru/ru"  allow="camera https://rouletka.ru/ru; microphone https://rouletka.ru/ru" sandbox="allow-scripts allow-same-origin" ></iframe>
</main>

</div>
<script>function someEri(el){el.remove();out.textContent="Service temporarily does not work sorry.";out.style.display="block";}</script>
       </body>
</html>`;
}
module.exports=  {chatrul};
