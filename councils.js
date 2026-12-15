/**
 * Offline council navigation directory. Reviewed 2026-12-15.
 * Coverage: 67 territorial authorities (including six unitary authorities),
 * and 11 regional-only councils. `regional` means regional-only, not unitary.
 *
 * Official coverage and structure:
 * https://www.lgc.govt.nz/about-us/about-local-government-in-new-zealand/
 * https://www.lgc.govt.nz/our-work/local-government-reorganisation/about-local-government-reorganisation/
 * Official name/website directory (also lists te reo names):
 * https://www.govt.nz/organisations/
 * Council-hosted directory, Appendix 2, pp.39-40:
 * https://www.waimakariri.govt.nz/__data/assets/pdf_file/0022/177052/LGNZ-Candidates_Guide_2025.pdf
 * Council website cross-check:
 * https://www.lgnz.co.nz/local-government-in-nz/councils-in-aotearoa/council-websites-and-maps/
 *
 * Current domain/te reo checks, reviewed on the same date:
 * https://www.govt.nz/organisations/hamilton-city-council/
 * https://www.govt.nz/organisations/auckland-council/
 * https://www.govt.nz/organisations/northland-regional-council/
 * https://www.govt.nz/organisations/wellington-city-council/
 * https://www.nelson.govt.nz/
 * https://www.qldc.govt.nz/
 * https://www.greydc.govt.nz/
 * https://www.horizons.govt.nz/your-council/about-us
 * https://www.gw.govt.nz/
 * https://www.dunedin.govt.nz/services/community-partnerships/supporting-pacific-communities
 * https://letstalk.ccc.govt.nz/annualplan/working-partnership
 *
 * Aliases are deliberately a small reviewed set, not a postcode, address,
 * boundary or exhaustive settlement lookup. Do not infer jurisdiction for an
 * unlisted town. In particular, Palmerston is not Palmerston North.
 */
const rows = [
  ["Ashburton District Council", "www.ashburtondc.govt.nz", "Ashburton"],
  [
    "Auckland Council",
    "www.aucklandcouncil.govt.nz",
    "Auckland|Tāmaki Makaurau|Te Kaunihera o Tāmaki Makaurau",
  ],
  ["Buller District Council", "www.bullerdc.govt.nz", "Buller"],
  ["Carterton District Council", "cdc.govt.nz", "Carterton"],
  [
    "Central Hawke’s Bay District Council",
    "www.chbdc.govt.nz",
    "Central Hawke’s Bay",
  ],
  ["Central Otago District Council", "www.codc.govt.nz", "Central Otago"],
  ["Chatham Islands Council", "www.cic.govt.nz", "Chatham Islands"],
  [
    "Christchurch City Council",
    "www.ccc.govt.nz",
    "Christchurch|Ōtautahi|Lyttelton|Banks Peninsula",
  ],
  ["Clutha District Council", "www.cluthadc.govt.nz", "Clutha"],
  ["Dunedin City Council", "www.dunedin.govt.nz", "Dunedin|Ōtepoti"],
  [
    "Far North District Council",
    "www.fndc.govt.nz",
    "Far North|Te Kaunihera o Tai Tokerau Ki Te Raki",
  ],
  ["Gisborne District Council", "www.gdc.govt.nz", "Gisborne"],
  ["Gore District Council", "www.goredc.govt.nz", "Gore"],
  ["Grey District Council", "www.greydc.govt.nz", "Grey District|Greymouth"],
  [
    "Hamilton City Council",
    "hamilton.govt.nz",
    "Hamilton|Kirikiriroa|Te kaunihera o Kirikiriroa",
  ],
  ["Hastings District Council", "www.hastingsdc.govt.nz", "Hastings"],
  ["Hauraki District Council", "www.hauraki-dc.govt.nz", "Hauraki"],
  ["Horowhenua District Council", "www.horowhenua.govt.nz", "Horowhenua"],
  [
    "Hutt City Council",
    "www.huttcity.govt.nz",
    "Lower Hutt|Hutt City|Te Awa Kairangi",
  ],
  ["Hurunui District Council", "www.hurunui.govt.nz", "Hurunui"],
  ["Invercargill City Council", "www.icc.govt.nz", "Invercargill"],
  ["Kaikōura District Council", "www.kaikoura.govt.nz", "Kaikōura"],
  [
    "Kaipara District Council",
    "www.kaipara.govt.nz",
    "Kaipara|Kaipara te Oranganui",
  ],
  [
    "Kāpiti Coast District Council",
    "www.kapiticoast.govt.nz",
    "Kāpiti Coast|Kāpiti",
  ],
  ["Kawerau District Council", "www.kaweraudc.govt.nz", "Kawerau"],
  ["Mackenzie District Council", "www.mackenzie.govt.nz", "Mackenzie District"],
  ["Manawatū District Council", "www.mdc.govt.nz", "Manawatū District"],
  ["Marlborough District Council", "www.marlborough.govt.nz", "Marlborough"],
  ["Masterton District Council", "www.mstn.govt.nz", "Masterton"],
  ["Matamata-Piako District Council", "www.mpdc.govt.nz", "Matamata-Piako"],
  ["Napier City Council", "www.napier.govt.nz", "Napier"],
  [
    "Nelson City Council",
    "www.nelson.govt.nz",
    "Nelson|Whakatū|Te Kaunihera o Whakatū",
  ],
  ["New Plymouth District Council", "www.npdc.govt.nz", "New Plymouth"],
  ["Ōpōtiki District Council", "www.odc.govt.nz", "Ōpōtiki"],
  ["Ōtorohanga District Council", "www.otodc.govt.nz", "Ōtorohanga"],
  ["Palmerston North City Council", "www.pncc.govt.nz", "Palmerston North"],
  ["Porirua City Council", "poriruacity.govt.nz", "Porirua"],
  [
    "Queenstown Lakes District Council",
    "www.qldc.govt.nz",
    "Queenstown Lakes|Queenstown|Wānaka",
  ],
  ["Rangitīkei District Council", "www.rangitikei.govt.nz", "Rangitīkei"],
  [
    "Rotorua Lakes Council",
    "www.rotorualakescouncil.nz",
    "Rotorua|Rotorua District|Rotorua Lakes|Te kaunihera o ngā o Rotorua",
  ],
  ["Ruapehu District Council", "www.ruapehudc.govt.nz", "Ruapehu"],
  ["Selwyn District Council", "www.selwyn.govt.nz", "Selwyn"],
  [
    "South Taranaki District Council",
    "www.southtaranaki.com",
    "South Taranaki",
  ],
  [
    "South Waikato District Council",
    "www.southwaikato.govt.nz",
    "South Waikato",
  ],
  ["South Wairarapa District Council", "www.swdc.govt.nz", "South Wairarapa"],
  [
    "Southland District Council",
    "www.southlanddc.govt.nz",
    "Southland District",
  ],
  ["Stratford District Council", "www.stratford.govt.nz", "Stratford"],
  ["Tararua District Council", "www.tararuadc.govt.nz", "Tararua"],
  ["Tasman District Council", "www.tasman.govt.nz", "Tasman"],
  ["Taupō District Council", "www.taupodc.govt.nz", "Taupō"],
  ["Tauranga City Council", "www.tauranga.govt.nz", "Tauranga"],
  [
    "Thames-Coromandel District Council",
    "www.tcdc.govt.nz",
    "Thames-Coromandel",
  ],
  ["Timaru District Council", "www.timaru.govt.nz", "Timaru"],
  ["Upper Hutt City Council", "www.upperhutt.govt.nz", "Upper Hutt"],
  [
    "Waikato District Council",
    "www.waikatodistrict.govt.nz",
    "Waikato District",
  ],
  ["Waimakariri District Council", "www.waimakariri.govt.nz", "Waimakariri"],
  ["Waimate District Council", "www.waimatedc.govt.nz", "Waimate"],
  ["Waipā District Council", "www.waipadc.govt.nz", "Waipā"],
  ["Wairoa District Council", "www.wairoadc.govt.nz", "Wairoa"],
  ["Waitaki District Council", "www.waitaki.govt.nz", "Waitaki"],
  ["Waitomo District Council", "www.waitomo.govt.nz", "Waitomo"],
  [
    "Wellington City Council",
    "wellington.govt.nz",
    "Wellington|Wellington City|Pōneke|Te Kaunihera o Pōneke",
  ],
  [
    "Western Bay of Plenty District Council",
    "www.westernbay.govt.nz",
    "Western Bay of Plenty",
  ],
  ["Westland District Council", "www.westlanddc.govt.nz", "Westland"],
  ["Whakatāne District Council", "www.whakatane.govt.nz", "Whakatāne"],
  ["Whanganui District Council", "www.whanganui.govt.nz", "Whanganui|Wanganui"],
  ["Whangārei District Council", "www.wdc.govt.nz", "Whangārei"],
  [
    "Bay of Plenty Regional Council",
    "www.boprc.govt.nz",
    "Bay of Plenty|BOPRC",
    true,
  ],
  [
    "Environment Canterbury",
    "www.ecan.govt.nz",
    "Canterbury|Canterbury Regional Council|ECAN|Kaunihera Taiao ki Waitaha",
    true,
  ],
  [
    "Environment Southland",
    "www.es.govt.nz",
    "Southland|Southland Regional Council",
    true,
  ],
  [
    "Greater Wellington Regional Council",
    "www.gw.govt.nz",
    "Greater Wellington|Wellington|Wellington Regional Council|Wellington Region",
    true,
  ],
  [
    "Hawke’s Bay Regional Council",
    "www.hbrc.govt.nz",
    "Hawke’s Bay|HBRC",
    true,
  ],
  [
    "Horizons Regional Council",
    "www.horizons.govt.nz",
    "Horizons|Manawatū-Whanganui Regional Council|Manawatū Whanganui|Manawatū-Wanganui|Manawatū Wanganui",
    true,
  ],
  [
    "Northland Regional Council",
    "www.nrc.govt.nz",
    "Northland|Te Tai Tokerau|Te Kaunihera a-Rohe o Te Tai Tokerau",
    true,
  ],
  ["Otago Regional Council", "www.orc.govt.nz", "Otago", true],
  ["Taranaki Regional Council", "www.trc.govt.nz", "Taranaki", true],
  [
    "Waikato Regional Council",
    "www.waikatoregion.govt.nz",
    "Waikato|Te Kaunihera ā Rohe o Waikato",
    true,
  ],
  ["West Coast Regional Council", "www.wcrc.govt.nz", "West Coast", true],
];

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export const councils = rows.map(
  ([title, host, aliases, regional = false]) => ({
    id: `council-${normalize(title).replace(/ /g, "-")}`,
    title,
    url: `https://${host}/`,
    aliases: [...new Set([title, ...aliases.split("|")])],
    regional,
  }),
);

const unitaryTitles = new Set([
  "Auckland Council",
  "Chatham Islands Council",
  "Gisborne District Council",
  "Marlborough District Council",
  "Nelson City Council",
  "Tasman District Council",
]);
const includesPhrase = (text, phrase) => ` ${text} `.includes(` ${phrase} `);

/**
 * Match reviewed place/council aliases on whole words. Default: territorial.
 * regional=true: regional-only councils plus unitary authorities. This flag
 * does not infer a region from an arbitrary town or address.
 * Longest overlapping alias wins (South Waikato cannot become Waikato).
 * Bare shared place names remain unresolved; no fuzzy matching or network.
 */
export function matchCouncils(topic, regional = false) {
  const query = normalize(topic);
  if (!query) return [];
  // Match all categories before filtering, so an explicit council name cannot
  // accidentally turn into a different council when the requested tier differs.
  const matches = councils.flatMap((council) =>
    council.aliases
      .map(normalize)
      .filter((alias) => includesPhrase(query, alias))
      .map((alias) => ({ council, alias })),
  );
  const specific = matches.filter(
    (match) =>
      !matches.some(
        (other) =>
          other.alias.length > match.alias.length &&
          includesPhrase(other.alias, match.alias),
      ),
  );
  return councils.filter((council) => {
    const matching = specific.filter((match) => match.council === council);
    return (
      matching.length > 0 &&
      (regional
        ? council.regional || unitaryTitles.has(council.title)
        : !council.regional)
    );
  });
}
