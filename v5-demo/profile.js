'use strict';

// Корректируем кадрирование исходных портретов, в том числе горизонтальных.
const profileCrops={
 'dalgatova-soltanat-ibragimovna':'--face-x:91%',
 'murachuev-mirza-azhubovich':'--face-y:5%',
 'magomedov-omardibir-magomedovich':'--face-y:35%;--scale:1.15',
 'nurieva':'--scale:1.37;--face-y:25%',
 'saidova-aminat-shamilovna':'--scale:1.14;--face-y:34%',
 'tereschenko':'--scale:1.22;--face-y:18%',
 'tamaeva-fatima-arslanovna':'--face-y:5%',
 'surkhayeva':'--face-x:14%;--face-y:44%',
 'shaxcinova':'--face-x:24%;--face-y:38%'
};

function showProfile(id,focusSpec=''){
 const d=doctors[id],canBook=d.specs.length>0;
 if(byRole(focusSpec))focusSpec='';
 // Сохраняем правило из прайса: показываем сумму лишь при однозначном совпадении.
 const [service,price]=canBook?docRate(d,focusSpec).split(' · '):[];
 const fee=canBook?`<p class="profile-fee">${esc(service)}${price?` <strong>${esc(price)}</strong>`:''}</p>`:'';
 const action=canBook?
  `<button class="pill solid" data-specialty="${esc(focusSpec)}" data-docbook="${esc(String(id))}">Записаться к врачу ${icon('right')}</button>`:
  `<button class="pill solid" data-callback>Заказать звонок ${icon('phone')}</button>`;
 const description=d.desc.replace(/\s+([,.])/g,'$1').replace(/,(?=\S)/g,', ').replace('акушер- гинеколог','акушер-гинеколог').replace('L7” Врач','L7». Врач');
 show(canBook?'О враче':'Руководство L7',`
  <article class="profile">
   <div class="profile-text">
    <h3>${heading(d)}</h3>
    <p class="profile-role">${esc(description)}</p>
    ${fee}
    ${action}
    <a class="more" href="https://mammo-center.ru/komanda-l7/${encodeURIComponent(d.slug)}/" target="_blank" rel="noopener">Профиль на сайте L7 ${icon('up')}</a>
   </div>
   <div class="profile-photo" style="${profileCrops[d.slug]||''}">${photo(d)}</div>
  </article>`);
}
