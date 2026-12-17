// Демо быстрой записи. Номер используется только для проверки в форме.
(() => {
 'use strict';
 const form=document.getElementById('quick-form');
 if(!form)return;
 const phone=document.getElementById('quick-phone');
 const consent=document.getElementById('quick-consent');
 const result=document.getElementById('quick-result');

 function error(field,message=''){
  field.setCustomValidity(message);
  field.setAttribute('aria-invalid',String(Boolean(message)));
  document.getElementById(field.id+'-error').textContent=message;
 }
 function reset(){
  form.reset();
  error(phone);
  error(consent);
 }
 // Если клавиатура закрыла поле, сдвигаем страницу лишь на недостающее расстояние.
 function keepPhoneVisible(){
  if(document.activeElement!==phone)return;
  const viewport=window.visualViewport;
  const top=Math.max(document.querySelector('.header').getBoundingClientRect().bottom,viewport.offsetTop)+12;
  const bottom=viewport.offsetTop+viewport.height-12;
  const rect=phone.getBoundingClientRect();
  if(bottom-top>=rect.height&&(rect.top<top||rect.bottom>bottom))
   window.scrollBy({top:rect.top<top?rect.top-top:rect.bottom-bottom,behavior:'instant'});
 }
 window.visualViewport?.addEventListener('resize',keepPhoneVisible);
 phone.addEventListener('input',()=>error(phone));
 consent.addEventListener('change',()=>error(consent));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const digits=phone.value.replace(/[\s().‐‑–—-]/g,'');
  const valid=/^(?:\+?7|8)?[3489]\d{9}$/.test(digits);
  error(phone,valid?'':digits?'Проверьте номер. Пример — +7 (900) 000‑00‑00.':'Укажите ваш номер телефона.');
  error(consent,consent.checked?'':'Подтвердите согласие на обработку персональных данных.');
  if(!valid||!consent.checked){
   (valid?consent:phone).focus();
   return;
  }
  reset();
  form.hidden=true;
  result.hidden=false;
  result.querySelector('h3').focus();
 });
 document.getElementById('quick-again').addEventListener('click',()=>{
  result.hidden=true;
  form.hidden=false;
  phone.focus();
 });
 window.addEventListener('pagehide',reset);
})();
