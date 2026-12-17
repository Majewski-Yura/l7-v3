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
 phone.addEventListener('input',()=>error(phone));
 consent.addEventListener('change',()=>error(consent));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const digits=phone.value.replace(/[\s().‐‑–—-]/g,'');
  const valid=/^(?:\+?7|8)?[3489]\d{9}$/.test(digits);
  error(phone,valid?'':'Введите номер в формате +7 (900) 000-00-00.');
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
