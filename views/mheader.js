const mheader = function(n){
	return `
	 <input type="hidden" id="sess" value="${n.sess?n.sess:'no'}" />
<header class="mheader">
  <h1><a href="/">Chatikon</a></h1>
  <p><h2>Чатикон — стриминговая платформа для веселого досуга</h2><br><h3>Браузерные игры с трансляцией</h3></p>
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
