const { nav } = require('./nav.js')
const { login } = require('./login.js')
const { warnig } = require('./warnig.js');
const { footer } = require('./footer.js');
const { mheader } = require('./mheader.js');
const { ya_metric,ya_noscript } =require('./ya_metric.js');
const {ya_script,ya_adv}=require('./ya_adv.js');
const {backBar}=require('./backBar.js');
	const games = function(n){
	
	return ` <!DOCTYPE html>
<html lang="${n.ln?n.ln:'ru'}">
  <head>
    <meta charset="utf-8">
    <title>Games</title>
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
    <meta itemprop="description" content="Запускай прямые трансляции и собирай свою аудиторию! Бесплатный стриминг в высоком качестве для игр, творчества и общения. Начни эфир прямо сейчас.">
   <meta name="description" content="Запускай прямые трансляции и собирай свою аудиторию! Бесплатный стриминг в высоком качестве для игр, творчества и общения. Начни эфир прямо сейчас."/>
   <link rel="icon" href="/favicon.ico">
   
   <link href="/css/main22.css" rel="stylesheet">
   <link href="/css/nav.css" rel="stylesheet">  
   <link href="/css/parade.css" rel="stylesheet">
		<link href="/css/login.css" rel="stylesheet">
		<link href="/css/myfooter.css" rel="stylesheet">
		<link href="/css/loader.css" rel="stylesheet">
		${ya_metric(n)}
		 ${ya_adv(n)}
		<script src="/js/globalik.js"></script>
		</head><body>
		<div class="mymain">
		${ya_noscript(n)}
		${nav(n)}
		<!-- ${warnig(n)} -->
		${mheader(n)}
		<main class="pagemain">
		${backBar({})}
		<section class="article-section">
		<img src="/img/ball.jpg" />
		<p><a class="modern-link" href="/games/smash_hit">Mediocre smash hit</a>
		
		</p>
		<p>Легендарная Smash Hit теперь в браузере! Металлические шары, хрупкое стекло, сложные уровни. Стримь своё прохождение и собирай зрителей. Начни играть бесплатно!</p>
		
		
		</section>
		${login(n)}
		<script src="/js/login4.js"></script>
		</main>
		
		${footer(n)}
		</div>
		
		
		${ya_script(n)}
		</body>
		
		</html>`;
	}
	module.exports = { games }
