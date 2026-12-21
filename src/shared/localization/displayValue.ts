type Translate = (key: string, options: {defaultValue: string}) => string;

const displayKeys: Record<string, string> = {
  active: 'display.status.active',
  inactive: 'display.status.inactive',
  pending: 'display.status.pending',
  verified: 'display.status.verified',
  disconnected: 'display.status.disconnected',
  deleted: 'display.status.deleted',
  available: 'display.status.available',
  domestic: 'display.connectionType.domestic',
  commercial: 'display.connectionType.commercial',
  industrial: 'display.connectionType.industrial',
  residential: 'display.propertyType.residential',
  'open plot': 'display.propertyType.openPlot',
  rcc: 'display.constructionType.rcc',
  'tin shed': 'display.constructionType.tinShed',
  'semi-pucca': 'display.constructionType.semiPucca',
  pucca: 'display.constructionType.pucca',
};

export const translateDisplayValue = (
  value: unknown,
  t: Translate,
): string => {
  const text = String(value ?? '');
  const key = displayKeys[text.trim().toLowerCase()];
  return key ? t(key, {defaultValue: text}) : text;
};
