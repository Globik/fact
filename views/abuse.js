const abuse=function(n){
return `<a href="#."  class="overlay" id="abuse"></a>
    <output id="abuseoutput" class="popi">
<div class="report-card">
  <h3 class="report-title">Пожаловаться на трансляцию</h3>
  <p class="report-subtitle">Выберите причину:</p>
  
  <form class="report-form" id="abuseform" name="reportform">
    <label class="report-option">
      <input type="radio" name="reason" value="sex">
     <!-- <span class="checkbox-custom"></span> -->
      <span class="option-text">Сексуальный контент</span>
    </label>

    <label class="report-option">
      <input type="radio" name="reason" value="violence">
    
      <span class="option-text">Насилие или шокирующий контент</span>
    </label>

    <label class="report-option">
      <input type="radio" name="reason" value="drugs">
      
      <span class="option-text">Пропаганда наркотиков</span>
    </label>

    <label class="report-option">
      <input type="radio" name="reason" value="minor">
     
      <span class="option-text">Несовершеннолетний в кадре</span>
    </label>

    <label class="report-option">
      <input type="radio" name="reason" value="other">
     
      <span class="option-text">Иное</span>
    </label>

    <button type="submit" class="report-submit">Отправить жалобу</button>
  </form>
</div></output>`;
}
module.exports={abuse};
