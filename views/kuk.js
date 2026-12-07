const kuk=function(n){
	const agree=(n.kuk && n.kuk=="yes"?true:false);
	//console.log('agree ', agree);
	if(agree){
		return '';
	}else{
	return `<!-- Cookie-баннер -->
<div class="cookie-banner" id="cookieBanner" hidden>
  <div class="cookie-banner__inner">
    <p class="cookie-banner__text">
      Мы используем файлы cookie для работы сайта, рекламы и аналитики
      (в том числе Яндекс Метрика). Продолжая пользоваться сайтом или отметив
      согласие ниже, вы разрешаете их использование. Подробнее — в
      <a href="/privacy">Политике обработки персональных данных</a> и
      <a href="/terms">Пользовательском соглашении</a>.
    </p>
    <label class="cookie-banner__checkbox">
      <input type="checkbox" id="cookieConsent" checked>
      <span>Я согласен(а) на использование файлов cookie в рекламных и аналитических целях</span>
    </label>
    <button type="button" class="cookie-banner__btn" id="cookieAccept">Принять</button>
  </div>
</div>
<script>
(function () {
/*
  var KEY = 'cookie_consent';

  function loadMetrika() {
    // Создаём хранилище Метрики и подгружаем скрипт только после согласия
    window.ym = window.ym || function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    window.ym.l = Date.now();
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(s);
    // Замените XXXXXXXX на номер вашего счётчика
    window.ym(XXXXXXXX, 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true
    });
  }
*/
  var saved = null;
  /*
  try { saved = localStorage.getItem(KEY); } catch (e) {}

  if (saved === 'granted') {
    loadMetrika();
    return;
  }
*/
  var banner = document.getElementById('cookieBanner');
  //if (saved === 'denied') return; // раньше отказался — не показываем снова
  banner.hidden = false;

  document.getElementById('cookieAccept').addEventListener('click', async function () {
    var agreed = document.getElementById('cookieConsent').checked;
  //  try { localStorage.setItem(KEY, agreed ? 'granted' : 'denied'); } catch (e) {}
  //  banner.hidden = true;
   // if (agreed) loadMetrika();
   let b=(agreed?"yes":"no");
   try{
	let r=await fetch('/setBanner', {method: "POST", headers: {"Content-Type": "application/json"},body:JSON.stringify({txt:b})});
	if(r.ok){
	let d=await r.json();
		//console.log('d ', d);
		if(!d.error){
			banner.hidden=true;
		}else{}
	}
}catch(e){
	console.error(e);
}
  });
})();
</script>

`;}
}
module.exports={kuk}
