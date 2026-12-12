"use strict";

// The browser preference is a default. A deliberate choice is stored separately
// from the save slot, and the start form also carries it to file:// sessions.
const salonLanguage=(()=>{
  const original=typeof module==="undefined"?salonCatalog:require("./catalog.js");
  const key="princess.salon.language.v1";
  const supported=code=>code==="ko" || code==="en";
  function detect(languages) {
    for (const tag of languages) {
      const code=String(tag).toLowerCase().split(/[-_]/)[0];
      if (supported(code)) return code;
    }
    return "en";
  }
  function preferred() {
    const query=new URLSearchParams(location.search).get("lang");
    if (supported(query)) return query;
    try {
      const saved=localStorage.getItem(key);
      if (supported(saved)) return saved;
    } catch {}
    return detect([...(navigator.languages||[]),navigator.language]);
  }
  function remember(lang) {
    if (!supported(lang)) return;
    try {localStorage.setItem(key,lang);} catch {}
  }

  const seasons={
    Spring:["Spring","Petals","Petals drifted onto the windowsill."],
    Garden:["Summer","Sunny","The hydrangeas are so blue today!"],
    Autumn:["Autumn","Leaves","Shall we press a maple leaf in a book?"],
    Winter:["Winter","Snow","What should we name that snowman?"]
  };
  const suits={
    Aqua:["Aqua Breeze","The lace flutters with every breeze."],
    Rose:["Rose Tea","Two sugar cubes in your rose tea?"],
    Meadow:["Daisy Picnic","Come outside! I’ll make you a daisy ring."],
    Midnight:["Starlight Ball","May I have the first dance tonight?"],
    Cranberry:["Berry Red Coat","I pinned a gold snowflake to my beret."],
    Library:["Library Afternoon","This sweater makes me sleepy when I read."],
    Frost:["Snowflake Waltz","Tiny ice flowers bloom along the hem."],
    Pine:["Pinewood Walk","How many pine cones will fit in this bag?"],
    Blush:["Strawberry Milk","My earmuffs even keep my cheeks warm."],
    Academy:["Winter Academy","Music class is first. Shall we go together?"],
    Alpine:["Honey Duffle","I can run as fast as I like in these trousers!"],
    Amethyst:["Amethyst Night","The gold thread sparkles like starlight."]
  };
  const english={
    ...original,
    poses:["Default","Wave","Delight","Thinking","Welcome","Bow","Cheer","Bloom","Pout","Surprise","Sweet Dreams","Hooray"],
    seasons:original.seasons.map(item=>{
      const [name,weather,line]=seasons[item.key];
      return {...item,name,weather,line};
    }),
    suits:original.suits.map(item=>{
      const [name,line]=suits[item.key];
      return {...item,name,line};
    })
  };
  const catalog=lang=>lang==="en"?english:original;
  return {catalog,detect,preferred,remember};
})();
if(typeof module!=="undefined") module.exports=salonLanguage;
