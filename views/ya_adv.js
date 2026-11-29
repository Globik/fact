const ya_adv=function(n){
	return `<script>window.yaContextCb=window.yaContextCb||[]</script>
    <script src="https://yandex.ru/ads/system/context.js" async></script>`;
}
const ya_script=function(n){
	return ` <script>
	 function getFloor(){
window.yaContextCb.push(()=>{
     if(Ya.Context.AdvManager.getPlatform()==='desktop'){
		 
		 Ya.Context.AdvManager.render({
			 "blockId":"R-A-14255767-2",
			"type":"floorAd",
			"platform":"desktop",
			"onClose":function(){
			console.log("Reklama closed")
			setTimeout(function(){
				getFloor();
			},6000*20);
		
		}
			})
		 }else{
		 
		 Ya.Context.AdvManager.render({
		 "blockId":"R-A-14255767-1",
		 "type":"floorAd",
			"platform":"touch",
			"onClose":function(){
			console.log("Reklama closed")
			setTimeout(function(){
				getFloor();
			},6000*20);
		
		}
			
		})
			}
			})
		
				
			}
			getFloor();
	 </script>
	 <!-- Yandex.RTB R-A-14255767-3 -->
<script>
setTimeout(function(){
window.yaContextCb.push(() => {
    Ya.Context.AdvManager.render({
        "blockId": "R-A-14255767-3",
        "type": "fullscreen",
        "platform": "touch"
    })
})
},1000*30);
</script>
<!-- Yandex.RTB R-A-14255767-4 -->
<script>
setTimeout(function(){
window.yaContextCb.push(() => {
    Ya.Context.AdvManager.render({
        "blockId": "R-A-14255767-4",
        "type": "fullscreen",
        "platform": "desktop"
    })
})
},1000*30);
</script>`;
}
module.exports={ya_adv,ya_script}
