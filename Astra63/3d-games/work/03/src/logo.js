export function logo() {
 const glyphs=[
 'M9 0H64V21H23V32H54L64 42V81L55 91H0V69H41V57H10L0 47V10Z',
 'M0 0H23V34H29L42 0H67L50 44L68 91H42L29 56H23V91H0Z',
 'M0 0H24L33 31L43 0H67L46 55V91H20V55Z',
 'M0 0H53L63 9V36L55 44L65 52V81L55 91H0ZM23 18V35H40V18ZM23 54V72H41V54Z',
 'M12 0H53L65 12V79L53 91H12L0 79V12ZM24 21V70H41V21Z',
 'M0 0H24V69H41V0H65V79L54 91H11L0 79Z',
 'M0 0H22L44 43V0H65V91H42L21 49V91H0Z',
 'M0 0H45L65 18V73L45 91H0ZM24 21V70H36L41 65V26L36 21Z'
 ]
 const paths=glyphs.map((d,i)=>{
   const y=Math.round((i-3.5)**2*1.5)
   return '<path transform="translate('+(18+76*i)+' '+(103+y)+') rotate('+((i-3.5)*2.05)+' 32 54)" d="'+d+'"/>'
 }).join('')
 return `<svg viewBox="0 0 636 261" role="img" aria-label="Skybound">
 <defs>
  <linearGradient id="ivory" x2="0%" y2="100%"><stop offset="0" stop-color="#fff"/><stop offset=".53" stop-color="#fffeeb"/><stop offset=".54" stop-color="#ffefb6"/><stop offset="1" stop-color="#ffcd51"/></linearGradient>
  <g id="letters" fill-rule="evenodd">${paths}</g>
  <path id="wing" d="M314 65L251 36H193L209 55H229L220 59L239 75H254L249 79L266 91H318Z"/>
  <path id="star" d="M0-17 4-5 13 0 4 5 0 17 -4 5 -13 0 -4-5Z"/>
 </defs>
 <g stroke-linejoin="round" stroke="#14355d">
  <g stroke-width="7" fill="url(#ivory)">
    <use href="#wing"/><use href="#wing" transform="translate(636) scale(-1 1)"/>
  </g>
  <path d="M318 7L363 53 318 112 273 53Z" fill="#f9aa16" stroke-width="9"/>
  <path d="M318 18L352 53 318 97 284 53Z" fill="#15cdff" stroke="#fff8ba" stroke-width="6"/>
  <path d="M318 23L346 53 318 92Z" stroke="none" fill="#0084e7"/>
  <path d="M318 23L346 53H290Z" stroke="none" fill="#68f5ff"/>
  <use href="#star" transform="translate(309 45) scale(.74)" fill="white" stroke="none"/>
  <use href="#letters" y="15" fill="#14355d" stroke-width="19"/>
  <use href="#letters" fill="#14355d" stroke-width="19"/>
  <use href="#letters" y="10" fill="#ca641d" stroke-width="4"/>
  <use href="#letters" y="5" fill="#f29922" stroke-width="4"/>
  <use href="#letters" fill="url(#ivory)" stroke="#fff7d9" stroke-width="2"/>
 </g>
 <g fill="#ffdf47" stroke="#fffecc" stroke-width="2"><use href="#star" x="128" y="70"/><use href="#star" x="494" y="55"/><use href="#star" transform="translate(540 80) scale(.65)"/><use href="#star" transform="translate(166 41) scale(.56)"/></g>
 </svg>`
}
