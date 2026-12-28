import { FILM } from "@/lib/film";

// Lays the home page out as a film before its first paint when motion is
// allowed and the GPU is up to it (the layout's boot script has already set
// html.lite on a weak one: see GPU_CHECK). The director starts the film; if it
// has not within 6s, the page falls back to the still stack of scenes. Other
// pages never get the class.
const code = `(function(){var d=document.documentElement;try{if(d.classList.contains("lite"))return;if(matchMedia(${JSON.stringify(FILM)}).matches){d.classList.add("motion");setTimeout(function(){if(!window.__nawwaFilm)d.classList.remove("motion")},6000)}}catch(e){}})()`;

export function FilmBoot() {
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
