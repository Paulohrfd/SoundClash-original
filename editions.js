/* Game routes and themed editions for SoundClash.
   Editions are filters over the existing track list (by artist), so no new tracks are needed.
   Used by the browser (window.SoundClashEditions) and by build-pages.js (Node). */
(() => {
  "use strict";

  // Main modes. `mode` = value of track.mode to keep (null = every track).
  const ROUTES = [
    { slug: "general", name: "Músicas Gerais", label: "MÚSICAS GERAIS", emoji: "🎶", mode: null, desc: "Todas as músicas do SoundClash em um só torneio." },
    { slug: "international", name: "Músicas Internacionais", label: "MÚSICAS INTERNACIONAIS", emoji: "🌎", mode: "international", desc: "Só músicas internacionais: pop, rap, rock e mais." },
    { slug: "brazil", name: "Músicas Brasileiras", label: "MÚSICAS BRASILEIRAS", emoji: "🔥", mode: "brazil", desc: "Só músicas brasileiras: funk, trap, forró, rock, pagode e mais." }
  ];

  // Themed editions (artist filters). Each one must keep at least 16 tracks.
  const EDITIONS = [
    { slug: "forro", name: "Forró e Arrocha", emoji: "🪗", mode: "brazil", desc: "Calcinha Preta, Banda Magníficos, Conde do Forró e outros clássicos do forró e do arrocha.",
      match: "calcinha preta|forró|magníficos|aveloz|conde do forró|forrozão|moleca|jammil|alceu|zé vaqueiro|xand|felipe amorim|vaquejada|luiz caldas|eskine|elino|bartô|fernando mendes|parangolé|safadão|léo foguete|talita mel|desejo de menina" },
    { slug: "funk", name: "Funk", emoji: "🔊", mode: "brazil", desc: "Os bailes e os hits do funk brasileiro.",
      match: "mc |dj |pedro sampaio|furacão|puterrier|the box|kevinho|fioti|mcs " },
    { slug: "trap", name: "Trap BR", emoji: "💎", mode: "brazil", desc: "Matuê, Teto, WIU, Veigh e o melhor do trap nacional.",
      match: "matuê|teto|wiu|veigh|kayblack|nagalli|orochi|oruam|xamã|brandão85|tz da coronel|l3ozin|borges|mainstreet|choji|abbot|dallass|vulgo fk|valhalla" },
    { slug: "rock-br", name: "Rock Nacional", emoji: "🎸", mode: "brazil", desc: "Legião Urbana, Capital Inicial, Charlie Brown Jr., Raul Seixas e companhia.",
      match: "legião|capital inicial|cpm|paralamas|charlie brown|raul seixas|cazuza|mamonas|jota quest|los hermanos|o rappa|cássia|natiruts|maneva" },
    { slug: "hiphop", name: "Hip-Hop Internacional", emoji: "🎤", mode: "international", desc: "Drake, Kendrick, Eminem, Travis Scott e outros nomes do rap mundial.",
      match: "drake|kanye|travis|eminem|50 cent|kendrick|post malone|xxx|childish|juice|lil |21 savage|future|nicki|ice cube|don toliver|kid cudi|rae|ynw|akon|flo rida|pitbull" },
    { slug: "pop", name: "Pop Internacional", emoji: "⭐", mode: "international", desc: "Bruno Mars, Bieber, Weeknd, Dua Lipa, Rihanna e outros astros do pop.",
      match: "bruno|bieber|maroon|weeknd|katy|ed sheeran|olivia|adele|rihanna|dua|timberlake|harry|taylor|lady gaga|sia|shakira|lorde" },
    { slug: "rock", name: "Rock Internacional", emoji: "🤘", mode: "international", desc: "Queen, Nirvana, Coldplay, Linkin Park, Beatles e outros clássicos do rock.",
      match: "imagine|linkin|coldplay|queen|nirvana|arctic|twenty one|tame|beatles|pink floyd|abba|foster|onerepublic" }
  ];

  const ALL = ROUTES.concat(EDITIONS);
  const find = slug => ALL.find(r => r.slug === slug) || null;

  function select(slug, tracks) {
    const r = find(slug);
    if (!r) return tracks;
    let list = r.mode ? tracks.filter(t => t.mode === r.mode) : tracks;
    if (r.match) {
      const re = new RegExp(r.match, "i");
      list = list.filter(t => re.test(t.artist));
    }
    return list;
  }

  const api = {
    ROUTES, EDITIONS, ALL, find, select,
    has: slug => !!find(slug),
    label: slug => { const r = find(slug); return r ? (r.label || r.name.toUpperCase()) : null; }
  };

  if (typeof window !== "undefined") window.SoundClashEditions = api;
  if (typeof module !== "undefined") module.exports = api;
})();
