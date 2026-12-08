
const { login } = require('./login.js')
const { ya_metric,ya_noscript } =require('./ya_metric.js');

const {ya_script,ya_adv}=require('./ya_adv.js');
	const game = function(n){
	
	return ` <!DOCTYPE html>
<html lang="${n.ln?n.ln:'ru'}">
  <head>
    <meta charset="utf-8">
    <title>${n.gamename?n.gamename:'Game'}</title>
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
    
    <meta itemprop="description" content="${n.gamename?n.gamename:'Game'}">
    <link rel="canonical" href="https://chatikon.ru/${n.gamename}">
   <link rel="icon" href="/favicon.ico">
   <script src="/js/globalik.js"></script>
		<!-- <link href="/css/login.css" rel="stylesheet"> -->
		<link href="/css/loader.css" rel="stylesheet">
	
		${n.css?set_css(n.css):''}
		${ya_metric(n)}
		${ya_adv(n)}
		</head><body>
		${ya_noscript(n)}
		
		<div class="cont">
		<a class="nava" href="/games/">Back</a>
		<div id="info"></div>
		<canvas id="cnv"></canvas>
	</div>
		
		${n.scripts?set_scripts(n.scripts):''}
		${ya_script(n)}
		</body></html>`;
	}
	module.exports = { game }
   function set_scripts(arr){
	   let s = '';
	   if(Array.isArray(arr)){
		   if(arr.length > 0){
			   arr.forEach(function(el,i){
				   s+=`<script src="/js/games/${el}"></script>`;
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
				   s+=`<link href="/css/games/${el}" rel="stylesheet">`;
			   });
		   }
	   }
	   return s;
   }
