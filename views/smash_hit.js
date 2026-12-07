const { ya_metric,ya_noscript } =require('./ya_metric.js');
const {ya_script,ya_adv}=require('./ya_adv.js');
const smash_hit=function(n){
	return `
	<!DOCTYPE html>
<html lang="${n.ln?n.ln:'ru'}">
<head>
    <meta charset="UTF-8">
    <title>${n.gamename?n.gamename + '- Procedural Viewer - With Crystals':'Game'}</title>
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
    <meta itemprop="description" content="Smash Hit в браузере + стриминг! Кидай металлические шары, круши стеклянные преграды и транслируй свой прогресс зрителям в реальном времени. Запускай эфир в один клик."/>
   <meta name="description" content="Smash Hit в браузере + стриминг! Кидай металлические шары, круши стеклянные преграды и транслируй свой прогресс зрителям в реальном времени. Запускай эфир в один клик."/>
   
   <link rel="icon" href="/favicon.ico">
   <script src="/js/globalik.js"></script>
		<!-- <link href="/css/login.css" rel="stylesheet"> -->
		<link href="/css/loader.css" rel="stylesheet">
	${n.css?set_css(n.css):''}
	${ya_metric(n)}
	${ya_adv(n)}
</head>
<body>
${ya_noscript(n)}
<div id="info">Initializing...</div>
<canvas class="bt" id="glcanvas"></canvas>
<button class="bt" id="toggleTexBtn">Toggle Texture Mode</button>
<button class="bt" id="resetBtn">Reset Camera & Regenerate</button>
<br><button id="btnStart" onclick="dostart(this);">start</button>
<!--
<br>&nbsp;<input id="fuck2" type="range" min="0.0" step="0.01" value="0.01" max="10.00" oninput="fu(this);">
f2<input id="fuck" type="range" min="0.0" step="1.0" value="1.0" max="20.00" oninput="fu(this);">
<input id="fuck3" type="range" min="0.0" step="0.01" value="0.01" max="1.00" oninput="fu(this);"> 
<input id="fuck4" type="range" min="0.0" step="0.01" value="0.01" max="1.00" oninput="fu(this);"> -->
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
