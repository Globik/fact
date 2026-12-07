const is_wallet = false;
const {kuk}=require('./kuk.js');
const  footer=function(n){
	return `<footer id="myfooter">
  © 2026 Chatikon — живые стримы и браузерные игры
  <div class="contacts-wrapper">
  <a class="modern-link" href="/games">Игры</a><a class="modern-link" href="/rouletka">Чат-рулетка</a>
 ${is_wallet?` <a href="/wallet">Криптокошелек</a>
  <a href="/developers">Разработчикам</a>`:''}
  </div>
<div class="contacts-wrapper">
  <!-- Email -->
  <a href="mailto:chatikon411@gmail.com" class="contact-link email">
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
    </svg>
    chatikon411@gmail.com
  </a>

  <!-- Telegram -->
  <a href="https://t.me/Globik2" class="contact-link telegram" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/>
    </svg>
    @Globik2
  </a>
</div>
 <div class="contacts-wrapper">
  <a class="modern-link" href="/privacy" target="_blank">Privacy</a><a class="modern-link" href="/terms" target="_blank">Terms</a><a class="modern-link" href="/consent" target="_blank">О персональных данных</a>
  </div>
</footer>${kuk(n)}`;
}
module.exports={footer}
