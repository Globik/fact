const { ya_metric,ya_noscript } =require('./ya_metric.js');
const {ya_script,ya_adv}=require('./ya_adv.js');
const { login } = require('./login.js')
const { nav } = require('./nav.js')
const { videochat } = require('./videochat.js')
const { warnig } = require('./warnig.js');
const { footer } = require('./footer.js');
const { mheader } = require('./mheader.js');
const { settingsDonation } = require('./settingsDonation.js');
const {backBar}=require('./backBar.js');





let s= function(n){
	const { lang , buser, user } = n;
//	console.log('da user ', n);
	return ` <!DOCTYPE html>
<html lang="${n.ln?n.ln:'ru'}">
  <head>
    <meta charset="utf-8">
    <title>Stream</title>
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
    <meta name="robots" content="noindex">
    <meta itemprop="description" content="Видеострим на Чатиконе">
   <link rel="icon" href="/favicon.ico">
   <meta name="description" content="Запускай прямые трансляции и собирай свою аудиторию! Бесплатный стриминг в высоком качестве для игр, творчества и общения. Начни эфир прямо сейчас."/>
   <script src="/js/globalik.js"></script>
   <link href="/css/main22.css" rel="stylesheet">
   <link href="/css/nav.css" rel="stylesheet">  
   <link href="/css/parade.css" rel="stylesheet">
		<link href="/css/login.css" rel="stylesheet">
		<link href="/css/myfooter.css" rel="stylesheet">
		<link href="/css/stream.css" rel="stylesheet">
		<link href="/css/loader.css" rel="stylesheet">
		<link href="/css/videobuttons.css" rel="stylesheet">
		<link href="/css/donations.css" rel="stylesheet">
		<link href="/css/abuse.css" rel="stylesheet">
		${ya_metric(n)}
	<script type="text/javascript" src="/js/adapter-latest.js" ></script> 
	<script src="/js/janus.js"></script>
	${process.env.DEVELOPMENT=="yes"?'':`${ya_adv(n)} `}
		</head><body>
		<div class="mymain">
		${ya_noscript(n)}
		${nav(n)}
		${backBar({back:'/'})}
		
		<main class="pagemain">
		<input type="hidden" id="owner" value="${n.owner?'true':'false'}">
		<input type="hidden" id="roomid" value="${n.roomid?n.roomid:0}">
		<input type="hidden" id="userid" value="${n.userid?n.userid:0}">
		<input type="hidden" id="username" value="${n.user?n.user.name:'anon'}">
		<input type="hidden" id="streamId" value="${n.streamid?n.streamid:'0'}">
		<input type="hidden" id="TOK" value="${n.tok}" />
	
	
		${videochat(n)}
		
		<section class="article-section">
		<h2>Донаты от <strong>tips.tips</strong> - без комиссии и скрытых платежей</h2>
		<p>
		Вы можете получать или посылать донаты, пользуясь сервисом <a href="https://tips.tips/r/5d6f55ea-2d02-4b49-93df-87e11fa73ee4">https://tips.tips</a><br>
			-	Вывод любой суммы на любую карту РФ — 0 ₽<br>
			-	Легально, без сборов и скрытых комиссий<br>
			-	<strong>tips.tips</strong> не блокируется РКН в отличие от DonationAlerts<br>
		</p>
		<p>
		Там же в личном кабинете можно получить и настроить виджет прогресса сбора средств, виджет оповещения о поступлении денег.
		Ссылки на виджеты можно вставить прямо <a class="modern-link" href="/stream/${n.sess?n.sess:'no'}#settingsDonation">здесь</a>, если Вы не ведете стрим через <strong>OBS Studio</strong>. 
		</p>
		</section>
		</main>
		${footer(n)}
		</div>
		${settingsDonation(n)}
		${login(n)}
		<script src="/js/streamUtils.js"></script>
		${n.owner?`<script src="/js/stream.js"></script>
		<script src="/js/settingsDonation.js"></script>
		`:`<script src="/js/streamSub.js"></script><script src="/js/abuse.js"></script>`}
		<script src="/js/login4.js"></script>
		${process.env.DEVELOPMENT=="yes"?'':`
		${ya_script(n)}`}
		</body></html>
    `;
}
module.exports = { streami : s}
