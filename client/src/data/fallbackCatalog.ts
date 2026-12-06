import type { Product, RunwayLook } from "@/types";

export const INITIAL_PRODUCTS: Product[] = [
  {
    "_id": "67a000000000000000000001",
    "title": "Alder 520 GSM Loopback Hoodie",
    "slug": "alder-520-gsm-loopback-hoodie",
    "sku": "KLD-HD-01",
    "category": "hoodies",
    "subtitle": "520 GSM brushed loopback cotton · Double-lined hood",
    "description": "Cut with a boxy dropped shoulder from custom-milled 520 GSM combed loopback fleece. Built with a zero-drawcord double-layered hood and reinforced 2x2 ribbed cuffs.",
    "fabricSpec": {
      "gsm": "520 GSM",
      "material": "100% Organic Ring-Spun Loopback Cotton",
      "thermalRating": "-5°C to 12°C",
      "fit": "Boxy cropped, dropped shoulder",
      "care": "Cold gentle wash inside out, dry flat"
    },
    "price": 125,
    "images": [
      {
        "url": "/images/p01-cedar.webp",
        "alt": "Alder 520 GSM Loopback Hoodie flat-lay in Cedar",
        "isPrimary": true
      },
      {
        "url": "/images/p01-hover.webp",
        "alt": "Alder 520 GSM Loopback Hoodie in Cedar worn layered",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Cedar",
        "hex": "#9E5A38",
        "image": "/images/p01-cedar.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 12
      },
      {
        "label": "M",
        "stock": 18
      },
      {
        "label": "L",
        "stock": 14
      },
      {
        "label": "XL",
        "stock": 8
      }
    ],
    "featured": true,
    "isNewArrival": true,
    "lookbookIndex": 0,
    "tags": [
      "520 gsm",
      "loopback",
      "hoodie",
      "boxy",
      "cedar"
    ],
    "totalStock": 52
  },
  {
    "_id": "67a000000000000000000002",
    "title": "Nord 520 GSM Raglan Zip Hoodie",
    "slug": "nord-520-gsm-raglan-zip-hoodie",
    "sku": "KLD-HD-02",
    "category": "hoodies",
    "subtitle": "520 GSM heavyweight fleece · Two-way brushed metal zip",
    "description": "Constructed with articulated raglan sleeves in 520 GSM heavyweight fleece for layered winter mobility. Finished with a two-way Excella matte zipper and concealed welt pockets.",
    "fabricSpec": {
      "gsm": "520 GSM",
      "material": "100% Brushed Combed Cotton Fleece",
      "thermalRating": "-6°C to 10°C",
      "fit": "Relaxed architectural raglan",
      "care": "Cold wash zipped, dry flat"
    },
    "price": 135,
    "images": [
      {
        "url": "/images/p02-oat.webp",
        "alt": "Nord 520 GSM Raglan Zip Hoodie in Oat Stone studio view",
        "isPrimary": true
      },
      {
        "url": "/images/p02-hover.webp",
        "alt": "Nord 520 GSM Raglan Zip Hoodie layered under puffer",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Oat Stone",
        "hex": "#C2A894",
        "image": "/images/p02-oat.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 9
      },
      {
        "label": "M",
        "stock": 14
      },
      {
        "label": "L",
        "stock": 10
      },
      {
        "label": "XL",
        "stock": 2
      }
    ],
    "featured": true,
    "isNewArrival": true,
    "lookbookIndex": 3,
    "tags": [
      "520 gsm",
      "zip hoodie",
      "raglan",
      "heavyweight"
    ],
    "totalStock": 35
  },
  {
    "_id": "67a000000000000000000003",
    "title": "Tarn Boxy Fleece Pullover",
    "slug": "tarn-boxy-fleece-pullover",
    "sku": "KLD-HD-03",
    "category": "hoodies",
    "subtitle": "480 GSM garment-dyed cotton · Cross-grain side gussets",
    "description": "Garment-dyed 480 GSM reverse-weave fleece engineered with cross-grain side panels to eliminate vertical shrinkage. Dense kangaroo pocket with bar-tack reinforcement.",
    "fabricSpec": {
      "gsm": "480 GSM",
      "material": "100% Reverse-Weave Combed Cotton",
      "thermalRating": "-2°C to 14°C",
      "fit": "Boxy wide block",
      "care": "Machine wash cold, line dry"
    },
    "price": 110,
    "images": [
      {
        "url": "/images/p03-chalk.webp",
        "alt": "Tarn Boxy Fleece Pullover in Stone Chalk studio view",
        "isPrimary": true
      },
      {
        "url": "/images/p03-hover.webp",
        "alt": "Tarn Boxy Fleece Pullover rear block silhouette",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Stone Chalk",
        "hex": "#EAE5DC",
        "image": "/images/p03-chalk.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 7
      },
      {
        "label": "M",
        "stock": 11
      },
      {
        "label": "L",
        "stock": 6
      },
      {
        "label": "XL",
        "stock": 4
      }
    ],
    "featured": false,
    "isNewArrival": false,
    "lookbookIndex": null,
    "tags": [
      "hoodie",
      "reverse weave",
      "480 gsm",
      "chalk"
    ],
    "totalStock": 28
  },
  {
    "_id": "67a000000000000000000004",
    "title": "Kestrel Raw-Hem Alpine Hoodie",
    "slug": "kestrel-raw-hem-alpine-hoodie",
    "sku": "KLD-HD-04",
    "category": "hoodies",
    "subtitle": "500 GSM unbrushed French terry · Cropped waist",
    "description": "Knitted from dense 500 GSM unbrushed French terry with a structured cropped hem that layers cleanly over shirting. Features high-collar storm hood construction.",
    "fabricSpec": {
      "gsm": "500 GSM",
      "material": "100% Organic French Terry Cotton",
      "thermalRating": "0°C to 15°C",
      "fit": "Cropped boxy cut",
      "care": "Cold gentle cycle, lay flat"
    },
    "price": 95,
    "images": [
      {
        "url": "/images/p04-obsidian.webp",
        "alt": "Kestrel Raw-Hem Alpine Hoodie in Obsidian Black studio view",
        "isPrimary": true
      },
      {
        "url": "/images/p04-hover.webp",
        "alt": "Kestrel Raw-Hem Alpine Hoodie profile silhouette",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Obsidian",
        "hex": "#151413",
        "image": "/images/p04-obsidian.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 15
      },
      {
        "label": "M",
        "stock": 12
      },
      {
        "label": "L",
        "stock": 9
      },
      {
        "label": "XL",
        "stock": 0
      }
    ],
    "featured": false,
    "isNewArrival": true,
    "lookbookIndex": null,
    "tags": [
      "500 gsm",
      "french terry",
      "cropped hoodie",
      "obsidian"
    ],
    "totalStock": 36
  },
  {
    "_id": "67a000000000000000000005",
    "title": "Soren Extra-Fine Merino Rib Sweater",
    "slug": "soren-extra-fine-merino-rib-sweater",
    "sku": "KLD-SW-01",
    "category": "sweaters",
    "subtitle": "100% Extra-Fine 19.5μm Merino · 5-gauge fisherman rib",
    "description": "Spun from Italian 19.5-micron extra-fine merino wool in a lofty 5-gauge full-cardigan rib. Saddle shoulders drape naturally while retaining core warmth beneath outerwear.",
    "fabricSpec": {
      "gsm": "440 GSM",
      "material": "100% Extra-Fine Italian Merino Wool",
      "thermalRating": "-12°C to 6°C",
      "fit": "Relaxed saddle shoulder",
      "care": "Hand wash cold, reshape and dry flat"
    },
    "price": 145,
    "images": [
      {
        "url": "/images/p05-oatmeal.webp",
        "alt": "Soren Extra-Fine Merino Rib Sweater isolated flat-lay in Oatmeal",
        "isPrimary": true
      },
      {
        "url": "/images/p05-hover.webp",
        "alt": "Soren Extra-Fine Merino Rib Sweater ribbed knit stitch detail",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Oatmeal",
        "hex": "#D6CFC4",
        "image": "/images/p05-oatmeal.webp"
      },
      {
        "name": "Espresso",
        "hex": "#5A3F2B",
        "image": "/images/p05-espresso.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 10
      },
      {
        "label": "M",
        "stock": 16
      },
      {
        "label": "L",
        "stock": 12
      },
      {
        "label": "XL",
        "stock": 5
      }
    ],
    "featured": true,
    "isNewArrival": true,
    "lookbookIndex": 0,
    "tags": [
      "merino",
      "ribbed sweater",
      "knitwear",
      "winter"
    ],
    "totalStock": 43
  },
  {
    "_id": "67a000000000000000000006",
    "title": "Vester Brushed Alpaca Crewneck",
    "slug": "vester-brushed-alpaca-crewneck",
    "sku": "KLD-SW-02",
    "category": "sweaters",
    "subtitle": "65% Baby Alpaca / 35% Merino · Lofted halo finish",
    "description": "Brushed Peruvian baby alpaca blended with virgin merino for cloud-light insulation without bulk. Seamless tubular collar with doubled rib cuff recovery.",
    "fabricSpec": {
      "gsm": "380 GSM",
      "material": "65% Baby Alpaca, 35% Extra-Fine Merino",
      "thermalRating": "-10°C to 8°C",
      "fit": "Slightly oversized drape",
      "care": "Cool hand wash or dry clean"
    },
    "price": 155,
    "images": [
      {
        "url": "/images/p06-camel.webp",
        "alt": "Vester Brushed Alpaca Crewneck draped on studio chair",
        "isPrimary": true
      },
      {
        "url": "/images/p06-hover.webp",
        "alt": "Vester Brushed Alpaca Crewneck brushed texture view",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Camel",
        "hex": "#B47652",
        "image": "/images/p06-camel.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 6
      },
      {
        "label": "M",
        "stock": 9
      },
      {
        "label": "L",
        "stock": 3
      },
      {
        "label": "XL",
        "stock": 4
      }
    ],
    "featured": false,
    "isNewArrival": false,
    "lookbookIndex": null,
    "tags": [
      "alpaca",
      "merino",
      "crewneck",
      "sweater"
    ],
    "totalStock": 22
  },
  {
    "_id": "67a000000000000000000007",
    "title": "Lune Thermal Merino Mock-Neck",
    "slug": "lune-thermal-merino-mock-neck",
    "sku": "KLD-SW-03",
    "category": "sweaters",
    "subtitle": "12-gauge interlock merino · High architectural collar",
    "description": "Fine 12-gauge interlock-knit merino engineered specifically as a high-collar mid-layer under tailored wool coats. Breathable moisture regulation in sub-zero transit.",
    "fabricSpec": {
      "gsm": "320 GSM",
      "material": "100% Extra-Fine Merino Interlock",
      "thermalRating": "-8°C to 10°C",
      "fit": "Tailored modular mid-layer",
      "care": "Wool cycle 30°C, dry flat"
    },
    "price": 120,
    "images": [
      {
        "url": "/images/p07-chalk.webp",
        "alt": "Lune Thermal Merino Mock-Neck isolated studio flat-lay in Warm Sand",
        "isPrimary": true
      },
      {
        "url": "/images/p07-hover.webp",
        "alt": "Lune Thermal Merino Mock-Neck ribbed mock collar detail",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Warm Sand",
        "hex": "#C8AE92",
        "image": "/images/p07-chalk.webp"
      },
      {
        "name": "Charcoal",
        "hex": "#272625",
        "image": "/images/p07-charcoal.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 14
      },
      {
        "label": "M",
        "stock": 19
      },
      {
        "label": "L",
        "stock": 13
      },
      {
        "label": "XL",
        "stock": 7
      }
    ],
    "featured": false,
    "isNewArrival": true,
    "lookbookIndex": 2,
    "tags": [
      "mock neck",
      "merino",
      "base layer",
      "knitwear"
    ],
    "totalStock": 53
  },
  {
    "_id": "67a000000000000000000008",
    "title": "Elda Cable-Knit Undyed Turtleneck",
    "slug": "elda-cable-knit-undyed-turtleneck",
    "sku": "KLD-SW-04",
    "category": "sweaters",
    "subtitle": "100% Undyed Corriedale Wool · Architectural twist stitch",
    "description": "Knitted from unbleached natural fleece in a geometric vertical cable pattern. Fold-over ribbed turtleneck seals drafts at high altitude.",
    "fabricSpec": {
      "gsm": "490 GSM",
      "material": "100% Undyed Heritage Wool",
      "thermalRating": "-14°C to 4°C",
      "fit": "Structured winter fit",
      "care": "Air after wear, cold hand wash only"
    },
    "price": 110,
    "images": [
      {
        "url": "/images/p08-ivory.webp",
        "alt": "Elda Cable-Knit Undyed Turtleneck isolated flat-lay in Undyed Ivory",
        "isPrimary": true
      },
      {
        "url": "/images/p08-hover.webp",
        "alt": "Elda Cable-Knit Undyed Turtleneck vertical twist cable weave detail",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Undyed Ivory",
        "hex": "#F0EBE1",
        "image": "/images/p08-ivory.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 8
      },
      {
        "label": "M",
        "stock": 11
      },
      {
        "label": "L",
        "stock": 8
      },
      {
        "label": "XL",
        "stock": 3
      }
    ],
    "featured": false,
    "isNewArrival": false,
    "lookbookIndex": 4,
    "tags": [
      "turtleneck",
      "cable knit",
      "undyed wool"
    ],
    "totalStock": 30
  },
  {
    "_id": "67a000000000000000000009",
    "title": "Valen Merino Ribbed Balaclava",
    "slug": "valen-merino-ribbed-balaclava",
    "sku": "KLD-HW-01",
    "category": "headwear",
    "subtitle": "100% Extra-Fine Merino · Articulated drop-chin hood",
    "description": "Full-coverage ribbed merino balaclava engineered with an anatomical hinged face opening that converts cleanly into a neck gaiter. Zero itch against bare skin.",
    "fabricSpec": {
      "gsm": "340 GSM",
      "material": "100% Extra-Fine Merino Wool",
      "thermalRating": "-20°C to 2°C",
      "fit": "Articulated One Size stretch",
      "care": "Cold hand wash, dry flat"
    },
    "price": 55,
    "images": [
      {
        "url": "/images/p09-taupe.webp",
        "alt": "Valen Merino Ribbed Balaclava studio sculpted form",
        "isPrimary": true
      },
      {
        "url": "/images/p09-hover.webp",
        "alt": "Valen Merino Ribbed Balaclava worn on Look 02 model",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Taupe Stone",
        "hex": "#8D8377",
        "image": "/images/p09-taupe.webp"
      },
      {
        "name": "Charcoal",
        "hex": "#272625",
        "image": "/images/p09-charcoal.webp"
      }
    ],
    "sizes": [
      {
        "label": "ONE SIZE",
        "stock": 26
      }
    ],
    "featured": true,
    "isNewArrival": true,
    "lookbookIndex": 1,
    "tags": [
      "balaclava",
      "merino",
      "headwear",
      "winter cap"
    ],
    "totalStock": 26
  },
  {
    "_id": "67a000000000000000000010",
    "title": "Kors Thermal Knit Monkey Cap",
    "slug": "kors-thermal-knit-monkey-cap",
    "sku": "KLD-HW-02",
    "category": "headwear",
    "subtitle": "Double-layer brushed merino · Integrated ear & neck shield",
    "description": "Inspired by alpine expedition monkey caps, featuring a wind-baffled double-knit crown and extended throat collar. Locks in warmth under parka hoods.",
    "fabricSpec": {
      "gsm": "380 GSM",
      "material": "85% Extra-Fine Merino, 15% Recycled Polyamide",
      "thermalRating": "-22°C to 0°C",
      "fit": "Contoured One Size",
      "care": "Cold wool wash, lay flat"
    },
    "price": 60,
    "images": [
      {
        "url": "/images/p10-obsidian.webp",
        "alt": "Kors Thermal Knit Monkey Cap storm face shield view",
        "isPrimary": true
      },
      {
        "url": "/images/p10-hover.webp",
        "alt": "Kors Thermal Knit Monkey Cap ribbed neck collar detail",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Charcoal",
        "hex": "#2B2A28",
        "image": "/images/p10-obsidian.webp"
      }
    ],
    "sizes": [
      {
        "label": "ONE SIZE",
        "stock": 19
      }
    ],
    "featured": true,
    "isNewArrival": true,
    "lookbookIndex": null,
    "tags": [
      "monkey cap",
      "balaclava",
      "thermal",
      "headwear"
    ],
    "totalStock": 19
  },
  {
    "_id": "67a000000000000000000011",
    "title": "Bram Cashmere-Merino Fisherman Beanie",
    "slug": "bram-cashmere-merino-fisherman-beanie",
    "sku": "KLD-HW-03",
    "category": "headwear",
    "subtitle": "70% Merino / 30% Cashmere · Triple-turn ribbed cuff",
    "description": "Shallow architectural fisherman silhouette knitted on seamless circular machines with a triple-folded wind-resistant brow cuff. Soft cashmere inner face.",
    "fabricSpec": {
      "gsm": "310 GSM",
      "material": "70% Extra-Fine Merino, 30% Inner-Mongolian Cashmere",
      "thermalRating": "-12°C to 6°C",
      "fit": "Shallow turn-up One Size",
      "care": "Hand wash cool, dry flat"
    },
    "price": 45,
    "images": [
      {
        "url": "/images/p11-slate.webp",
        "alt": "Bram Cashmere-Merino Fisherman Beanie heather slate ribbed knit",
        "isPrimary": true
      },
      {
        "url": "/images/p11-hover.webp",
        "alt": "Bram Cashmere-Merino Fisherman Beanie worn on Look 05",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Slate",
        "hex": "#7A7974",
        "image": "/images/p11-slate.webp"
      },
      {
        "name": "Obsidian",
        "hex": "#151413",
        "image": "/images/p11-obsidian.webp"
      }
    ],
    "sizes": [
      {
        "label": "ONE SIZE",
        "stock": 30
      }
    ],
    "featured": false,
    "isNewArrival": false,
    "lookbookIndex": 4,
    "tags": [
      "beanie",
      "cashmere",
      "fisherman",
      "headwear"
    ],
    "totalStock": 30
  },
  {
    "_id": "67a000000000000000000012",
    "title": "Maren Waffle-Knit Alpine Watch Cap",
    "slug": "maren-waffle-knit-alpine-watch-cap",
    "sku": "KLD-HW-04",
    "category": "headwear",
    "subtitle": "100% Combed Merino Waffle · Six-dart crown finish",
    "description": "High-loft thermal waffle stitch engineered to trap warm air pockets without overheating indoors. Finished with a clean six-dart crown and tonal woven tab.",
    "fabricSpec": {
      "gsm": "290 GSM",
      "material": "100% Combed Merino Wool",
      "thermalRating": "-8°C to 8°C",
      "fit": "Mid-depth One Size",
      "care": "Gentle hand wash cold"
    },
    "price": 38,
    "images": [
      {
        "url": "/images/p12-cedar.webp",
        "alt": "Maren Waffle-Knit Alpine Watch Cap cedar knit silhouette",
        "isPrimary": true
      },
      {
        "url": "/images/p12-hover.webp",
        "alt": "Maren Waffle-Knit Alpine Watch Cap ribbed turn-up detail",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Amber Cedar",
        "hex": "#C2834A",
        "image": "/images/p12-cedar.webp"
      }
    ],
    "sizes": [
      {
        "label": "ONE SIZE",
        "stock": 22
      }
    ],
    "featured": false,
    "isNewArrival": true,
    "lookbookIndex": null,
    "tags": [
      "watch cap",
      "beanie",
      "waffle knit",
      "headwear"
    ],
    "totalStock": 22
  },
  {
    "_id": "67a000000000000000000013",
    "title": "Bergen Double-Faced Wool Overcoat",
    "slug": "bergen-double-faced-wool-overcoat",
    "sku": "KLD-OW-01",
    "category": "outerwear",
    "subtitle": "780 GSM double-faced virgin wool · Unlined hand-felled seams",
    "description": "Tailored from 780 GSM double-faced virgin wool with hand-finished split seams that drape effortlessly over heavyweight hoodies. Horn button closure and deep storm welt pockets.",
    "fabricSpec": {
      "gsm": "780 GSM",
      "material": "90% Virgin Wool, 10% Cashmere Double-Faced Melton",
      "thermalRating": "-12°C to 8°C",
      "fit": "Generous overcoat silhouette",
      "care": "Specialist dry clean only"
    },
    "price": 265,
    "images": [
      {
        "url": "/images/p13-camel.webp",
        "alt": "Bergen Double-Faced Wool Overcoat isolated studio flat-lay in Camel",
        "isPrimary": true
      },
      {
        "url": "/images/p13-hover.webp",
        "alt": "Bergen Double-Faced Wool Overcoat tailored lapel & horn button detail",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Camel",
        "hex": "#B89778",
        "image": "/images/p13-camel.webp"
      },
      {
        "name": "Stone Melange",
        "hex": "#8F8A82",
        "image": "/images/p13-stone.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 6
      },
      {
        "label": "M",
        "stock": 10
      },
      {
        "label": "L",
        "stock": 8
      },
      {
        "label": "XL",
        "stock": 3
      }
    ],
    "featured": true,
    "isNewArrival": true,
    "lookbookIndex": 0,
    "tags": [
      "overcoat",
      "wool coat",
      "780 gsm",
      "outerwear"
    ],
    "totalStock": 27
  },
  {
    "_id": "67a000000000000000000014",
    "title": "Svalbard 700-Fill Down Puffer",
    "slug": "svalbard-700-fill-down-puffer",
    "sku": "KLD-OW-02",
    "category": "outerwear",
    "subtitle": "RDS 700-fill recycled down · Matte ripstop shell",
    "description": "Baffled with 700-fill-power RDS recycled down inside a windproof matte nylon ripstop shell. Internal snow skirt, fleece-lined handwarmer pockets, and storm placket.",
    "fabricSpec": {
      "gsm": "310 GSM Shell + 700-Fill Down",
      "material": "100% Recycled Matte Ripstop / 90/10 Duck Down",
      "thermalRating": "-25°C to 0°C",
      "fit": "Boxy insulated winter cut",
      "care": "Cold delicate wash, tumble dry low with wool balls"
    },
    "price": 245,
    "images": [
      {
        "url": "/images/p14-obsidian.webp",
        "alt": "Svalbard 700-Fill Down Puffer isolated flat-lay in Matte Obsidian",
        "isPrimary": true
      },
      {
        "url": "/images/p14-hover.webp",
        "alt": "Svalbard 700-Fill Down Puffer high funnel storm collar detail",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Obsidian",
        "hex": "#151413",
        "image": "/images/p14-obsidian.webp"
      },
      {
        "name": "Slate",
        "hex": "#5E6265",
        "image": "/images/p14-slate.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 5
      },
      {
        "label": "M",
        "stock": 9
      },
      {
        "label": "L",
        "stock": 7
      },
      {
        "label": "XL",
        "stock": 2
      }
    ],
    "featured": false,
    "isNewArrival": true,
    "lookbookIndex": 3,
    "tags": [
      "puffer",
      "down jacket",
      "outerwear",
      "insulated"
    ],
    "totalStock": 23
  },
  {
    "_id": "67a000000000000000000015",
    "title": "Fjord Three-Layer Storm Parka",
    "slug": "fjord-three-layer-storm-parka",
    "sku": "KLD-OW-03",
    "category": "outerwear",
    "subtitle": "20,000mm waterproof membrane · Ultrasonic taped seams",
    "description": "Engineered with a breathable 3-layer storm membrane and ultrasonically welded seams for relentless sleet and wind protection. Articulated storm visor and two-way zip.",
    "fabricSpec": {
      "gsm": "295 GSM 3L Membrane",
      "material": "100% Recycled Technical Polyamide + PU Membrane",
      "thermalRating": "-15°C to 8°C (layered)",
      "fit": "Longline technical shell",
      "care": "Wipe clean or cold gentle wash, no softener"
    },
    "price": 280,
    "images": [
      {
        "url": "/images/p15-obsidian.webp",
        "alt": "Fjord Three-Layer Storm Parka dark architectural cut",
        "isPrimary": true
      },
      {
        "url": "/images/p15-hover.webp",
        "alt": "Fjord Three-Layer Storm Parka storm closure outdoor view",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Obsidian",
        "hex": "#151413",
        "image": "/images/p15-obsidian.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 4
      },
      {
        "label": "M",
        "stock": 8
      },
      {
        "label": "L",
        "stock": 6
      },
      {
        "label": "XL",
        "stock": 4
      }
    ],
    "featured": false,
    "isNewArrival": false,
    "lookbookIndex": null,
    "tags": [
      "parka",
      "waterproof",
      "shell",
      "outerwear"
    ],
    "totalStock": 22
  },
  {
    "_id": "67a000000000000000000016",
    "title": "Oslo Belted Wool Field Jacket",
    "slug": "oslo-belted-wool-field-jacket",
    "sku": "KLD-OW-04",
    "category": "outerwear",
    "subtitle": "640 GSM boiled merino wool · Utility bellows pockets",
    "description": "Dense boiled merino wool shrugs off light snow while offering structured drape between blazer and field coat. Features concealed horn buttons and storm throat tab.",
    "fabricSpec": {
      "gsm": "640 GSM",
      "material": "100% Boiled Merino Wool",
      "thermalRating": "-6°C to 10°C",
      "fit": "Relaxed mid-thigh length",
      "care": "Dry clean only, steam lightly"
    },
    "price": 195,
    "images": [
      {
        "url": "/images/p16-moss.webp",
        "alt": "Oslo Belted Wool Field Jacket isolated studio flat-lay in Moss",
        "isPrimary": true
      },
      {
        "url": "/images/p16-hover.webp",
        "alt": "Oslo Belted Wool Field Jacket utility bellows pockets & horn button detail",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Moss",
        "hex": "#3F4A37",
        "image": "/images/p16-moss.webp"
      }
    ],
    "sizes": [
      {
        "label": "S",
        "stock": 7
      },
      {
        "label": "M",
        "stock": 11
      },
      {
        "label": "L",
        "stock": 5
      },
      {
        "label": "XL",
        "stock": 3
      }
    ],
    "featured": false,
    "isNewArrival": false,
    "lookbookIndex": 1,
    "tags": [
      "wool jacket",
      "field jacket",
      "outerwear"
    ],
    "totalStock": 26
  },
  {
    "_id": "67a000000000000000000017",
    "title": "Alta Oversized Boucle Wool Scarf",
    "slug": "alta-oversized-boucle-wool-scarf",
    "sku": "KLD-AC-01",
    "category": "accessories",
    "subtitle": "220 × 45 cm brushed wool-alpaca · Hand-knotted fringe",
    "description": "Generously proportioned alpine wrap woven in lofty brushed merino-alpaca bouclé for multi-turn neck insulation. Finished with clean selvedge edges and hand-twisted fringe.",
    "fabricSpec": {
      "gsm": "410 GSM",
      "material": "75% Extra-Fine Merino, 25% Brushed Alpaca",
      "thermalRating": "-18°C to 5°C",
      "fit": "220 × 45 cm Oversized",
      "care": "Dry clean or cold wool soak"
    },
    "price": 65,
    "images": [
      {
        "url": "/images/p17-oatmeal.webp",
        "alt": "Alta Oversized Boucle Wool Scarf isolated oatmeal brushed wool wrap",
        "isPrimary": true
      },
      {
        "url": "/images/p17-hover.webp",
        "alt": "Alta Oversized Boucle Wool Scarf hand-twisted fringe & bouclé weave",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Oatmeal",
        "hex": "#D8CFC2",
        "image": "/images/p17-oatmeal.webp"
      }
    ],
    "sizes": [
      {
        "label": "ONE SIZE",
        "stock": 24
      }
    ],
    "featured": false,
    "isNewArrival": true,
    "lookbookIndex": 4,
    "tags": [
      "scarf",
      "boucle",
      "alpaca",
      "accessories"
    ],
    "totalStock": 24
  },
  {
    "_id": "67a000000000000000000018",
    "title": "Tundra Merino Fingerless Wristwarmers",
    "slug": "tundra-merino-fingerless-wristwarmers",
    "sku": "KLD-AC-02",
    "category": "accessories",
    "subtitle": "100% Extra-Fine Ribbed Merino · Seamless thumb gusset",
    "description": "Full-ribbed merino wristwarmers engineered for cold-weather commuting and device control without removing layers. Reinforced rolled edge prevents fraying.",
    "fabricSpec": {
      "gsm": "300 GSM",
      "material": "100% Extra-Fine Merino Wool",
      "thermalRating": "-10°C to 8°C",
      "fit": "Stretch One Size",
      "care": "Cold hand wash, dry flat"
    },
    "price": 35,
    "images": [
      {
        "url": "/images/p18-oat.webp",
        "alt": "Tundra Merino Fingerless Wristwarmers ribbed knit cuff",
        "isPrimary": true
      },
      {
        "url": "/images/p18-hover.webp",
        "alt": "Tundra Merino Fingerless Wristwarmers alpine snow knit",
        "isPrimary": false
      }
    ],
    "colors": [
      {
        "name": "Oat Chalk",
        "hex": "#D9CFC6",
        "image": "/images/p18-oat.webp"
      }
    ],
    "sizes": [
      {
        "label": "ONE SIZE",
        "stock": 34
      }
    ],
    "featured": false,
    "isNewArrival": false,
    "lookbookIndex": null,
    "tags": [
      "gloves",
      "wristwarmers",
      "merino",
      "accessories"
    ],
    "totalStock": 34
  }
];

const LOOK_META = [
  {
    index: 0,
    code: '01 / 05',
    title: 'ALPINE HEAVYWEIGHT',
    subtitle: 'Bergen 780 GSM Camel Overcoat over Alder 520 GSM Hoodie & Merino Knit',
    thermalRange: '-10°C TO 5°C',
    heroImage: '/images/runway-01.webp',
    productSlugs: [
      'bergen-double-faced-wool-overcoat',
      'alder-520-gsm-loopback-hoodie',
      'soren-extra-fine-merino-rib-sweater',
    ],
  },
  {
    index: 1,
    code: '02 / 05',
    title: 'HIGHLAND THERMAL KNIT',
    subtitle: 'Valen Merino Balaclava, Thermal Knit Layer & Oslo Boiled Wool Field Jacket',
    thermalRange: '-15°C TO 2°C',
    heroImage: '/images/runway-02.webp',
    productSlugs: [
      'valen-merino-ribbed-balaclava',
      'lune-thermal-merino-mock-neck',
      'oslo-belted-wool-field-jacket',
    ],
  },
  {
    index: 2,
    code: '03 / 05',
    title: 'STONE OVERCOAT ARCHITECTURE',
    subtitle: 'Double-Faced Wool Overcoat over 12-Gauge Merino Mock-Neck',
    thermalRange: '-8°C TO 8°C',
    heroImage: '/images/runway-03.webp',
    productSlugs: [
      'bergen-double-faced-wool-overcoat',
      'lune-thermal-merino-mock-neck',
    ],
  },
  {
    index: 3,
    code: '04 / 05',
    title: 'OBSIDIAN STORM SHELL',
    subtitle: 'Svalbard 700-Fill Down Puffer over Nord 520 GSM Raglan Zip Hoodie',
    thermalRange: '-18°C TO 0°C',
    heroImage: '/images/runway-04.webp',
    productSlugs: [
      'svalbard-700-fill-down-puffer',
      'nord-520-gsm-raglan-zip-hoodie',
    ],
  },
  {
    index: 4,
    code: '05 / 05',
    title: 'IVORY MERINO MONOLITH',
    subtitle: 'Elda Cable-Knit Turtleneck, Alta Bouclé Scarf & Bram Fisherman Beanie',
    thermalRange: '-12°C TO 4°C',
    heroImage: '/images/runway-05.webp',
    productSlugs: [
      'elda-cable-knit-undyed-turtleneck',
      'alta-oversized-boucle-wool-scarf',
      'bram-cashmere-merino-fisherman-beanie',
    ],
  },
];

export const INITIAL_LOOKS: RunwayLook[] = LOOK_META.map((meta) => ({
  index: meta.index,
  code: meta.code,
  title: meta.title,
  subtitle: meta.subtitle,
  thermalRange: meta.thermalRange,
  heroImage: meta.heroImage,
  pieces: meta.productSlugs
    .map((slug) => INITIAL_PRODUCTS.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p)),
}));
