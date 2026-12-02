// Hand-drawn city landmark icons. Each entry draws inside a 120x120 box (ground line at y=108)
// and is wrapped into a self-contained tile by generate-city-icons.mjs.
// Helpers: P plain stroke, W white-filled shape, C accent stroke, T thin stroke, CW accent + white fill.

export const INK = "#101114"
export const ACC = "#CF3416"

const P = (d, x = "") => `<path d="${d}" ${x}/>`
const W = (d) => P(d, 'fill="#fff"')
const C = (d, x = "") => P(d, `stroke="${ACC}" ${x}`)
const CW = (d) => P(d, `fill="#fff" stroke="${ACC}"`)
const T = (d) => P(d, 'stroke-width="1.5"')
const G = (x1 = 10, x2 = 110) => P(`M${x1} 108H${x2}`)
const disc = (cx, cy, r, op = 0.1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ACC}" fill-opacity="${op}" stroke="none"/>`
const sun = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ACC}" fill-opacity=".09" stroke="${ACC}" stroke-width="1.8"/>`
const arch = (x, w, top, bot) => `M${x} ${bot}V${top + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${top + w / 2}V${bot}`
const range = (n) => Array.from({ length: n }, (_, i) => i)
const tint = disc(60, 60, 50, 0.09)

/** slug -> [landmark label, svg body] */
export const BESPOKE = {
  "los-angeles": ["Palm tree and sun", [
    sun(84, 38, 15),
    P("M58 108Q55 74 62 46"),
    W("M62 46Q46 36 30 48Q46 42 62 46Z"), W("M62 46Q48 28 36 30Q50 32 62 46Z"), W("M62 46Q70 28 88 30Q74 34 62 46Z"), W("M62 46Q80 40 92 54Q76 48 62 46Z"), W("M62 46Q58 30 62 20Q68 32 62 46Z"),
    G(24, 96),
  ].join("")],
  "san-francisco": ["Golden Gate Bridge", [
    tint,
    W("M35 28H45V108H35Z"), W("M75 28H85V108H75Z"),
    T("M35 48H45M35 68H45M75 48H85M75 68H85"),
    P("M10 88H110"),
    C("M10 90Q38 88 40 28Q60 82 80 28Q82 88 110 90"),
    T("M50 58V88M60 66V88M70 58V88M20 88V88"),
    P("M10 108H110"),
  ].join("")],
  chicago: ["Willis Tower skyline", [
    tint,
    W("M42 108V58H50V40H58V24H66V40H74V58H82V108Z"),
    C("M56 24V10M64 24V10"),
    W("M16 108V78H34V108"), W("M86 108V70H104V108"),
    T("M50 70V108M58 56V108M66 56V108M74 70V108"),
    G(),
  ].join("")],
  toronto: ["CN Tower", [
    disc(60, 60, 50),
    W("M57 108L58.5 56H61.5L63 108Z"),
    W("M46 50H74V58H46Z"), W("M54 42H66V50H54Z"),
    C("M60 42V10"),
    T("M52 108H68"), G(30, 90),
  ].join("")],
  "mexico-city": ["Angel of Independence", [
    tint,
    W("M32 108V98H88V108Z"), W("M40 98V90H80V98Z"),
    W("M54 90V42H66V90Z"), P("M50 42H70"),
    C("M60 38V24M60 30Q46 28 42 16M60 30Q74 28 78 16"), P("M57 24Q60 18 63 24"),
    T("M58 52V90M62 52V90"),
  ].join("")],
  rome: ["Colosseum", [
    W("M12 108V58Q60 38 108 58V108Z"),
    ...range(6).map((i) => C(arch(21 + 14 * i, 8, 62, 74), 'stroke-width="1.5"')),
    ...range(6).map((i) => T(arch(21 + 14 * i, 8, 78, 90))),
    ...range(6).map((i) => T(arch(21 + 14 * i, 8, 94, 108))),
    G(8, 112),
  ].join("")],
  berlin: ["Brandenburg Gate", [
    tint,
    W("M14 46H106V56H14Z"),
    ...[20, 36, 52, 68, 84].map((x) => W(`M${x} 56H${x + 8}V108H${x}Z`)),
    C("M40 46V38H80V46M60 38V28M54 38Q60 24 66 38"),
    P("M12 108H108"),
  ].join("")],
  madrid: ["Puerta de Alcalá", [
    tint,
    W("M16 108V52H104V108Z"),
    P(arch(50, 20, 66, 108)), T(arch(26, 12, 78, 108)), T(arch(82, 12, 78, 108)),
    W("M40 52V42H80V52Z"), C("M40 42L60 28L80 42"),
    T("M16 60H104"), G(10, 110),
  ].join("")],
  amsterdam: ["Canal houses", [
    tint,
    W("M14 108V60L26 46L38 60V108Z"), W("M40 108V52H46V44H54V36H66V44H74V52H80V108Z"), W("M82 108V60L94 46L106 60V108Z"),
    T("M22 72H30M22 88H30M88 72H100M88 88H100M52 62H68M52 78H68M52 94H68"),
    C("M54 36V26M66 36V26M54 26H66"),
    C("M10 110Q20 104 30 110T50 110T70 110T90 110T110 110", 'stroke-width="2"'),
  ].join("")],
  moscow: ["Saint Basil's Cathedral", [
    tint,
    W("M28 108V64H92V108Z"),
    W("M52 64V40H68V64Z"),
    CW("M60 10Q46 24 52 40H68Q74 24 60 10Z"),
    W("M30 64V52H42V64Z"), W("M78 64V52H90V64Z"),
    CW("M36 38Q28 46 32 52H40Q44 46 36 38Z"), CW("M84 38Q76 46 80 52H88Q92 46 84 38Z"),
    T("M40 82H80M40 94H80"), G(),
  ].join("")],
  istanbul: ["Hagia Sophia", [
    tint,
    W("M28 108V72H92V108Z"),
    W("M32 72Q32 38 60 38Q88 38 88 72Z"),
    C("M60 38V24M54 28Q60 20 66 28"),
    W("M10 108V54H18V108Z"), W("M102 108V54H110V108Z"),
    C("M14 54V38M106 54V38"), T("M10 66H18M102 66H110"),
    T(arch(44, 12, 82, 108)), T(arch(64, 12, 82, 108)),
  ].join("")],
  beijing: ["Temple of Heaven", [
    tint,
    W("M26 108V94H94V108Z"), W("M34 94V84H86V94Z"),
    W("M44 84V66H76V84Z"), P("M30 66Q60 60 90 66"), P("M36 84Q60 78 84 84"),
    W("M48 66V50H72V66Z"), P("M38 50Q60 42 82 50"),
    CW("M54 50Q60 30 66 50Z"), C("M60 30V16"),
    P("M40 108H80", 'stroke-width="1.5"'),
  ].join("")],
  shanghai: ["Oriental Pearl Tower", [
    tint,
    P("M48 108L58 74M72 108L62 74M60 36V74"),
    W("M60 60m-12 0a12 12 0 1 0 24 0a12 12 0 1 0-24 0"),
    `<circle cx="60" cy="92" r="9" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`,
    `<circle cx="60" cy="60" r="12" fill="#fff" stroke="${ACC}"/>`,
    `<circle cx="60" cy="34" r="5" fill="#fff"/>`, C("M60 29V12"), G(36, 84),
  ].join("")],
  "hong-kong": ["Victoria Harbour skyline and junk", [
    tint,
    W("M14 84V50H28V84Z"), W("M30 84V30H46V84Z"), W("M48 84V44H60V84Z"), W("M62 84V56H76V84Z"),
    P("M38 30V18"), T("M34 44H42M34 58H42M34 72H42"),
    W("M62 108L66 96H106L98 108Z"), CW("M84 96V68L100 96Z"), P("M84 96V64"),
    C("M10 104Q20 98 30 104T50 104T70 104", 'stroke-width="2"'),
    P("M10 84H76"),
  ].join("")],
  singapore: ["Marina Bay Sands", [
    tint,
    W("M26 108V58H44V108Z"), W("M51 108V58H69V108Z"), W("M76 108V58H94V108Z"),
    CW("M14 52H100Q112 52 106 44H22Q12 44 14 52Z"),
    T("M35 66V108M60 66V108M85 66V108"),
    C("M88 44Q96 38 104 44"), G(),
  ].join("")],
  seoul: ["N Seoul Tower", [
    tint,
    W("M8 108Q60 70 112 108Z"),
    P("M60 88V44"),
    W("M50 38H70L66 48H54Z"), W("M54 28H66V38H54Z"),
    C("M60 28V10"), T("M54 98H66"),
  ].join("")],
  bangkok: ["Wat Arun", [
    tint,
    W("M46 108V72L50 54L55 40H65L70 54L74 72V108Z"),
    C("M60 40V10M56 22H64"),
    W("M24 108V82L28 70L32 64L36 70L40 82V108Z"), W("M80 108V82L84 70L88 64L92 70L96 82V108Z"),
    T("M46 86H74M48 70H72M52 56H68"), G(14, 106),
  ].join("")],
  delhi: ["India Gate", [
    tint,
    W("M26 108V50H94V108Z"),
    P(arch(46, 28, 66, 108)),
    W("M22 50H98V42H22Z"), C("M34 42V34H86V42M60 34V22"),
    T("M26 78H46M74 78H94"), G(10, 110),
  ].join("")],
  mumbai: ["Gateway of India", [
    tint,
    W("M22 108V56H98V108Z"),
    P(arch(46, 28, 68, 108)),
    CW("M22 56V44Q22 36 30 36Q38 36 38 44V56"), CW("M82 56V44Q82 36 90 36Q98 36 98 44V56"),
    C("M30 36V28M90 36V28"),
    W("M42 56V46H78V56Z"), C("M46 46Q60 28 74 46"),
    P("M10 108H110"),
  ].join("")],
  cairo: ["Pyramids of Giza", [
    sun(90, 32, 13),
    W("M8 108L48 36L88 108Z"), W("M62 108L86 66L112 108Z"),
    C("M42 48H54"), T("M22 80H74M36 60L60 108"),
    G(4, 116),
  ].join("")],
  "rio-de-janeiro": ["Christ the Redeemer", [
    tint,
    W("M8 108Q40 88 60 88Q82 88 112 108Z"),
    W("M54 88V82H66V88Z"),
    W("M52 70L48 82H72L68 70Z"), P("M60 28V70"),
    C("M26 36H94"), `<circle cx="60" cy="24" r="6" fill="#fff" stroke="${ACC}" stroke-width="2.4"/>`,
    T("M60 40V68"),
  ].join("")],
  "cape-town": ["Table Mountain", [
    tint,
    W("M8 108L30 58L38 46H86L96 58L112 108Z"),
    T("M36 70L46 108M60 54V108M84 70L74 108"),
    C("M30 44Q36 34 46 38Q52 28 66 34Q76 30 82 40Q92 40 92 46H30Z", 'fill="#fff"'),
    G(4, 116),
  ].join("")],
  "buenos-aires": ["Obelisco", [
    tint,
    W("M52 108L56 26H64L68 108Z"), CW("M56 26L60 8L64 26Z"),
    T("M54 90H66M55 66H65M56 46H64"),
    W("M20 108V90H40V108Z"), W("M80 108V82H100V108Z"), G(),
  ].join("")],
  taipei: ["Taipei 101", [
    tint,
    ...range(8).map((i) => {
      const yb = 100 - 10 * i
      const w = i === 7 ? 5 : 10
      return `<path d="M${60 - w} ${yb}H${60 + w}L${60 + w + 3} ${yb - 9}H${60 - w - 3}Z" fill="#fff" ${i === 6 ? `stroke="${ACC}"` : ""}/>`
    }),
    P("M46 108V100H74V108Z", 'fill="#fff"'),
    C("M60 20V6"), G(30, 90),
  ].join("")],
  "kuala-lumpur": ["Petronas Towers", [
    tint,
    W("M18 108V68L24 58V44L32 34L40 44V58L46 68V108Z"), W("M74 108V68L80 58V44L88 34L96 44V58L102 68V108Z"),
    C("M32 34V12M88 34V12"), C("M46 78H74"), P("M46 84H74", 'stroke-width="1.5"'),
    T("M24 74H40M80 74H96M24 90H40M80 90H96"), G(10, 110),
  ].join("")],
  auckland: ["Sky Tower and harbour sails", [
    tint,
    W("M55 108V50H65V108Z"), W("M44 44H76L72 52H48Z"), W("M52 36H68V44H52Z"),
    C("M60 36V10"),
    W("M80 108L84 98H108L104 108Z"), CW("M94 98V76L106 98Z"),
    T("M30 104H44"), G(10, 76),
  ].join("")],
  seattle: ["Space Needle", [
    tint,
    P("M48 108Q58 74 55 50M72 108Q62 74 65 50"), T("M52 82H68"),
    W("M30 40Q60 26 90 40Q60 52 30 40Z"), W("M46 34Q60 26 74 34Q60 40 46 34Z"),
    C("M60 30V10"), C("M36 44Q60 56 84 44"), G(34, 86),
  ].join("")],
  "washington-dc": ["US Capitol dome", [
    tint,
    W("M12 108V80H108V108Z"), ...[24, 40, 56, 72, 88].map((x) => T(`M${x} 80V108`)),
    W("M32 80V66H88V80Z"), W("M40 66Q40 38 60 38Q80 38 80 66Z"),
    T("M50 66V46M60 66V40M70 66V46"),
    C("M60 38V22"), P("M56 22H64"),
  ].join("")],
  "las-vegas": ["Welcome sign", [
    tint,
    W("M60 12L88 42L60 72L32 42Z"), CW("M60 24L76 42L60 60L44 42Z"),
    P("M60 72V108"), T("M50 108H70"), C("M52 42H68"),
    P("M26 108H94"),
  ].join("")],
  barcelona: ["Sagrada Família", [
    tint,
    W("M22 108V54L28 30L34 54V108Z"), W("M86 108V54L92 30L98 54V108Z"),
    W("M42 108V44L48 20L54 44V108Z"), W("M66 108V44L72 20L78 44V108Z"),
    CW("M54 108V60L60 8L66 60V108Z"),
    T("M22 70H34M86 70H98M42 64H54M66 64H78"), G(10, 110),
  ].join("")],
  athens: ["Parthenon", [
    tint,
    W("M12 54L60 32L108 54Z"), W("M16 54H104V62H16Z"),
    ...[20, 36, 52, 68, 84].map((x) => W(`M${x} 62H${x + 8}V98H${x}Z`)),
    W("M12 98H108V104H12Z"), W("M8 104H112V108H8Z"), C("M40 49L60 40L80 49"),
  ].join("")],
  lisbon: ["Tram 28", [
    tint,
    W("M20 46H100V92H20Z"), P("M20 58H100"),
    T("M32 66H46V80H32ZM54 66H68V80H54ZM76 66H90V80H76Z"),
    C("M10 26H110"), C("M60 26L68 46"),
    P("M16 92H104"), `<circle cx="38" cy="98" r="6" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`, `<circle cx="82" cy="98" r="6" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`,
    T("M20 52H100"),
  ].join("")],
  riyadh: ["Kingdom Centre", [
    tint,
    W("M40 108V30Q40 16 52 16H68Q80 16 80 30V108Z"),
    C("M50 30Q60 54 70 30"), T("M40 70H80M40 88H80"), G(24, 96),
  ].join("")],
  jerusalem: ["Dome of the Rock", [
    tint,
    W("M26 108V66H94V108Z"),
    CW("M38 66Q38 34 60 34Q82 34 82 66Z"),
    C("M60 34V18M55 22Q60 14 65 22"),
    T(arch(36, 10, 78, 108)), T(arch(55, 10, 78, 108)), T(arch(74, 10, 78, 108)),
    G(14, 106),
  ].join("")],
  edinburgh: ["Edinburgh Castle", [
    tint,
    W("M6 108L26 72L32 78L44 60H94L112 108Z"),
    W("M44 60V46H62V60Z"), W("M64 60V40H82V60Z"), W("M82 60V48H94V60Z"),
    P("M64 40L73 28L82 40"), C("M73 28V14M73 14L86 18L73 22"),
    T("M48 52H58M68 48H78"),
  ].join("")],
  havana: ["Classic car", [
    tint,
    W("M14 92Q14 80 26 78L40 58H76L92 78Q106 80 106 92V96H14Z"),
    C("M46 62H74L86 78H34Z"), T("M60 62V78"),
    `<circle cx="36" cy="96" r="9" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`, `<circle cx="84" cy="96" r="9" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`,
    T("M14 88H22M98 88H106"), G(10, 110),
  ].join("")],
  prague: ["Týn Church spires", [
    tint,
    W("M26 108V64H50V108Z"), W("M70 108V64H94V108Z"),
    CW("M24 64L38 8L52 64Z"), CW("M68 64L82 8L96 64Z"),
    W("M50 108V80H70V108Z"), T("M32 80V96M44 80V96M76 80V96M88 80V96"),
  ].join("")],
  budapest: ["Hungarian Parliament", [
    tint,
    W("M12 108V76H108V108Z"), W("M44 76Q44 40 60 40Q76 40 76 76Z"),
    P("M60 40V20"), C("M56 26H64M60 20V10"),
    W("M16 76V64L20 56L24 64V76Z"), W("M96 76V64L100 56L104 64V76Z"),
    T(arch(26, 6, 84, 108)), T(arch(46, 6, 84, 108)), T(arch(68, 6, 84, 108)), T(arch(88, 6, 84, 108)),
  ].join("")],
  munich: ["Frauenkirche domes", [
    tint,
    W("M26 108V50H50V108Z"), W("M70 108V50H94V108Z"),
    CW("M28 50Q24 36 38 20Q52 36 48 50Z"), CW("M72 50Q68 36 82 20Q96 36 92 50Z"),
    W("M50 108V70H70V108Z"), T("M34 66V90M38 66V90M82 66V90M86 66V90"),
    C("M38 20V8M82 20V8"), G(10, 110),
  ].join("")],
  kathmandu: ["Boudhanath stupa", [
    tint,
    W("M18 108V98H102V108Z"), W("M26 98V90H94V98Z"),
    W("M30 90Q30 56 60 56Q90 56 90 90Z"),
    W("M46 56V44H74V56Z"), C("M60 44V10M54 36H66M56 28H64M58 20H62"),
    T("M52 50H56M64 50H68"),
  ].join("")],
  osaka: ["Osaka Castle", [
    tint,
    W("M18 108V92H102V108Z"),
    W("M30 92V76H90V92Z"), P("M22 76Q60 68 98 76", ""),
    W("M42 76V60H78V76Z"), P("M34 60Q60 52 86 60"),
    W("M50 60V46H70V60Z"), CW("M44 46Q60 36 76 46Z"), C("M60 36V24"),
    T("M30 100H90"),
  ].join("")],
  guangzhou: ["Canton Tower", [
    tint,
    P("M52 108Q60 74 52 52Q60 40 60 28Q60 40 68 52Q60 74 68 108"),
    T("M50 100H70M55 88H65M57 76H63M58 64H62M55 52H65"),
    `<ellipse cx="60" cy="52" rx="8" ry="3" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`,
    C("M60 28V8"), G(34, 86),
  ].join("")],
  chengdu: ["Giant panda", [
    disc(60, 62, 50, 0.07),
    `<circle cx="34" cy="34" r="13" fill="${INK}"/>`, `<circle cx="86" cy="34" r="13" fill="${INK}"/>`,
    `<circle cx="60" cy="64" r="38" fill="#fff"/>`,
    `<ellipse cx="45" cy="60" rx="9" ry="12" fill="${INK}" transform="rotate(20 45 60)"/>`, `<ellipse cx="75" cy="60" rx="9" ry="12" fill="${INK}" transform="rotate(-20 75 60)"/>`,
    `<circle cx="46" cy="58" r="2.6" fill="#fff" stroke="none"/>`, `<circle cx="74" cy="58" r="2.6" fill="#fff" stroke="none"/>`,
    `<ellipse cx="60" cy="76" rx="5" ry="3.6" fill="${INK}"/>`,
    C("M52 86Q60 92 68 86"),
  ].join("")],
  macau: ["Ruins of Saint Paul's", [
    tint,
    W("M26 108V50H94V108Z"),
    W("M26 50L60 28L94 50Z"), C("M52 42Q60 36 68 42"),
    W("M34 108V70H86V108Z"), P(arch(50, 20, 76, 108)),
    T("M38 62H48M72 62H82M34 70H86"), C("M60 28V16M56 20H64"),
    P("M20 108H100"),
  ].join("")],
  ulaanbaatar: ["Mongolian ger", [
    sun(88, 32, 12),
    W("M20 108V80Q20 56 60 46Q100 56 100 80V108Z"),
    C("M60 46V34"), P("M52 34H68"),
    P("M46 108V84Q46 76 60 76Q74 76 74 84V108Z"), P("M60 76V108", 'stroke-width="1.5"'),
    T("M20 82H100"), G(6, 114),
  ].join("")],
  casablanca: ["Hassan II Mosque", [
    tint,
    W("M12 108V76H62V108Z"), W("M76 108V30H100V108Z"),
    C("M88 30V14M82 22H94"), W("M76 30V24H100V30Z"),
    T(arch(20, 10, 84, 108)), T(arch(36, 10, 84, 108)), T(arch(52, 8, 84, 108)),
    T("M76 48H100M76 62H100M76 76H100"), P("M10 108H110"),
  ].join("")],
}

/** generic fallbacks by region/type */
export const GENERIC = {
  skyline: ["City skyline", [
    tint,
    W("M16 108V66H34V108Z"), W("M34 108V44H54V108Z"), W("M54 108V72H70V108Z"), W("M70 108V54H90V108Z"), W("M90 108V82H106V108Z"),
    C("M44 44V28"), T("M40 58H48M40 72H48M40 86H48M78 66H82M78 80H82M78 94H82"), G(10, 110),
  ].join("")],
  oldtown: ["Old town rooftops and church spire", [
    tint,
    W("M12 108V76L24 64L36 76V108Z"), W("M84 108V76L96 64L108 76V108Z"),
    W("M46 108V54H74V108Z"), CW("M44 54L60 14L76 54Z"),
    T("M54 66H66M54 80H66"), P(arch(54, 12, 88, 108)),
    T("M20 84H28M92 84H100"), G(8, 112),
  ].join("")],
  temple: ["Temple roofs", [
    tint,
    W("M32 108V88H88V108Z"), P("M20 88Q60 80 100 88"),
    W("M40 88V68H80V88Z"), P("M28 68Q60 58 92 68"),
    W("M48 68V50H72V68Z"), CW("M38 50Q60 38 82 50Z"), C("M60 38V22"),
    G(14, 106),
  ].join("")],
  dome: ["Domed mosque and minarets", [
    tint,
    W("M30 108V74H90V108Z"), CW("M34 74Q34 42 60 42Q86 42 86 74Z"),
    C("M60 42V28"), P("M54 28Q60 20 66 28"),
    W("M14 108V56H24V108Z"), W("M96 108V56H106V108Z"), C("M19 56V44M101 56V44"),
    T(arch(52, 16, 84, 108)), G(8, 112),
  ].join("")],
  savanna: ["Acacia tree and sun", [
    sun(88, 34, 12),
    P("M60 108V80M60 82Q52 72 36 74M60 82Q70 72 86 76"),
    W("M22 72Q60 46 98 72Q60 80 22 72Z"),
    T("M30 108V100M42 108V96M84 108V100"), G(6, 114),
  ].join("")],
  island: ["Island palm and waves", [
    tint,
    W("M26 108Q60 82 94 108Z"),
    P("M62 92Q68 66 58 46"),
    W("M58 46Q42 38 28 50Q44 42 58 46Z"), W("M58 46Q46 28 34 30Q48 32 58 46Z"), W("M58 46Q68 30 86 32Q70 36 58 46Z"), W("M58 46Q76 42 90 56Q74 50 58 46Z"),
    C("M10 100Q20 94 30 100T50 100T70 100T90 100T110 100", 'stroke-width="2"'),
    G(10, 110),
  ].join("")],
}

const ASIA_TEMPLE = new Set(["Thailand", "Vietnam", "Cambodia", "Myanmar", "Sri Lanka", "Indonesia", "Philippines", "Laos", "India", "Bangladesh", "Nepal", "Japan", "China", "Taiwan", "South Korea", "Mongolia", "Malaysia", "Singapore"])
const ME_DOME = new Set(["Saudi Arabia", "Qatar", "Kuwait", "Iran", "Iraq", "Lebanon", "Jordan", "Pakistan", "Uzbekistan", "Kazakhstan", "Azerbaijan", "Georgia", "Armenia", "Turkey", "Israel", "United Arab Emirates", "Egypt", "Morocco", "Algeria", "Tunisia"])

export function genericFor(tz, country) {
  if (tz.startsWith("Africa/")) return ME_DOME.has(country) ? "dome" : "savanna"
  if (tz.startsWith("Pacific/") || tz === "Atlantic/Reykjavik" || ["Jamaica", "Cuba", "Papua New Guinea"].includes(country)) return "island"
  if (tz.startsWith("Europe/") || tz.startsWith("Atlantic/")) return "oldtown"
  if (tz.startsWith("Asia/")) return ME_DOME.has(country) ? "dome" : ASIA_TEMPLE.has(country) ? "temple" : "skyline"
  if (tz.startsWith("Australia/")) return "skyline"
  return "skyline"
}
