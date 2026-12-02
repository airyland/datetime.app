// Second batch of bespoke landmark icons (same style/helpers as icons.mjs).
const INK = "#101114", ACC = "#CF3416"
const P = (d, x = "") => `<path d="${d}" ${x}/>`
const W = (d) => P(d, 'fill="#fff"')
const C = (d, x = "") => P(d, `stroke="${ACC}" ${x}`)
const CW = (d) => P(d, `fill="#fff" stroke="${ACC}"`)
const T = (d) => P(d, 'stroke-width="1.5"')
const G = (x1 = 10, x2 = 110) => P(`M${x1} 108H${x2}`)
const disc = (cx, cy, r, op = 0.1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ACC}" fill-opacity="${op}" stroke="none"/>`
const sun = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ACC}" fill-opacity=".09" stroke="${ACC}" stroke-width="1.8"/>`
const circ = (cx, cy, r, f = "#fff", s = INK) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${s}"/>`
const tint = disc(60, 60, 50, 0.09)
const j = (...a) => a.join("")
// onion/pointed dome with finial
const dome = (cx, w, base, h) => j(W(`M${cx - w} ${base}Q${cx - w} ${base - h} ${cx} ${base - h - 6}Q${cx + w} ${base - h} ${cx + w} ${base}Z`), C(`M${cx} ${base - h - 6}V${base - h - 16}`))
const minaret = (x, top) => j(W(`M${x - 4} 108V${top + 10}H${x + 4}V108Z`), W(`M${x - 6} ${top + 10}H${x + 6}L${x} ${top - 6}Z`))

export const EXTRA2 = {
  brisbane: ["Koala", [tint, circ(34, 36, 14, INK, INK), circ(86, 36, 14, INK, INK), circ(60, 62, 36), `<ellipse cx="60" cy="68" rx="9" ry="13" fill="${INK}"/>`, circ(46, 54, 3, INK, INK), circ(74, 54, 3, INK, INK), C("M50 90Q60 96 70 90"), P("M20 108H100")].join("")],
  wellington: ["The Beehive", [tint, W("M30 108V88H90V108Z"), W("M38 88V68H82V88Z"), W("M46 68V50H74V68Z"), W("M52 50V38H68V50Z"), C("M60 38V22"), T("M30 98H90M38 78H82M46 59H74"), P("M20 108H100")].join("")],
  lima: ["Colonial balcony", [tint, W("M22 108V30H98V108Z"), W("M34 56H86V84H34Z"), W("M30 84H90V90H30Z"), C("M30 56L60 40L90 56"), T("M34 70H86M44 56V84M54 56V84M66 56V84M76 56V84"), P("M52 108V96H68V108")].join("")],
  lagos: ["Lekki–Ikoyi cable-stayed bridge", [tint, W("M55 24H65V100H55Z"), C("M60 28L14 94M60 28L106 94M60 40L26 94M60 40L94 94M60 52L40 94M60 52L80 94"), P("M8 96H112"), P("M8 108Q34 100 60 108T112 108")].join("")],
  "tel-aviv": ["Bauhaus building", [tint, W("M28 108V46H78Q92 46 92 62V108Z"), W("M22 62H72V68H22ZM22 80H72V86H22Z"), T("M40 46V108M92 80H98"), W("M44 92H62V108H44Z"), P("M14 108H106")].join("")],
  "kuwait-city": ["Kuwait Towers", [tint, W("M42 108L46 44H50L48 108ZM71 108L72 56H76L78 108Z"), circ(48, 36, 14), `<circle cx="48" cy="36" r="14" fill="none" stroke="${ACC}" stroke-dasharray="4 4"/>`, circ(74, 54, 9), C("M48 22V8M74 45V30"), P("M32 108H92")].join("")],
  denver: ["Rocky Mountains and pines", [tint, W("M6 98L40 42L58 70L76 36L114 98Z"), C("M34 52L40 42L46 52ZM70 48L76 36L82 48"), ...[18, 98].map((x) => W(`M${x} 108V96M${x - 8} 96L${x} 78L${x + 8} 96Z`)), P("M6 108H114")].join("")],
  "san-diego": ["Point Loma lighthouse", [tint, W("M50 108V54L54 40H66L70 54V108Z"), W("M52 40V32H68V40Z"), C("M60 32V20M44 24L52 28M76 24L68 28"), T("M50 70H70M50 88H70"), P("M10 108Q35 100 60 108T110 108")].join("")],
  anchorage: ["Aurora over mountains", [W("M6 100L38 56L56 80L76 48L114 100Z"), C("M10 34Q40 12 62 30T112 26"), C("M14 46Q44 26 66 42T114 40", 'opacity=".5"'), P("M6 108H114")].join("")],
  montreal: ["Biosphere geodesic dome", [tint, circ(60, 58, 38), P("M22 58H98M60 20V96M30 36L90 80M90 36L30 80", 'stroke-width="1.5"'), T("M32 44Q60 58 88 44M32 72Q60 58 88 72"), P("M40 108H80M60 96V108")].join("")],
  edmonton: ["Oil pumpjack", [tint, W("M54 108L60 62L66 108Z"), P("M26 64L88 52"), W("M24 58L34 56L40 70L26 70Z"), P("M88 52V74L92 80"), C("M32 62L26 100"), W("M72 106V92H90V106Z"), P("M16 108H104")].join("")],
  guadalajara: ["Charro sombrero", [tint, W("M44 74Q44 40 60 36Q76 40 76 74Z"), W("M10 80Q40 68 44 74H76Q80 68 110 80Q96 96 60 96Q24 96 10 80Z"), C("M44 62Q60 68 76 62"), T("M16 82Q60 90 104 82")].join("")],
  monterrey: ["Cerro de la Silla", [tint, W("M6 100L26 70Q34 50 44 54Q52 70 60 76Q68 70 78 48Q90 44 98 70L114 100Z"), C("M44 54L52 66M78 48L70 62"), T("M16 108H104"), P("M6 108H114")].join("")],
  "panama-city": ["Ship in canal lock", [tint, W("M14 70H106V92H14Z"), W("M30 70L34 58H86L92 70Z"), `<rect x="40" y="38" width="12" height="20" fill="#fff" stroke="${ACC}"/>`, `<rect x="54" y="38" width="12" height="20" fill="#fff" stroke="${INK}"/>`, `<rect x="68" y="44" width="12" height="14" fill="#fff" stroke="${ACC}"/>`, P("M6 108H114"), T("M6 98Q30 92 60 98T114 98")].join("")],
  kingston: ["Reggae sound system", [tint, W("M24 108V28H62V108Z"), circ(43, 48, 9), circ(43, 80, 14), C("M43 74V86M37 80H49"), `<path d="M72 54Q82 64 72 74M80 46Q96 64 80 82" fill="none" stroke="${ACC}"/>`, P("M14 108H110")].join("")],
  "guatemala-city": ["Resplendent quetzal", [tint, W("M58 28Q76 24 80 44Q84 62 66 72Q50 80 46 62Q44 40 58 28Z"), circ(62, 40, 2, INK, INK), P("M44 28Q50 22 56 26", ""), `<path d="M62 74Q60 96 44 108M66 74Q72 98 92 106" fill="none" stroke="${ACC}" stroke-width="3"/>`, C("M46 56Q58 70 70 58", ""), P("M80 34L88 36L80 40")].join("")],
  copenhagen: ["Nyhavn gabled houses", [tint, W("M14 108V58L24 46L34 58V108Z"), W("M34 108V50L46 36L58 50V108Z"), W("M58 108V62L70 46L82 62V108Z"), W("M82 108V54L92 42L102 54V108Z"), T("M20 70H28M20 86H28M40 62H52M40 80H52M64 76H76M88 66H96M88 84H96"), C("M6 108H114")].join("")],
  sofia: ["Vitosha mountain and church dome", [tint, W("M6 98Q40 40 70 56Q92 66 114 98Z"), W("M38 98V84H62V98Z"), dome(50, 12, 84, 8), P("M6 108H114")].join("")],
  belgrade: ["Temple of Saint Sava", [tint, W("M26 108V70H94V108Z"), W("M42 70Q42 36 60 32Q78 36 78 70Z"), C("M60 32V16M54 22H66"), W("M26 70Q26 54 40 50M94 70Q94 54 80 50", ""), T("M42 108V80M54 108V80M66 108V80M78 108V80"), P("M16 108H104")].join("")],
  zagreb: ["Zagreb Cathedral spires", [tint, W("M30 108V58H90V108Z"), W("M34 58L40 6L46 58Z"), W("M74 58L80 6L86 58Z"), T("M40 20V58M80 20V58M46 108V76M60 108V76M74 108V76"), P("M52 108V86Q60 70 68 86V108"), P("M22 108H98")].join("")],
  frankfurt: ["Römer stepped gables", [tint, W("M20 108V62L32 50L44 62V108Z"), W("M44 108V50L52 42L60 34L68 42L76 50V108Z"), W("M76 108V62L88 50L100 62V108Z"), C("M60 34V18"), T("M26 72H38M26 88H38M82 72H94M82 88H94M52 62H68M52 80H68"), P("M12 108H108")].join("")],
  vilnius: ["Gediminas Tower", [tint, W("M6 108Q40 70 60 70Q80 70 114 108Z"), W("M46 70V44H74V70Z"), W("M42 44H78L72 36H48Z"), C("M60 36V16L72 22L60 28"), T("M54 70V54M66 70V54M54 52H66"), P("M6 108H114")].join("")],
  riga: ["Rooster on spire", [tint, W("M50 108V70H70V108Z"), W("M54 70L60 28L66 70Z"), C("M60 28V14"), `<path d="M46 14Q52 6 58 10L66 8L64 14Q72 14 70 22Q64 18 60 16Q52 20 46 14Z" fill="#fff" stroke="${ACC}"/>`, T("M52 90H68"), P("M30 108H90")].join("")],
  tallinn: ["Medieval wall and towers", [tint, W("M10 108V70H110V108Z"), W("M24 70V44H44V70Z"), W("M76 70V44H96V70Z"), C("M22 44L34 16L46 44ZM74 44L86 16L98 44Z"), P("M50 108V90Q60 78 70 90V108"), T("M10 82H110M32 56V62M86 56V62")].join("")],
  tashkent: ["Tashkent TV Tower", [tint, W("M50 108L58 60H62L70 108Z"), W("M44 48H76L72 60H48Z"), W("M50 38H70V48H50Z"), C("M60 38V10"), T("M54 84H66"), P("M36 108H84")].join("")],
  almaty: ["Almaty apple", [tint, W("M60 98C30 98 22 66 38 52C46 44 56 46 60 52C64 46 74 44 82 52C98 66 90 98 60 98Z"), C("M60 50Q60 34 66 26"), W("M66 30Q82 22 92 32Q78 40 66 30Z"), P("M12 108H108")].join("")],
  baghdad: ["Date palm", [sun(84, 34, 14), P("M56 108Q50 80 58 46"), W("M58 46Q40 36 24 50Q42 44 58 46Z"), W("M58 46Q44 28 30 28Q48 30 58 46Z"), W("M58 46Q72 28 90 32Q72 36 58 46Z"), W("M58 46Q78 44 92 58Q74 50 58 46Z"), W("M58 46Q56 28 62 14Q68 30 58 46Z"), circ(54, 56, 4, ACC, ACC), circ(62, 58, 4, ACC, ACC), P("M24 108H92")].join("")],
  beirut: ["Pigeon Rocks", [tint, W("M16 108Q18 56 38 50Q50 50 52 70Q54 86 52 108Z"), W("M72 108Q70 70 80 56Q96 50 100 108Z"), P("M52 108Q52 80 60 80Q70 82 72 108"), P("M6 108H114"), T("M10 98Q30 92 50 98T90 98T114 94")].join("")],
  amman: ["Roman Theatre", [tint, W("M12 100Q60 22 108 100Z"), `<path d="M24 100Q60 48 96 100M34 100Q60 64 86 100M44 100Q60 80 76 100" fill="none" stroke="${INK}" stroke-width="1.5"/>`, W("M38 108V100H82V108Z"), C("M60 100V74"), P("M10 108H110")].join("")],
  adelaide: ["Cricket bat and ball", [tint, W("M40 24L56 20L74 78L58 84Z"), W("M60 82L70 80L76 100L66 104Z"), T("M50 36L66 32"), circ(88, 36, 11, "#fff", ACC), C("M80 32Q88 38 96 32M80 40Q88 46 96 40", 'stroke-width="1.4"'), P("M20 108H100")].join("")],
  darwin: ["Uluru", [sun(90, 30, 12), W("M8 100Q10 70 30 64Q56 52 82 64Q106 70 112 100Z"), T("M30 84Q60 74 90 84M24 96Q60 88 98 96"), C("M44 64Q60 58 76 64"), P("M6 108H114")].join("")],
  hobart: ["Dolerite columns, Mount Wellington", [tint, ...[18, 32, 46, 60, 74, 88].map((x, i) => W(`M${x} 100V${52 - (i === 2 || i === 3 ? 20 : i % 2 ? 6 : 0)}H${x + 14}V100Z`)), C("M44 32H74"), P("M10 108H110")].join("")],
  christchurch: ["Christchurch Cathedral", [tint, W("M34 108V66H86V108Z"), W("M46 66V40H74V66Z"), C("M46 40L60 8L74 40Z"), circ(60, 54, 7, "#fff", ACC), P("M52 108V90Q60 78 68 90V108"), T("M34 80H46M74 80H86"), P("M24 108H96")].join("")],
  "port-moresby": ["Bird-of-paradise", [tint, W("M50 38Q58 28 68 36Q74 46 62 54Q48 56 50 38Z"), circ(63, 40, 2, INK, INK), P("M68 36L78 34L70 42"), `<path d="M52 54Q40 80 24 100M58 56Q56 84 52 106M64 54Q76 80 96 90" fill="none" stroke="${ACC}" stroke-width="2.4"/>`, P("M54 50L62 76L58 100"), P("M20 108H100")].join("")],
  caracas: ["Parque Central twin towers", [tint, W("M26 108V30H52V108Z"), W("M68 108V30H94V108Z"), T("M26 44H52M26 58H52M26 72H52M26 86H52M68 44H94M68 58H94M68 72H94M68 86H94"), C("M52 98H68"), P("M16 108H104")].join("")],
  "la-paz": ["Illimani peak and Andean houses", [tint, W("M6 100L48 36L68 64L82 48L114 100Z"), C("M40 48L48 36L60 54L52 58L46 52Z"), W("M14 108V96H34V108ZM38 108V98H56V108ZM60 108V94H82V108Z"), P("M6 108H114")].join("")],
  montevideo: ["Palacio Salvo", [tint, W("M40 108V60H80V108Z"), W("M46 60V42H74V60Z"), W("M52 42V30H68V42Z"), C("M60 30V12"), circ(60, 24, 3, "#fff", ACC), T("M40 76H80M40 92H80M50 60V108M70 60V108"), P("M28 108H92")].join("")],
  asuncion: ["Ñandutí lace", [tint, circ(60, 60, 40, "none"), circ(60, 60, 28, "none"), circ(60, 60, 14, "none"), ...range8().map((a) => P(`M60 60L${60 + 40 * Math.cos(a)} ${60 + 40 * Math.sin(a)}`, 'stroke-width="1.5"')), circ(60, 60, 4, ACC, ACC)].join("")],
  medellin: ["Metrocable gondola", [tint, W("M6 100L36 64L64 80L92 44L114 100Z"), C("M8 40L112 18"), P("M60 29V40"), W("M48 40H72V58H48Z"), T("M54 40V58M66 40V58"), P("M6 108H114")].join("")],
  "addis-ababa": ["Ethiopian coffee pot", [tint, W("M42 54Q30 78 38 98H82Q90 78 78 54Z"), W("M46 54Q46 36 60 34Q74 36 74 54Z"), W("M60 34Q60 20 74 16L84 22"), C("M44 74H76"), P("M26 108H94"), P("M80 62Q96 60 94 80")].join("")],
  algiers: ["Maqam Echahid monument", [tint, W("M60 100Q46 60 40 18Q56 32 60 40Q64 32 80 18Q74 60 60 100Z"), W("M40 100Q22 66 18 34Q36 52 40 70Z"), W("M80 100Q98 66 102 34Q84 52 80 70Z"), C("M60 100V108"), P("M16 108H104")].join("")],
  tunis: ["Sidi Bou Said door", [tint, W("M30 108V50Q30 20 60 20Q90 50 90 108Z"), W("M42 108V62Q42 44 60 44Q78 44 78 62V108Z"), ...[52, 60, 68].flatMap((x) => [62, 76, 90].map((y) => circ(x, y, 1.6, INK, INK))), C("M30 50Q60 8 90 50", ""), P("M20 108H100")].join("")],
  kinshasa: ["Congo river paddle steamer", [tint, W("M12 86H98L88 100H24Z"), W("M30 86V66H80V86Z"), W("M40 66V50H70V66Z"), C("M52 50V30M64 50V34"), T("M30 76H80"), W("M98 80Q112 80 112 94Q102 94 98 86Z"), P("M6 108H114")].join("")],
  luanda: ["Baobab tree", [tint, W("M46 108Q52 80 50 60Q38 56 34 44M74 108Q68 80 70 60Q82 56 86 44M50 60H70"), W("M46 108Q50 80 48 62H72Q70 80 74 108Z"), P("M48 62Q30 52 24 38M72 62Q90 52 96 38M60 62Q56 40 44 30M60 62Q64 40 76 30"), C("M20 34Q30 22 40 28M80 28Q90 22 100 34"), P("M30 108H90")].join("")],
  dakar: ["African Renaissance Monument", [tint, W("M16 108Q40 86 60 86Q80 86 104 108Z"), W("M52 86V52H68V86Z"), circ(60, 42, 7), C("M68 56Q80 42 88 22"), W("M60 66Q40 62 38 48L48 52Z"), P("M30 108H90")].join("")],
  kampala: ["Grey crowned crane", [tint, W("M46 108V84Q44 64 62 62Q84 62 84 78Q84 94 74 96L68 108"), P("M62 62Q56 50 62 36Q64 24 72 24L84 28L72 32"), circ(70, 29, 1.8, INK, INK), `<path d="M62 22Q58 10 54 8M66 22Q66 8 66 4M70 22Q74 10 78 8" stroke="${ACC}" fill="none"/>`, P("M74 96V108M26 108H96")].join("")],
  harare: ["Great Zimbabwe tower", [tint, W("M14 108Q14 66 34 62H86Q106 66 106 108Z"), W("M52 62L56 24H64L68 62Z"), T("M54 40H66M52 52H68M14 96H106M20 82H100"), P("M54 108V94H66V108"), C("M56 24H64")].join("")],
  dakar_unused: undefined,
  abidjan: ["Pyramide building", [tint, W("M10 108L60 26L110 108Z"), T("M60 26V108M40 90H80M30 98H90M50 66L70 66M42 78H78"), C("M60 26V12"), P("M10 108H110")].join("")],
}
delete EXTRA2.dakar_unused
function range8() { return Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4) }
