const is_wallet = false;
const nav = function(n){
	const lang = n.lang;
	return ` <nav id="navpanel"><div class="nav"><b>Онлайн: <span id="onlineCount">0</span></b>&nbsp;&nbsp;&nbsp; <b id="VKUSERNAME">${n.user?n.user.name:'anon'}</b> </div>
    
    <div id="settings" class="ita" onclick="panelOpen(this);">
  <svg width="50" height="50" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
    <!-- Верхняя линия -->
    <line x1="10" y1="18" x2="40" y2="18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    <!-- Средняя линия -->
    <line x1="10" y1="25" x2="40" y2="25" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    <!-- Нижняя линия -->
    <line x1="10" y1="32" x2="40" y2="32" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  </svg>
    </div>


<ul id="settingspanel">
${n.user && n.user.brole=='admin'?'<li class="settingspanel" onclick="toAdminPanel(this);"><span class="navp">В админку</span></li>':''}
${is_wallet?'<li class="settingspanel"><a class="modern-link" href="/wallet"><span class="navp">Криптокошелек</span></a></li>':''}
<li class="settingspanel"><a class="modern-link" href="/rouletka"><span class="navp">Чат-рулетка</span></a></li>
<li class="settingspanel"><a class="modern-link" href="/games"><span class="navp">Игры</span></a></li>
${n.user?`<li class="settingspanel" onclick="logout(this);"><span class="navp">Выйти</span></li>`:`<li class="settingspanel"><a class="modern-link" href="#login" onclick="panelOpen();"><span class="navp">Войти</span></a></li>`}
</ul>
</nav><script>
var isOpen = false;
function panelOpen(el){
			var settingspanel = document.getElementById("settingspanel");
			if(!isOpen){
			settingspanel.className = "open";
			isOpen = true;
			}else{
				settingspanel.className = "";
				isOpen = false;
			}
		}
		
		</script>	`
}
module.exports = { nav }
 
