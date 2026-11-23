/**
 * Plain-language vocabulary for the catalogue.
 *
 * DrugSetu search only matches brand name, composition (generic) and manufacturer,
 * so a buyer typing "antibiotics" or "sugar medicine" gets nothing. Each topic maps
 * everyday words (aliases) to generic names DrugSetu does match (terms), and to the
 * DrugSetu categories it belongs to — which also powers the category pages, since
 * the API has no category filter.
 *
 * Shared by server (search expansion) and client (suggestions): keep it data-only.
 */

export interface Topic {
  label: string;
  /** Everyday words that should find this topic (lower case). */
  aliases: string[];
  /** Generic / product words searched on DrugSetu, best first. */
  terms: string[];
  /** DrugSetu category names this topic represents. */
  categories: string[];
}

export const TOPICS: Topic[] = [
  {
    label: "Antibiotics",
    aliases: ["antibiotic", "antibiotics", "antibacterial", "anti bacterial", "bacterial infection", "infection", "anti infective", "anti infectives", "antiinfective"],
    terms: ["amoxicillin", "azithromycin", "cefixime", "ciprofloxacin", "doxycycline", "levofloxacin"],
    categories: ["ANTI INFECTIVES"],
  },
  {
    label: "Antifungals",
    aliases: ["antifungal", "anti fungal", "fungal", "fungus", "fungal infection", "ringworm"],
    terms: ["fluconazole", "clotrimazole", "terbinafine", "itraconazole"],
    categories: ["ANTI INFECTIVES"],
  },
  {
    label: "Antivirals",
    aliases: ["antiviral", "anti viral", "virus", "viral infection", "herpes"],
    terms: ["acyclovir", "valacyclovir", "oseltamivir"],
    categories: ["ANTI INFECTIVES"],
  },
  {
    label: "Tuberculosis (TB)",
    aliases: ["tb", "tuberculosis", "anti tb"],
    terms: ["rifampicin", "isoniazid", "ethambutol", "pyrazinamide"],
    categories: ["ANTI INFECTIVES"],
  },
  {
    label: "HIV / antiretrovirals",
    aliases: ["hiv", "aids", "antiretroviral", "arv"],
    terms: ["tenofovir", "dolutegravir", "lamivudine", "efavirenz"],
    categories: ["ANTI INFECTIVES"],
  },
  {
    label: "Deworming",
    aliases: ["worm", "worms", "deworming", "dewormer", "anthelmintic"],
    terms: ["albendazole", "ivermectin", "mebendazole"],
    categories: ["ANTI INFECTIVES"],
  },
  {
    label: "Malaria",
    aliases: ["malaria", "antimalarial", "anti malarial", "anti malarials"],
    terms: ["artemether", "hydroxychloroquine", "chloroquine", "primaquine", "artesunate"],
    categories: ["ANTI MALARIALS"],
  },
  {
    label: "Diabetes",
    aliases: ["diabetes", "diabetic", "sugar", "blood sugar", "sugar medicine", "anti diabetic", "antidiabetic"],
    terms: ["metformin", "glimepiride", "sitagliptin", "vildagliptin", "insulin", "dapagliflozin"],
    categories: ["ANTI DIABETIC"],
  },
  {
    label: "Pain relief",
    aliases: ["pain", "painkiller", "pain killer", "pain relief", "analgesic", "analgesics", "body pain", "joint pain", "back pain", "inflammation", "anti inflammatory", "pain analgesics"],
    terms: ["paracetamol", "diclofenac", "aceclofenac", "ibuprofen", "etoricoxib", "tramadol"],
    categories: ["PAIN ANALGESICS", "Pain Relief & Recovery", "Sports Recovery", "Rehabilitation & Physiotherapy"],
  },
  {
    label: "Fever & headache",
    aliases: ["fever", "headache", "temperature", "migraine", "fever and headache"],
    terms: ["paracetamol", "ibuprofen", "mefenamic acid", "naproxen"],
    categories: ["Fever & Headache"],
  },
  {
    label: "Cough, cold & allergy",
    aliases: ["cough", "cold", "flu", "allergy", "allergies", "sneezing", "runny nose", "cough syrup", "antihistamine", "cold and respiratory care"],
    terms: ["cetirizine", "levocetirizine", "ambroxol", "dextromethorphan", "chlorpheniramine", "fexofenadine"],
    categories: ["Cold & Respiratory Care", "Seasonal Care"],
  },
  {
    label: "Asthma & breathing",
    aliases: ["asthma", "breathing", "inhaler", "respiratory", "wheezing", "copd"],
    terms: ["salbutamol", "montelukast", "budesonide", "formoterol"],
    categories: ["Cold & Respiratory Care"],
  },
  {
    label: "Acidity & stomach",
    aliases: ["acidity", "acid", "gastric", "gas", "stomach", "ulcer", "heartburn", "indigestion", "digestion", "gastro", "gastro intestinal", "stomach care", "stomach pain", "stomach ache", "stomachache", "abdominal pain"],
    terms: ["pantoprazole", "omeprazole", "rabeprazole", "esomeprazole", "ranitidine", "antacid"],
    categories: ["GASTRO INTESTINAL", "Stomach Care"],
  },
  {
    label: "Vomiting, diarrhoea & constipation",
    aliases: ["vomiting", "nausea", "diarrhoea", "diarrhea", "loose motion", "loose motions", "constipation", "laxative", "dehydration", "ors"],
    terms: ["ondansetron", "domperidone", "loperamide", "lactulose", "ors", "racecadotril"],
    categories: ["GASTRO INTESTINAL", "Stomach Care", "Travel Health Essentials"],
  },
  {
    label: "Blood pressure & heart",
    aliases: ["blood pressure", "bp", "hypertension", "high bp", "heart", "cardiac", "cholesterol", "chronic care"],
    terms: ["amlodipine", "telmisartan", "losartan", "atorvastatin", "rosuvastatin", "metoprolol"],
    categories: ["Chronic Care"],
  },
  {
    label: "Blood, iron & anaemia",
    aliases: ["anaemia", "anemia", "iron", "blood", "blood thinner", "haemoglobin", "hemoglobin", "blood related"],
    terms: ["ferrous", "folic acid", "clopidogrel", "aspirin", "warfarin", "iron sucrose"],
    categories: ["BLOOD RELATED"],
  },
  {
    label: "Skin care",
    aliases: ["skin", "derma", "dermatology", "rash", "acne", "pimple", "eczema", "itching", "skin cream", "psoriasis"],
    terms: ["clobetasol", "mupirocin", "adapalene", "ketoconazole", "betamethasone", "fusidic acid"],
    categories: ["DERMA"],
  },
  {
    label: "Eye & ear drops",
    aliases: ["eye", "eyes", "eye drops", "ear", "ear drops", "conjunctivitis", "dry eye", "ophthalmic", "ophthal otologicals"],
    terms: ["moxifloxacin", "tobramycin", "carboxymethylcellulose", "ofloxacin", "timolol"],
    categories: ["OPHTHAL OTOLOGICALS", "Eye & Ear Care"],
  },
  {
    label: "Hormones & thyroid",
    aliases: ["hormone", "hormones", "thyroid", "steroid", "steroids", "contraceptive", "birth control"],
    terms: ["levothyroxine", "prednisolone", "dexamethasone", "progesterone", "methylprednisolone"],
    categories: ["HORMONES"],
  },
  {
    label: "Vitamins & supplements",
    aliases: ["vitamin", "vitamins", "supplement", "supplements", "multivitamin", "calcium", "zinc", "immunity", "nutrition", "weakness"],
    terms: ["multivitamin", "vitamin d3", "calcium", "zinc", "vitamin b12", "vitamin c"],
    categories: ["Vitamins & Nutrition", "Immunity & Wellness", "Imported / International Supplements", "Preventive Health", "Nutrition & Health Drinks", "Corporate Wellness", "Healthcare Services"],
  },
  {
    label: "Sexual wellness",
    aliases: ["sexual", "sexual wellness", "erectile", "erectile dysfunction", "ed", "libido", "men's health", "mens health", "sex stimulants"],
    terms: ["sildenafil", "tadalafil", "condom", "dapoxetine"],
    categories: ["SEX STIMULANTS REJUVENATORS", "Sexual Wellness", "Intimate & Sexual Wellness", "Men’s Health"],
  },
  {
    label: "Anxiety, mood & sleep",
    aliases: ["anxiety", "depression", "sleep", "insomnia", "stress", "mental health", "mood", "sleeping"],
    terms: ["escitalopram", "sertraline", "melatonin", "fluoxetine", "ashwagandha"],
    categories: ["Mental Health & Cognitive Support", "Sleep Care"],
  },
  {
    label: "Women's health",
    aliases: ["women", "women's health", "womens health", "period", "periods", "menstrual", "pcos", "pcod", "pregnancy", "maternity", "feminine"],
    terms: ["folic acid", "progesterone", "mefenamic acid", "sanitary", "tranexamic acid"],
    categories: ["Women’s Health", "Feminine & Maternity Care"],
  },
  {
    label: "Mother, baby & kids",
    aliases: ["baby", "babies", "kids", "kid", "child", "children", "infant", "paediatric", "pediatric", "mother and baby"],
    terms: ["baby", "diaper", "paediatric", "drops", "kids"],
    categories: ["Mother & Baby Care", "Kids Health"],
  },
  {
    label: "Ayurvedic & herbal",
    aliases: ["ayurveda", "ayurvedic", "herbal", "natural", "organic"],
    terms: ["ashwagandha", "triphala", "giloy", "chyawanprash", "tulsi"],
    categories: ["Ayurvedic & Herbal Care", "Organic & Clean Label Products"],
  },
  {
    label: "Homeopathic",
    aliases: ["homeopathy", "homeopathic", "homoeopathy", "homoeopathic"],
    terms: ["dilution", "mother tincture", "biochemic"],
    categories: ["Homeopathic Care"],
  },
  {
    label: "First aid & wound care",
    aliases: ["first aid", "bandage", "wound", "antiseptic", "dressing", "cut", "burn"],
    terms: ["povidone", "bandage", "antiseptic", "cotton", "silver sulfadiazine"],
    categories: ["First Aid & Essentials", "Hospital & Professional Supplies", "Travel Health Essentials"],
  },
  {
    label: "Medical devices",
    aliases: ["device", "devices", "thermometer", "bp monitor", "glucometer", "nebulizer", "nebuliser", "oximeter", "medical equipment"],
    terms: ["thermometer", "glucometer", "nebulizer", "oximeter", "monitor"],
    categories: ["Medical Devices & Aids", "Elderly Care", "Lifestyle & Ergonomic Support", "Hospital & Professional Supplies"],
  },
  {
    label: "Elderly & mobility",
    aliases: ["elderly", "old age", "senior", "mobility", "walker", "adult diaper"],
    terms: ["adult diaper", "walker", "knee", "support"],
    categories: ["Elderly Care", "Lifestyle & Ergonomic Support", "Rehabilitation & Physiotherapy"],
  },
  {
    label: "Fitness & protein",
    aliases: ["protein", "fitness", "gym", "whey", "sports", "bodybuilding", "muscle"],
    terms: ["whey", "protein", "creatine", "electrolyte"],
    categories: ["Fitness Supplements", "Sports Recovery", "Nutrition & Health Drinks"],
  },
  {
    label: "Weight & diet",
    aliases: ["weight", "weight loss", "obesity", "diet", "slimming", "gluten free", "vegan", "healthy food", "snacks"],
    terms: ["orlistat", "green tea", "apple cider", "oats", "millet"],
    categories: ["Weight Management", "Gluten-Free & Special Diet Nutrition", "Vegan & Plant-Based Products", "Healthy Foods & Snacks"],
  },
  {
    label: "Hair care",
    aliases: ["hair", "hair fall", "hair loss", "dandruff", "baldness"],
    terms: ["minoxidil", "biotin", "ketoconazole shampoo", "hair oil"],
    categories: ["Hair Health"],
  },
  {
    label: "Personal care",
    aliases: ["personal care", "soap", "shampoo", "lotion", "sunscreen", "toothpaste", "moisturiser", "moisturizer", "face wash"],
    terms: ["soap", "shampoo", "lotion", "sunscreen", "face wash"],
    categories: ["Personal Care"],
  },
  {
    label: "Masks & air quality",
    aliases: ["mask", "masks", "n95", "pollution", "air purifier", "air quality"],
    terms: ["mask", "n95", "purifier"],
    categories: ["Air Quality & Protection"],
  },
  {
    label: "Pet care",
    aliases: ["pet", "pets", "dog", "cat", "veterinary", "vet"],
    terms: ["pet", "dog", "veterinary"],
    categories: ["Pet Care"],
  },
  {
    label: "Travel health",
    aliases: ["travel", "motion sickness", "travel sickness", "sanitizer", "sanitiser"],
    terms: ["sanitizer", "ors", "ondansetron", "cinnarizine"],
    categories: ["Travel Health Essentials"],
  },
];

/** Topics shown as quick chips under the search box. */
export const POPULAR_TOPICS = ["Antibiotics", "Pain relief", "Fever & headache", "Diabetes", "Cough, cold & allergy", "Acidity & stomach", "Vitamins & supplements", "Blood pressure & heart"];

/** Extra common generics offered as suggestions (besides every topic term). */
const EXTRA_GENERICS = [
  "aceclofenac", "acyclovir", "albendazole", "alprazolam", "amikacin", "amlodipine", "amoxicillin clavulanate", "atenolol",
  "azithromycin", "bisoprolol", "budesonide", "carvedilol", "cefpodoxime", "ceftriaxone", "cefuroxime", "cephalexin",
  "cetirizine", "ciprofloxacin", "clarithromycin", "clindamycin", "clopidogrel", "cotrimoxazole", "dexamethasone",
  "diclofenac", "dolo", "domperidone", "doxycycline", "empagliflozin", "enalapril", "esomeprazole", "famotidine",
  "fexofenadine", "fluconazole", "furosemide", "gabapentin", "gliclazide", "glimepiride", "heparin", "hydrochlorothiazide",
  "hydroxychloroquine", "ibuprofen", "insulin glargine", "ivermectin", "ketorolac", "lansoprazole", "levetiracetam",
  "levofloxacin", "levothyroxine", "linezolid", "lisinopril", "loratadine", "losartan", "meropenem", "metformin",
  "methylcobalamin", "metronidazole", "montelukast", "moxifloxacin", "naproxen", "nitrofurantoin", "norfloxacin",
  "ofloxacin", "omeprazole", "ondansetron", "pantoprazole", "paracetamol", "piperacillin", "prednisolone", "pregabalin",
  "rabeprazole", "ranitidine", "rifampicin", "rosuvastatin", "salbutamol", "sertraline", "sildenafil", "sitagliptin",
  "spironolactone", "tadalafil", "telmisartan", "tinidazole", "torsemide", "tramadol", "tranexamic acid", "valsartan",
  "vancomycin", "vitamin d3", "voglibose",
];

export const GENERICS: string[] = [...new Set([...EXTRA_GENERICS, ...TOPICS.flatMap((t) => t.terms)])].sort();

export function normaliseQuery(s: string) {
  return s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function singular(s: string) {
  return s.length > 3 && s.endsWith("s") && !s.endsWith("ss") ? s.slice(0, -1) : s;
}

const STOP = new Set(["medicine", "medicines", "tablet", "tablets", "drug", "drugs", "for", "the", "and", "of", "syrup", "capsule", "capsules"]);

/**
 * Finds the topic a plain-language query refers to, e.g. "antibiotics",
 * "medicine for sugar", "BP tablets". Returns null for ordinary product searches.
 */
export function matchTopic(query: string): Topic | null {
  const q = normaliseQuery(query);
  if (!q) return null;
  const core = q
    .split(" ")
    .filter((w) => !STOP.has(w))
    .join(" ");
  const candidates = new Set([q, core, singular(q), singular(core)].filter(Boolean));
  for (const t of TOPICS) {
    const names = [t.label, ...t.aliases].map(normaliseQuery);
    if (names.some((a) => candidates.has(a) || candidates.has(singular(a)))) return t;
  }
  // Phrase inside a longer query ("antibiotic for throat infection").
  // The longest matching phrase wins, so "stomach pain" beats "pain".
  const padded = ` ${core || q} `;
  let best: Topic | null = null;
  let bestLen = 0;
  for (const t of TOPICS) {
    for (const a of t.aliases.map(normaliseQuery)) {
      if (a.length >= 4 && a.length > bestLen && padded.includes(` ${a} `)) {
        best = t;
        bestLen = a.length;
      }
    }
  }
  return best;
}

export function topicByLabel(label: string) {
  return TOPICS.find((t) => t.label === label) ?? null;
}

function categoryKey(name: string) {
  return normaliseQuery(name);
}

/** Topics that cover a DrugSetu category (by its name). */
export function topicsForCategory(categoryName: string): Topic[] {
  const key = categoryKey(categoryName);
  return TOPICS.filter((t) => t.categories.some((c) => categoryKey(c) === key));
}

function editDistance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/** Closest known word for a misspelt query ("amoxicilin" → "amoxicillin"). */
export function correctSpelling(query: string): string | null {
  const q = normaliseQuery(query);
  if (q.length < 4) return null;
  const words = [...GENERICS, ...TOPICS.flatMap((t) => t.aliases)];
  let best: string | null = null;
  let bestD = q.length >= 7 ? 3 : 2;
  for (const w of words) {
    const d = editDistance(q, w);
    if (d > 0 && d < bestD) {
      best = w;
      bestD = d;
    }
  }
  return best;
}

export interface Suggestion {
  kind: "topic" | "generic";
  label: string;
  hint?: string;
  query: string;
}

/** Instant, offline suggestions while typing — costs no API requests. */
export function suggest(input: string, limit = 8): Suggestion[] {
  const q = normaliseQuery(input);
  if (q.length < 2) return [];
  const out: Suggestion[] = [];
  const seen = new Set<string>();
  const push = (s: Suggestion) => {
    const k = s.label.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    out.push(s);
  };

  const topicHits = TOPICS.map((t) => {
    const label = normaliseQuery(t.label);
    const alias = t.aliases.find((a) => a.startsWith(q));
    const rank = label.startsWith(q) ? 0 : alias ? 1 : label.includes(q) || t.aliases.some((a) => a.includes(q)) ? 2 : 9;
    return { t, rank, alias };
  })
    .filter((h) => h.rank < 9)
    .sort((a, b) => a.rank - b.rank);

  for (const { t, alias } of topicHits.slice(0, 4)) {
    push({
      kind: "topic",
      label: t.label,
      hint: t.terms.slice(0, 3).join(", "),
      query: alias ?? t.aliases[0],
    });
  }
  const starts = GENERICS.filter((g) => g.startsWith(q));
  const contains = GENERICS.filter((g) => !g.startsWith(q) && g.includes(q));
  for (const g of [...starts, ...contains]) {
    if (out.length >= limit) break;
    push({ kind: "generic", label: capitalise(g), query: g });
  }
  return out.slice(0, limit);
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
