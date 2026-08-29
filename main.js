const header=document.querySelector('[data-header]');
const menuButton=document.querySelector('[data-menu-button]');
const menu=document.querySelector('[data-menu]');
const bookingForm=document.querySelector('[data-booking-form]');
const dateInput=document.querySelector('[data-date]');
const status=document.querySelector('[data-form-status]');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setMenu(open){menuButton.setAttribute('aria-expanded',String(open));menuButton.querySelector('.sr-only').textContent=open?'Close navigation':'Open navigation';menu.classList.toggle('open',open);document.body.classList.toggle('menu-open',open)}
menuButton.addEventListener('click',()=>setMenu(menuButton.getAttribute('aria-expanded')!=='true'));
menu.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){setMenu(false);menuButton.focus()}});
window.addEventListener('scroll',()=>header.classList.toggle('scrolled',window.scrollY>24),{passive:true});

if(dateInput){const localToday=new Date();localToday.setMinutes(localToday.getMinutes()-localToday.getTimezoneOffset());dateInput.min=localToday.toISOString().slice(0,10)}

bookingForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!bookingForm.reportValidity())return;
  const data=new FormData(bookingForm);
  const requestedDate=new Date(`${data.get('date')}T12:00:00`);
  const readableDate=new Intl.DateTimeFormat('en-KE',{dateStyle:'long'}).format(requestedDate);
  const message=['Hello Legends, I would like to request an appointment.',`Name: ${data.get('name')}`,`Phone: ${data.get('phone')}`,`Service: ${data.get('service')}`,`Preferred date: ${readableDate}`,data.get('notes')?`Notes: ${data.get('notes')}`:''].filter(Boolean).join('\n');
  status.textContent='Opening your SMS app. Review the message before sending; your appointment is not confirmed yet.';
  window.location.href=`sms:+254720783595?body=${encodeURIComponent(message)}`;
});

document.querySelector('[data-year]').textContent=new Date().getFullYear();
if(!reduceMotion&&'IntersectionObserver'in window){document.documentElement.classList.add('reveal-ready');const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}})},{threshold:.12});document.querySelectorAll('[data-reveal]').forEach(element=>observer.observe(element))}else{document.querySelectorAll('[data-reveal]').forEach(element=>element.classList.add('revealed'))}
