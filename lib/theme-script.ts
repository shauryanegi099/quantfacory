/** Runs before first paint, so the page never flashes the wrong theme. The lights are down unless the reader turned them on. */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}var d=document.documentElement.dataset;d.theme=t==="light"?"light":"dark";d.js="on"})()`;
