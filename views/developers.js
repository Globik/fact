const { ya_metric,ya_noscript } =require('./ya_metric.js');
const {ya_script,ya_adv}=require('./ya_adv.js');
const developers = function(n){
	return ` <!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Developers</title>
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
    <meta itemprop="description" content="Developers API">
   <link rel="icon" href="/favicon.ico">${ya_metric()} ${ya_adv()}</head><body>${ya_noscript()}
   <h1>API для разработчиков(в разработке)</h1><p>
   Создание кошельков горячих, криптоплатежей на сайтах и в играх, транзакции. Надеюсь, режим схлопнется раньше, чем я выкачу платежный микросервис.
   </p>${ya_script()}</body></html>
   `;
}
module.exports = { developers }
