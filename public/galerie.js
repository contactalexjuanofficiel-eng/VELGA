const photos = {
  "colette": [
    [
      "84",
      "Noir · devant"
    ],
    [
      "85",
      "Noir · dos"
    ],
    [
      "86",
      "Blanc · devant et dos"
    ]
  ],
  "rosalie": [
    [
      "86",
      "Noir · dos"
    ],
    [
      "90",
      "Rose vif · à plat"
    ]
  ],
  "ondine": [
    [
      "85",
      "Noir · à plat"
    ],
    [
      "87",
      "Blanc · dos"
    ]
  ],
  "minuit": [
    [
      "87",
      "Noir · détail du tulle"
    ]
  ],
  "amande": [
    [
      "97",
      "Rose · sur mannequin"
    ]
  ],
  "mirage": [
    [
      "89",
      "Rouge · devant"
    ]
  ],
  "eclipse": [
    [
      "86",
      "Noir · devant"
    ]
  ],
  "flore": [
    [
      "97",
      "Rouge · sur mannequin"
    ]
  ],
  "carmen": [
    [
      "85",
      "Vert · autre pose"
    ]
  ],
  "rivage": [
    [
      "92",
      "Rose · dos"
    ]
  ]
};
const details = { eclipse:'Noir · à plat', pivoine:'Rose vif · broderie', grenat:'Rouge brique · dos', rivage:'Rose · à plat' };

export function views(p){
  if (!p.photo) return [];
  const shots = [['',p.photo]];
  if (p.detail) shots.push(['detail',details[p.id]]);
  shots.push(...(photos[p.id]||[]));
  // Présenter le coloris envisagé en premier s’il est disponible.
  if(p.id==='colette') shots.push(shots.shift());
  return shots.map(([key,label])=>({src:'img/fleur/'+p.id+(key?'-'+key:'')+'.png',label}));
}

export function preview(p, view=views(p)[0]){
  return view ? `<img loading="lazy" src="${view.src}" alt="${p.nom} · ${view.label}">`
    : '<span class="f-wait">Photo à venir</span>';
}
