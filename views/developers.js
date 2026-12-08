const { ya_metric,ya_noscript } =require('./ya_metric.js');
const {ya_script,ya_adv}=require('./ya_adv.js');
const developers = function(n){
	return ` <!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Developers</title>
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
    <meta itemprop="description" content="Developers API">
    <meta name="robots" content="noindex">
   <link rel="icon" href="/favicon.ico">${ya_metric(n)} ${ya_adv(n)}</head><body>${ya_noscript(n)}
   <h1>API для разработчиков(в разработке)</h1><p>
   Создание кошельков горячих, криптоплатежей на сайтах и в играх, транзакции. Надеюсь, режим схлопнется раньше, чем я выкачу платежный микросервис.
   </p>
   <script>
   var sock2=null;
   function get_socketi() {
	if(!sock2) sock2 = new  WebSocket("wss://rouletka.ru/ws");
	sock2.onopen = function () {
	 console.log("websocket opened");
	 sock2.send(JSON.stringify({type:"search"}));
	}
  
  sock2.onerror = function (e) {
    console.error(e);
  };
  sock2.onmessage=function(ev){
	  console.log(ev.data);
	  let msg;
	  try{
		msg=JSON.parse(ev.data);
		if(msg.type=="matched"){
			
		}else if(msg.type=="pong"){
			console.log("pong");
		} 
	  }catch(e){}
  }
}
get_socketi();
   </script>
   ${ya_script(n)}</body></html>
   `;
}
module.exports = { developers }
