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
			 <button  class="login-button" id="btnlogin">Войти</button>
            <button class="register-button" id="btnregister">Зарегистрироваться</button> 
           </form> </div>
    </output>`;
}
module.exports = { login }
