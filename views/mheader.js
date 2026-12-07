const mheader = function(n){
	return `
	 <input type="hidden" id="sess" value="${n.sess?n.sess:'no'}" />
<header class="mheader">
  <h1 class="logoh1"><a class="modern-link" href="/">Chatikon</a></h1>
  <p><h2>Чатикон - Смотри, играй, общайся - в одном потоке</h2></p>
  <div class="tags"><a href="/" class="modern-link" >Стримы</a> | <a href="/games" class="modern-link">Игры</a> | <a href="/rouletka" class="modern-link">Чат рулетка</a></div>
  ${n.owner?``:`<button class="btn-start" onclick="startTrans(this);">🔥 Начать трансляцию</button>`}
</header>
<script>
function startTrans(el){
const sess = gid("sess");
		if(sock)sock.close();
		window.location.href = "/stream/"+sess.value;
}
</script>
`;
}
module.exports = { mheader }
