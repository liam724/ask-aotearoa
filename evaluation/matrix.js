// Synthetic variations are useful for regression testing. They aren't user data
// or independent estimates of real-world accuracy. Do not derive answers from find().
import { councils } from "../councils.js";
export const matrix = [];
const add = (topic, lead, extra = [], terms) =>
  matrix.push({ topic, lead, extra, terms });
const local = [
  ["How do I replace a broken bin in", "replace"],
  ["Who handles noise complaints in", "noise"],
  ["Where do I order a LIM in", "land information"],
  ["How do I report illegal dumping in", "illegal dumping"],
  ["When is the recycling collection in", "recycling"],
  ["Where do I pay my rates in", "rates"],
  ["How do I dispute a parking infringement in", "parking"],
  ["How do I report a broken streetlight in", "fault"],
];
const regional = [
  ["How do I report river pollution to", "pollution"],
  ["Where is the pollution hotline for", "pollution"],
  ["How do I get a bus timetable from", "timetable"],
  ["Public transport information from", "transport"],
];
const dual = new Set([
  "Auckland",
  "Gisborne",
  "Tasman",
  "Nelson",
  "Marlborough",
  "Chatham Islands",
]);
for (const c of councils) {
  if (!c.regional)
    for (const [q, word] of local)
      add(q + " " + c.aliases[1] + "?", c.id, [], word);
  if (c.regional || dual.has(c.aliases[1]))
    for (const [q, word] of regional)
      add(q + " " + c.title + "?", c.id, [], word);
}
const barriers = [
  ["in NZSL", "access-msd-nzsl"],
  ["in Samoan", "access-msd-interpreter"],
  ["with an interpreter", "access-msd-interpreter"],
  ["using NZ Relay", "access-msd-nzsl"],
  ["in Easy Read", "msd-formats"],
  ["in large print", "msd-formats"],
  ["in person", "msd-centre"],
  ["without a phone", "msd-centre"],
  ["without a computer", "msd-centre"],
  ["in te reo Māori", "access-msd-interpreter"],
];
for (const [q, id] of [
  ["I need a WINZ food grant", "food"],
  ["Help paying for groceries", "food"],
  ["WINZ help with school uniforms", "msd-school-uniforms"],
  ["Need emergency housing tonight", "emergency-housing"],
  ["I need a WINZ decision reviewed", "msd-review"],
  ["Review a medical decision from MSD", "msd-review-medical"],
  ["I have no food or money", "food"],
  ["Work and Income power bill support", "power"],
  ["I need a WINZ funeral grant", "tangihanga-funeral-grant"],
  ["WINZ help with dental costs", "dental-costs"],
  ["WINZ help paying for heating", "power"],
  ["We have nowhere to stay tonight", "emergency-housing"],
  ["How do I appeal a WINZ refusal", "msd-review"],
  ["I need kai for the children", "food"],
  ["Apply for help with school stationery", "msd-school-uniforms"],
  ["WINZ help with my electricity bill", "power"],
])
  for (const [barrier, also] of barriers) add(q + " " + barrier, id, [also]);
for (const [agency, id] of [
  ["Work and Income", "mymsd-login"],
  ["WINZ", "mymsd-login"],
  ["MyMSD", "mymsd-login"],
  ["myIR", "myir-login"],
  ["RealMe", "realme-help"],
]) {
  for (const stem of [
    "I cannot get into",
    "Forgot my password for",
    "I am locked out of",
    "How do I reset my password on",
    "I cannot sign in to",
    "I forgot my username for",
    "Cannot log in to",
    "Missing login code for",
  ])
    add(stem + " " + agency, id);
}
for (const [place, id] of Object.entries({
  "Tāmaki Makaurau": "rangitamiro",
  Auckland: "rangitamiro",
  Waikato: "rangitamiro",
  Taupō: "rangitamiro",
  Northland: "rangitamiro",
  Wellington: "mahutonga",
  "Te Whanganui-a-Tara": "mahutonga",
  Taranaki: "mahutonga",
  Manawatū: "mahutonga",
  Tairāwhiti: "mahutonga",
  Whanganui: "mahutonga",
  Ōtautahi: "tauraki",
  Christchurch: "tauraki",
  Ōtepoti: "tauraki",
  Dunedin: "tauraki",
  Invercargill: "tauraki",
  Murihiku: "tauraki",
  Nelson: "tauraki",
  "Te Waipounamu": "tauraki",
  Rotorua: "te-arawa",
}))
  for (const q of [
    "Whānau Ora navigator in",
    "Kei hea he kaiārahi Whānau Ora i",
    "Whanau Ora providers near",
    "How do we contact Whānau Ora in",
    "Whānau Ora support for our whānau in",
  ])
    add(q + " " + place, id);

for (const [ids, questions] of [
  [
    "mymsd-application",
    [
      "continue a saved MyMSD form",
      "where is my submitted WINZ application",
      "MyMSD submitted application change",
      "Work and Income application status",
    ],
  ],
  [
    "rego-missing",
    [
      "my rego sticker never arrived",
      "RUC label still waiting",
      "I have not received my rego label",
      "rego sticker has not been delivered",
    ],
  ],
  [
    "passport-progress",
    [
      "continue saved passport application",
      "track my passport",
      "passport application status",
      "where is my passport application",
    ],
  ],
  [
    "passport-missing",
    [
      "lost passport",
      "report stolen passport",
      "damaged NZ passport",
      "replace a missing passport",
    ],
  ],
  [
    "ird-message ird-sites",
    [
      "cannot phone IRD",
      "how can I write to Inland Revenue",
      "send a message in myIR",
      "contact IRD without calling",
    ],
  ],
  [
    "ird-sites",
    [
      "visit an IRD office",
      "Inland Revenue walk in",
      "myIR without internet",
      "I cannot use a computer for IRD",
    ],
  ],
  [
    "ird-address",
    [
      "update address IRD",
      "I moved house change address in myIR",
      "change my address with Inland Revenue",
      "correct address IRD",
    ],
  ],
  [
    "ird-contact-update",
    [
      "change IRD email",
      "update phone myIR",
      "Inland Revenue change mobile",
      "correct my email address IRD",
    ],
  ],
  [
    "visa-status",
    [
      "visa progress",
      "track a student visa application",
      "how is my work visa application going",
      "immigration application status",
    ],
  ],
  [
    "driving-test",
    [
      "change my driving test booking",
      "cancel a restricted test",
      "move my practical driving test",
      "book practical driver licence test",
    ],
  ],
  [
    "acc-review",
    [
      "ACC declined claim",
      "ACC decision dispute",
      "review my ACC decision",
      "appeal ACC",
    ],
  ],
  [
    "acc-status",
    [
      "myACC payments",
      "track ACC claim",
      "check my claim status with ACC",
      "ACC payment progress",
    ],
  ],
  [
    "te-arawa",
    [
      "Whānau Ora Rotorua",
      "Te Arawa Whānau Ora",
      "Kaiārahi Whanau Ora Rotorua",
      "contact Te Arawa Whānau Ora",
    ],
  ],
  [
    "ngapuhi",
    [
      "register with Ngāpuhi",
      "Ngapuhi iwi membership",
      "Rēhita Ngāpuhi",
      "Nga Puhi registration",
    ],
  ],
  [
    "waikato-tainui",
    [
      "join Waikato Tainui",
      "Waikato-Tainui membership",
      "Waikato Tainui registration",
      "register with Waikato Tainui",
    ],
  ],
  [
    "tatou",
    [
      "Pacific Whānau Ora",
      "Tātou Whānau Ora",
      "Pasifika Whanau Ora providers",
      "Pasefika Whanau Ora in Auckland",
    ],
  ],
  [
    "food power",
    [
      "I need help with food and power bills",
      "help with electricity bill and groceries",
      "no money for food and power bill",
      "I need kai and heating bill help",
    ],
  ],
  [
    "succession mlc-rotorua",
    [
      "Māori land succession without a printer",
      "I cannot print Māori land succession papers",
      "Maori Land Court succession no printer",
      "inherit Māori land no internet",
    ],
  ],
  [
    "bond tenancy-tribunal",
    [
      "landlord refuses bond refund",
      "dispute about bond refund",
      "my landlord will not return my rental bond",
      "tenant and landlord disagree on bond refund",
    ],
  ],
  [
    "work-income-meeting-agent",
    [
      "speak for me at WINZ",
      "act on my behalf Work and Income",
      "represent me at MSD",
      "WINZ representative",
    ],
  ],
  [
    "realme-help",
    [
      "RealMe login code",
      "lost password RealMe",
      "RealMe forgot username",
      "RealMe cannot access login",
    ],
  ],
  [
    "hutt-missed",
    [
      "Lower Hutt bin not emptied",
      "missed rubbish collection in Lower Hutt",
      "Lower Hutt recycling skipped",
      "Lower Hutt crate not collected",
    ],
  ],
  [
    "renew-dog-dunedin",
    [
      "annual dog registration Dunedin",
      "Ōtepoti dog rego renewal",
      "Dunedin renew my dog registration",
      "Dunedin dog renewal",
    ],
  ],
  [
    "tenancy-tribunal",
    [
      "apply to the Tenancy Tribunal",
      "landlord tribunal application",
      "rental tribunal",
      "tenant tribunal form",
    ],
  ],
  [
    "phone",
    [
      "update car address",
      "NZTA vehicle change address",
      "I moved my car address",
      "change address for vehicle",
    ],
  ],
])
  for (const topic of questions) {
    const [lead, ...extra] = ids.split(" ");
    add(topic, lead, extra);
  }
