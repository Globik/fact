const errnotfound = function(n){
	return `<!DOCTYPE html>
<html lang="${n.ln?n.ln:'ru'}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,user-scalable=no" />
    <link rel="icon" href="/favicon.ico">
	<title>404 not found</title>
	<style>
	#errcontainer,.errmsg,.backinfo{
	width:50%;
	margin:0 auto;
	padding: 20px;
	text-align: center;
	
	}
	#errcontainer h1{
font-color: rgb(23,45,23);
line-height:1.5;
margin:20px;
font-size: 60px;
}
#errcontainer span,.errmsg span{
	font-color: rgb(23,45,23);
line-height:1.5;
margin:20px;
font-size: 40px;
}
@media screen and (max-width: 452px) and (orientation: portrait){
		#errcontainer,.errmsg,.backinfo{
			width:98%;
		
		}
	}
	</style>
	
	</head><body><div id="errcontainer"><h1>404</h1><span>СТРАНИЦА НЕ НАЙДЕНА!</span></div>
	${n.message?`<div class="errmsg"><span>${n.message}</span></div>`:''}
	<div class="backinfo"><a href="/">Вернуться на главную</a></div>
	</body></html>`;
}
module.exports = { errnotfound }
