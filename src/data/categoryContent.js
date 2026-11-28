import english from '../i18n/locales/en.json';

export const categoryContent = english.catalogueGuides;

// Exact slug and alias mapping for dedicated categories
const CATEGORY_SLUG_MAP = {
  // 1. Nitroso Impurities
  'nitroso-impurities': 'nitroso-impurities',
  'nitroso-impurity': 'nitroso-impurities',
  'nitroso': 'nitroso-impurities',
  'nitrosamines': 'nitroso-impurities',
  'nitrosamine': 'nitroso-impurities',
  'nitrosamine-impurities': 'nitroso-impurities',
  'ndsr-impurities': 'nitroso-impurities',
  'ndsri': 'nitroso-impurities',
  'ndsris': 'nitroso-impurities',

  // 2. Peptides
  'peptides': 'peptides',
  'peptide': 'peptides',
  'peptide-impurities': 'peptides',
  'peptide-related-impurities': 'peptides',

  // 3. Isotope Labelled Compounds
  'isotope-labelled-compounds': 'isotope-labelled-compounds',
  'isotope-labeled-compounds': 'isotope-labelled-compounds',
  'isotope-compounds': 'isotope-labelled-compounds',
  'stable-isotope-labelled-compounds': 'isotope-labelled-compounds',
  'stable-isotopes': 'isotope-labelled-compounds',
  'stable-isotope': 'isotope-labelled-compounds',
  'isotopes': 'isotope-labelled-compounds',
  'isotope': 'isotope-labelled-compounds',

  // 4. Metabolites
  'metabolites': 'metabolites',
  'metabolite': 'metabolites',
  'drug-metabolites': 'metabolites',
  'drug-metabolite': 'metabolites',

  // 5. CRO Molecules
  'cro-molecules': 'cro-molecules',
  'cro-molecule': 'cro-molecules',
  'cro': 'cro-molecules',

  // 6. Phytochemicals
  'phyto-chemicals': 'phyto-chemicals',
  'phytochemicals': 'phyto-chemicals',
  'phyto-chemical': 'phyto-chemicals',
  'phytochemical': 'phyto-chemicals',

  // 7. Intermediates
  'intermediates': 'intermediates',
  'intermediate': 'intermediates',
  'pharmaceutical-intermediates': 'intermediates',

  // 8. Catalysts
  'catalysts': 'catalysts',
  'catalyst': 'catalysts',

  // 9. Fine Chemicals
  'fine-chemicals': 'fine-chemicals',
  'fine-chemical': 'fine-chemicals',

  // 10. Agro Chemicals
  'agro-chemicals': 'agro-chemicals',
  'agrochemicals': 'agro-chemicals',
  'agro-chemical': 'agro-chemicals',
  'agrochemical': 'agro-chemicals',

  // 11. API Impurities and Reference Standards
  'api-impurities-and-reference-standards': 'api-impurities-and-reference-standards',
  'api-impurities-and-pharmaceutical-reference-standards': 'api-impurities-and-reference-standards',
  'api-impurities': 'api-impurities-and-reference-standards',
  'api-impurity': 'api-impurities-and-reference-standards',
  'pharmaceutical-reference-standards': 'api-impurities-and-reference-standards',
  'reference-standards': 'api-impurities-and-reference-standards',
};

// Normalizer function to retrieve category content by slug or name
export function getCategoryContent(identifier, t) {
  if (!identifier) return null;
  const clean = String(identifier).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const slug = CATEGORY_SLUG_MAP[clean] || clean;
  if (!Object.hasOwn(categoryContent, slug)) return null;
  const copy = t ? t(`catalogueGuides.${slug}`, { returnObjects: true }) : categoryContent[slug];
  return { slug, ...copy };
}

