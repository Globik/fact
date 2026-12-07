const login = function(n){
	
	return ` <a href="#."  class="overlay" id="login"></a>
    <output id="loginoutput" class="popi">
        <div class="modal-header">Авторизация / Регистрация</div>
       <br> <br>
        <div class="modal-body">
          <div class="error-message" id="errormsg"></div>
         <form name="formlogin" id="myform">
            <label for="name" style="margin-top: 5px;">Имя</label>
            <input  name="username" type="text" placeholder="Введите Логин" id="name" required minlength="2" maxlength="20">

            <label for="name">Пароль</label>
            <input  name="userpassword" type="password" autocomplete="on" placeholder="Введите пароль" id="password" required minlength="2" maxlength="20"/>
			 <div><button  class="login-button" name="drin" id="btnlogin">Войти</button></div>
            <div><button class="register-button" name="reg" id="btnregister">Зарегистрироваться</button> 
            
             <label class="report-option2">
    <input type="checkbox" required id="checkPol" name="checkpol"><span class="checkbox-custom2"></span>
    <span class="option-text">Я даю согласие на обработку моих персональных данных в соответствии с 
    <a href="/consent" class="modern-link" target="_blank">Согласием на обработку персональных данных</a> 
    и <br><a href="/privacy" class="modern-link" target="_blank">Политикой обработки персональных данных</a>, 
    а также принимаю <a href="/terms" class="modern-link" target="_blank">Пользовательское соглашение</a>.</span>
  </label>
            </div>
           </form> </div>
    </output>`;
}
module.exports = { login }
