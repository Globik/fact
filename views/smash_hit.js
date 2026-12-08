const { ya_metric,ya_noscript } =require('./ya_metric.js');
const {ya_script,ya_adv}=require('./ya_adv.js');
const {footer}=require('./footer.js');
const smash_hit=function(n){
	return `
	<!DOCTYPE html>
<html lang="${n.ln?n.ln:'ru'}">
<head>
    <meta charset="UTF-8">
    <title>${n.gamename?n.gamename + '- играть онлайн бесплатно — Chatikon':'Game'}</title>
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
   <meta name="description" content="Smash Hit в браузере + стриминг! Кидай металлические шары, круши стеклянные преграды и транслируй свой прогресс зрителям в реальном времени. Запускай эфир в один клик."/>
   <link rel="canonical" href="https://chatikon.ru/${n.gamename}">
   <link rel="icon" href="/favicon.ico">

  <meta property="og:type" content="website">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:site_name" content="Chatikon">
  <meta property="og:title" content="Smash Hit — играть онлайн на Chatikon">
  <meta property="og:description" content="Кидай металлические шары, круши стеклянные преграды и транслируй свой прогресс зрителям в реальном времени. Запускай эфир в один клик.">
  <meta property="og:url" content="https://chatikon.ru/games/smash-hit">
  <meta property="og:image" content="https://chatikon.ru/img1/smashhit-screen.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Smash Hit — скриншот из браузерной игры">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Smash Hit — играть онлайн на Chatikon">
  <meta name="twitter:description" content="Кидай шары, круши стеклянные преграды и стримь свой прогресс. Запускай эфир в один клик.">
  <meta name="twitter:image" content="https://chatikon.ru/img1/smashhit-screen.png">
 <script src="/js/globalik.js"></script>
 <script>
  (function() {
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, attributes) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
        attributes = Object.assign({}, attributes, { preserveDrawingBuffer: true });
      }
      return origGetContext.call(this, type, attributes);
    };
  })();
</script>
         <link href="/css/main22.css" rel="stylesheet">
         <link href="/css/parade.css" rel="stylesheet">
		<link href="/css/loader.css" rel="stylesheet">
		<link href="/css/brumb.css" rel="stylesheet">
		<link href="/css/myfooter.css" rel="stylesheet">
	${n.css?set_css(n.css):''}
	<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Как я в 54 лет решил портировать мобильный хит Smash Hit в браузер на WebGL",
  "description": "Личный опыт 54-летнего Node.js-разработчика самоучки: реверс-инжиниринг APK мобильной игры Smash Hit в Ghidra, запекание 3D-мешей на Python, настройка камеры под WebGL и запуск WebRTC-стриминга.",
  "author": {
    "@type": "Person",
    "name": "Автор проекта Чатикон",
    "url": "https://t.me/Globik2",
    "sameAs": [
      "https://t.me/Globik2",
      "https://github.com/Globik"
    ]
  },
  "publisher": {
    "@type": "Organization",
    "name": "Чатикон (Chatikon.ru)",
    "url": "https://chatikon.ru"
  },
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://chatikon.ru/games/smash_hit"
  },
  "mentions": {
    "@type": "SoftwareSourceCode",
    "name": "bake_mesh.py (WebGL edition)",
    "programmingLanguage": "Python",
    "codeRepository": "https://github.com/Globik/fact"
  },
  "datePublished": "2026-12-08",
  "dateModified": "2026-12-08",
  "inLanguage": "ru",
  "keywords": [
    "Smash Hit",
    "WebGL",
    "реверс-инжиниринг",
    "Ghidra",
    "портирование игр",
    "Node.js",
    "WebRTC стриминг",
    "Чатикон"
  ]
}
</script>
	${ya_metric(n)}
	${ya_adv(n)}
	<script>
  window.addEventListener('wheel', function(e) {
    // Если курсор над канвасом — останавливаем передачу события в игровой движок,
    // чтобы браузер выполнил обычный скролл страницы
    if (e.target && e.target.tagName === 'CANVAS') {
      e.stopImmediatePropagation();
    }
  }, { capture: true, passive: true });
</script>

	</head><body><div class="mymain">
	<main class="pagemain">
<nav aria-label="Хлебные крошки">
  <ol itemscope itemtype="https://schema.org/BreadcrumbList">
    <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
      <a href="https://chatikon.ru/" itemprop="item">
        <span itemprop="name">Стримы</span>
      </a>
      <meta itemprop="position" content="1">
    </li>
    <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
      <a href="https://chatikon.ru/games" itemprop="item">
        <span itemprop="name">Игры</span>
      </a>
      <meta itemprop="position" content="2">
    </li>
    <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem" aria-current="page">
      <span itemprop="name">Smash Hit</span>
      <meta itemprop="position" content="3">
    </li>
  </ol>
</nav>

${ya_noscript(n)}
<h1>Smash Hit</h1>
<div id="info">Initializing...</div>
<div class="game-container"><canvas class="bt" id="glcanvas"></canvas></div>
<button class="bt" id="toggleTexBtn">Toggle Texture Mode</button>
<button class="bt" id="resetBtn">Reset Camera & Regenerate</button>
<br><button id="btnStart" onclick="dostart(this);">start</button>
<!-- <br><button onclick="machScreen();">screenshot</button> -->


<script>
function machScreen(){

	let ru=document.getElementById("glcanvas");
	let cnv = document.createElement('canvas');
    let c = cnv.getContext('2d');
   
    cnv.width = 1200;
    cnv.height = 630;
     c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';

    c.drawImage(ru, 0,0,cnv.width,cnv.height);
    var imgdata = cnv.toDataURL('image/jpeg', 1.0);
 //alert(imgdata)
  
    document.body.appendChild(cnv);
    
}
function drawImageProp(ctx, img, targetW, targetH) {
  const scale = Math.min(targetW / img.width, targetH / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  const x = (targetW - w) / 2;
  const y = (targetH - h) / 2;

  ctx.fillStyle = '#000'; // цвет полос по краям
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, x, y, w, h);
}

</script>
 
<!--
<br>&nbsp;<input id="fuck2" type="range" min="0.0" step="0.01" value="0.01" max="10.00" oninput="fu(this);">
f2<input id="fuck" type="range" min="0.0" step="1.0" value="1.0" max="20.00" oninput="fu(this);">
<input id="fuck3" type="range" min="0.0" step="0.01" value="0.01" max="1.00" oninput="fu(this);"> 
<input id="fuck4" type="range" min="0.0" step="0.01" value="0.01" max="1.00" oninput="fu(this);"> -->
<article class="article-section">
<h1>Как я в 54 года решил портировать мобильный хит Smash Hit в браузер на WebGL: реверс-инжиниринг APK, Ghidra и грабли с координатной сеткой</h1>
<p>Мне 54 года. В прошлом я работал обычным дворником, а последние лет десять в качестве хобби занимаюсь веб-разработкой на Node.js — я полный самоучка, без профильного образования и курсов за плечами.</p>
	<p>Недавно, на волне хайпа вокруг ИИ и «вайбкодинга», я познакомился в Telegram с одним товарищем. 
	Он искал студентов, которые могли бы с помощью нейросетей штамповать ему простые браузерные игры за десять секунд. 
	Мне стало интересно, что вообще сейчас можно выжать из браузера. Я наткнулся на простую WebGL-демку, где по клику лопается шарик, показал знакомому — а он сказал, 
	что это напоминает ему культовую мобильную игру из детства Smash Hit от студии Mediocre, где стальными шарами нужно разбивать стеклянные кристаллы и препятствия.
	</p>
	<p>Я скачал оригинал из Google Play, запустил на смартфоне и остался в полном восторге: физика разрушений, звук, атмосфера. 
Тут же возникла мысль: «А почему бы не портировать её на чистый JavaScript в WebGL?»</p>

	<h2>Попытка №1: «Вайбкодинг» и 600 000 строк в Ghidra</h2>

<p>Недолго думая, я вытащил APK-файл из телефона и полез в папку assets. С первого взгляда стало ясно, что просто попросить нейросеть «написать клон» в лоб не выйдет.</p>


	<p>Я пошёл по пути реверс-инжиниринга: разобрал нативную библиотеку игры через Ghidra и попытался скормить декомпилированный код нейросети. 
	Но в файле оказалось около 600 000 строк. Из-за ограничений контекста код приходилось резать на куски, и в сухом псевдокоде ИИ просто не мог ухватить общую архитектуру движка.
	 Стало понятно, что волшебной кнопки нет и разбираться придётся самому.</p>

	<h2>Как устроены ресурсы и при чём тут шведский минимализм</h2>

	<p>Оригинальный разработчик игры, швед <strong>Деннис Густафссон</strong>, — настоящий мастер оптимизации под маломощные устройства. 
	В ресурсах APK лежали хитро сжатые и упакованные файлы мешей и спрайтов, структура которых с ходу была совершенно неочевидной.
	</p>
	<p>Начав собирать информацию по крупицам в сети, я наткнулся на фанатскую вики по Smash Hit. 
	Оказалось, что энтузиасты давно ковыряют игру для создания модов, и там я нашёл упоминание Python-скрипта bake_mesh.py, 
	который умеет «запекать» 3D-геометрию из XML-шаблонов уровней.</p>
	<p>Я забрал этот скрипт и начал экспериментировать. Но тут вылезла классическая графическая боль:</p>
	<p>• В оригинальном движке Густафссона на OpenGL система координат и направление камеры были устроены иначе, чем принято в стандартах WebGL.</p>
	<p>• Из-за инверсии осей геометрия коридоров, постаментов и препятствий выворачивалась наизнанку или улетала мимо камеры.</p>
	<p>Пришлось немало повозиться с матрицами и переписать пайплайн запекания мешей под WebGL.
	 В итоге удалось добиться полного визуального сходства с оригинальными уровнями. 
	 Доработанную версию инструмента я выложил в открытый доступ на GitHub, 
	 чтобы другим энтузиастам не пришлось наступать на те же грабли.</p>

	<h2>Что сейчас и при чём тут WebRTC</h2>

	<p>Портирование всё ещё в процессе: реализована далеко не вся игровая логика,
	 но сегодня нейросети стали для меня отличным напарником — они помогают распутывать математику физики разрушений и подсказывают хорошие практики оптимизации под WebGL.
Но главная цель у меня шире, чем просто запустить игру в окне браузера. 
Я развиваю собственную бесплатную платформу для живого общения и стриминга Чатикон. 
Моя задача — встроить браузерный порт <strong>Smash Hit</strong> прямо туда и прикрутить трансляцию геймплея по протоколу WebRTC.
 Это позволит любому игроку запускать прямой эфир со своим прохождением в один клик — без тормозов,
  без нагрузки на слабый процессор и без установки тяжелого софта вроде OBS.</p>
  </article>



</main>${footer(n)}</div>





${n.scripts?set_scripts(n.scripts):''}${ya_script(n)}</body</html>`;
}
module.exports={smash_hit}
function set_scripts(arr){
	   let s = '';
	   if(Array.isArray(arr)){
		   if(arr.length > 0){
			   arr.forEach(function(el,i){
				   s+=`<script src="/games/smash_hit/${el}"></script>`;
			   });
		   }
	   }
	   return s;
   }
   function set_css(arr){
	   let s = '';
	   if(Array.isArray(arr)){
		   if(arr.length > 0){
			   arr.forEach(function(el,i){
				   s+=`<link href="/games/smash_hit/${el}" rel="stylesheet">`;
			   });
		   }
	   }
	   return s;
   }
