// WhatsApp ബട്ടൺ. നമ്പർ കിട്ടുമ്പോൾ താഴത്തെ വരിയിൽ രാജ്യ code സഹിതം, + ഇല്ലാതെ എഴുതുക (ഉദാ: '973XXXXXXXX').
// ഇപ്പോൾ ഒഴിഞ്ഞുകിടക്കുന്നു: ഏതെങ്കിലും random നമ്പർ ഇട്ടാൽ അത് മറ്റാരുടെയെങ്കിലും ആകാം.
const WHATSAPP = '';

document.querySelectorAll('.whatsapp').forEach(button => button.addEventListener('click', () => {
  if (WHATSAPP) {
    open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello Noor Events, I would like more details.')}`, '_blank', 'noopener');
  } else {
    button.querySelector('small').textContent = 'Number coming soon';
  }
}));
