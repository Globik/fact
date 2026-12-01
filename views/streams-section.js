const someRand=[0,1,0,0,1,1,0,1,0,1,0,1,1,0];
const is_dev=(process.env.DEVELOPMENT==="yes"?true:false);
const streamsection=function(n){
	return `<section class="streams-section">
  <h2>Сейчас в эфире</h2>
  <div class="streams-grid">

    <div data-fake="yes" class="stream-card" style="display:${setDisplay()};">
    
      <div class="stream-thumb">
        <span class="live-badge">LIVE</span>
        <span class="viewers">👁 <b class="fcount">248</b></span>
        <div class="imgcont"> <img src="/img1/girl1.png"/></div>
      </div>
      <div class="stream-info">
     
        <div class="stream-nick"><a href="/stream/600000/600000?donprog=yes&donalert=yes&nick=sunny_girl" >@sunny_girl</a></div>
        <div class="stream-status">я онлайн, болтаем обо всём 💕</div>
      </div>
    </div>

    <div data-fake="yes" class="stream-card" style="display:${setDisplay()};">
      <div class="stream-thumb" >
        <span class="live-badge">LIVE</span>
        <span class="viewers">👁 <b class="fcount">842</b></span>
        <div class="imgcont"> <img src="/img1/girl2.png"/></div>
      </div>
      <div class="stream-info">
        <div class="stream-nick"><a href="/stream/600001/600001?donprog=yes&donalert=yes&nick=milana_22" >@milana_22</a></div>
        <div class="stream-status">привет, я тут новенькая</div>
      </div>
    </div>


    <div class="stream-card" data-fake="yes" style="display:${setDisplay()};">
      <div class="stream-thumb">
        <span class="live-badge">LIVE</span>
        <span class="viewers">👁  <b class="fcount">102</b></span>
        <div class="imgcont"> <img src="/img1/boy.png"/></div>
      </div>
      <div class="stream-info">
        <div class="stream-nick"><a href="/stream/600002/600002?donprog=yes&donalert=yes&nick=kate_fire" >@kate_fire</a></div>
        <div class="stream-status">играем, поём, общаемся</div>
      </div>
    </div>

    <div class="stream-card" data-fake="yes" style="display:${setDisplay()};">
      <div class="stream-thumb">
        <span class="live-badge">LIVE</span>
        <span class="viewers">👁 <b class="fcount">67</b></span>
        <div class="imgcont"> <img src="/img1/korova1.png"/></div>
      </div>
      <div class="stream-info">
        <div class="stream-nick"><a href="/stream/600003/600003?donprog=yes&donalert=yes&nick=nasty_v" >@nasty_v</a></div>
        <div class="stream-status">вечерний стрим, заходи</div>
      </div>
    </div>

    <div class="stream-card" data-fake="yes" style="display:${setDisplay()};">
      <div class="stream-thumb">
        <span class="live-badge">LIVE</span>
        <span class="viewers">👁 <b class="fcount">19</b></span>
        <div class="imgcont"> <img src="/img1/korova2.png"/></div>
      </div>
      <div class="stream-info">
        <div class="stream-nick"><a href="/stream/600004/600004?donprog=yes&donalert=yes&nick=lisa_moon" >@lisa_moon</a></div>
        <div class="stream-status">онлайн, жду донаты в usdt 💎</div>
      </div>
    </div>

    <div class="stream-card" data-fake="yes" style="display:${setDisplay()};">
      <div class="stream-thumb">
        <span class="live-badge">LIVE</span>
        <span class="viewers">👁 <b class="fcount">78</b></span>
        <div class="imgcont"> <img src="/img1/korova3.png"/></div>
      </div>
      <div class="stream-info">
        <div class="stream-nick"><a href="/stream/600005/600005?donprog=yes&donalert=yes&nick=alina_sweet" >@alina_sweet</a></div>
        <div class="stream-status">расслабленный стрим</div>
      </div>
    </div>

  </div>
</section>
${is_dev?'':`
<script>
 const someRand=[${someRand}];
 function setFakeViews(){
 if(!someRand)return;
  setInterval(function(){
	 let els=document.querySelectorAll(".fcount");
	 if(els.length > 0){
		 for(let i=0;i < els.length;i++){
			 let el=els[i];
			 if(el){
				 let a = someRand[Math.floor(Math.random() * someRand.length)];
				 let b=Number(el.textContent);
				 if(a==0){
					 
					if(b) el.textContent=b+1;
					 
				 }else{
					if(b) el.textContent=b-1;
				 }
				 if(b <=0 ){
				 let s=[21,314,17];
					 el.textContent=s[Math.floor(Math.random() * s.length)];
				 }
			 }
		 }
	 }
	 },3000);
	 setInterval(function(){
	 let els2=document.querySelectorAll('[data-fake="yes"]');
	 if(els2.length > 0){
		 for(let i=0;i<els2.length;i++){
			 let el=els2[i];
			 if(el){
				 if(el.style.display=="none"){
					 el.style.display="initial";
				 }else{
					 el.style.display="none";
				 }
			 }
		 }
	 }
 },60000);
 
 }
 
 window.addEventListener('load',setFakeViews);


</script>
`}
`;
}
module.exports={streamsection}
 function setDisplay(){
	 if(is_dev){
	return "initial";
	 }
	 let a = someRand[Math.floor(Math.random() * someRand.length)];
	 if(a==0){
		 return "none";
	 }else{
		 return 'initial';
	 }
 }
