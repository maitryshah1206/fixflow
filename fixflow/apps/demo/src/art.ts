import type { Product } from "./catalog";
const keys = Array.from({ length: 5 }, (_, r) =>
  Array.from({ length: 12 }, (_, c) => {
    if (r === 4 && c > 2 && c < 8) return "";
    const x = 51 + c * 16,
      y = 85 + r * 16,
      w = r === 4 && c === 2 ? 94 : 14;
    return (
      '<rect x="' +
      x +
      '" y="' +
      (y + 2) +
      '" width="' +
      w +
      '" height="14" rx="3" fill="#a99f90"/><rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="13" rx="3" fill="' +
      ((r === 0 && c === 0) || (c === 11 && r === 2)
        ? "#ce7653"
        : r === 0 || c === 0 || c === 11
          ? "#d4c7b2"
          : "#fff9e9") +
      '"/>'
    );
  }).join(""),
).join("");
const drawings: Record<string, string> = {
  studio: `<g transform="rotate(-20 150 120)">
<path d="M67 145V108a83 83 0 0 1 166 0v37" fill="none" stroke="#223b32" stroke-width="19"/>
<path d="M67 146V105a83 83 0 0 1 166 0v41" fill="none" stroke="url(#metal)" stroke-width="11"/>
<path d="M73 79C95 7 205 7 227 79" stroke="#21483b" stroke-width="25" fill="none" stroke-linecap="round"/>
<path d="M73 76C97 4 204 4 226 76" stroke="#608270" stroke-width="4" fill="none" stroke-linecap="round"/>
${[false, true].map((flip) => '<g transform="' + (flip ? "translate(300 0) scale(-1 1)" : "") + '"><rect x="48" y="119" width="48" height="83" rx="23" fill="url(#forest)"/><rect x="79" y="112" width="31" height="99" rx="15" fill="#132e28"/><rect x="88" y="114" width="23" height="95" rx="12" fill="url(#forest)"/><ellipse cx="58" cy="159" rx="12" ry="31" fill="#4e7766"/><path d="M60 142v32" stroke="#739383" stroke-width="2"/></g>').join("")}</g>`,
  keys:
    '<g transform="rotate(-15 150 120) skewX(3)"><rect x="40" y="78" width="209" height="101" rx="10" fill="#a19482"/><rect x="40" y="74" width="209" height="99" rx="10" fill="#e3dac6"/>' +
    keys +
    "</g>",
  beam: '<ellipse cx="128" cy="200" rx="63" ry="14" fill="#b45027"/><ellipse cx="128" cy="194" rx="63" ry="13" fill="#ee9560"/><path d="M128 193 91 95l67-43" stroke="#b45d39" stroke-width="10" fill="none"/><circle cx="91" cy="95" r="11" fill="#f59763"/><g transform="rotate(-32 190 80)"><rect x="171" y="19" rx="10" width="38" height="34" fill="#ba5933"/><path d="M125 101Q135 33 190 33T255 101Z" fill="url(#orange)"/><ellipse cx="190" cy="101" rx="65" ry="11" fill="#ffd7ab"/><ellipse cx="190" cy="101" rx="22" ry="8" fill="#fffbea"/></g>',
  sound:
    '<g transform="rotate(-13 150 120)"><path d="M218 96Q287 6 207 41L187 76" fill="none" stroke="#51677e" stroke-width="9"/><rect x="49" y="54" width="202" height="137" rx="60" fill="#1a3146"/><rect x="49" y="50" width="202" height="130" rx="60" fill="#3d5876"/><rect x="50" y="51" width="200" height="128" rx="60" fill="url(#mesh)"/><rect x="118" y="101" width="64" height="29" rx="14" fill="#1a3048"/><path d="M132 115h9m9-5v10m9-5h9" stroke="white" stroke-width="2"/></g>',
  time: '<g transform="rotate(24 150 120)"><rect x="116" y="6" width="68" height="228" rx="20" fill="#aa95c6"/><rect x="124" y="6" width="52" height="228" rx="14" fill="#c4b4da"/><rect x="206" y="110" width="15" height="20" rx="5" fill="#6b5e83"/><circle cx="150" cy="120" r="65" fill="url(#metal)"/><circle cx="150" cy="120" r="56" fill="#f9f6ff" stroke="#55476c" stroke-width="3"/><circle cx="150" cy="120" r="47" stroke-width="5" stroke="#997fb7" stroke-dasharray="2.6 22" fill="none"/><path d="M125 115 150 120 163 85" fill="none" stroke="#352948" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="120" r="5" fill="#be7958"/></g>',
  book: '<g transform="rotate(-17 150 120)"><rect x="83" y="28" width="139" height="192" rx="9" fill="#405333"/><rect x="88" y="24" width="132" height="191" rx="8" fill="#fffbe6"/><rect x="81" y="19" width="139" height="189" rx="8" fill="#637749"/><path d="M92 20v188" stroke="#53673a" stroke-width="4"/><path d="M200 19v190" stroke="#2e492d" stroke-width="8"/><path d="M113 68h61m-61 7h42" stroke="#d7ce96" stroke-width="2"/><path d="M177 208v21l6-5 6 5v-21" fill="#d38b5b"/></g>',
};
export function art(product: Product) {
  return `<svg class="art" viewBox="0 0 300 240" role="img" aria-label="${product.color} ${product.name}"><defs>
<linearGradient id="metal" x2="1" y2=".3"><stop stop-color="#718681"/><stop offset=".35" stop-color="#faf7ef"/><stop offset=".7" stop-color="#818e89"/><stop offset="1" stop-color="#bec5c0"/></linearGradient>
<linearGradient id="forest" x2="1" y2=".2"><stop stop-color="#496a5c"/><stop offset=".5" stop-color="#2a5043"/><stop offset="1" stop-color="#112e26"/></linearGradient>
<linearGradient id="orange"><stop stop-color="#af4926"/><stop offset=".6" stop-color="#f39259"/><stop offset="1" stop-color="#f9ad7a"/></linearGradient>
<pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#192c44"/></pattern></defs>${drawings[product.id]}</svg>`.replace(
    /(id="|url\(#)(metal|forest|orange|mesh)/g,
    "$1" + product.id + "-$2",
  );
}
