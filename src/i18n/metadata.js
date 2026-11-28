export function updateMetadata(t, title, description) {
  const pageTitle = title || t('seo.defaultTitle');
  document.title = pageTitle;
  const tags = [
    ['name="description"', description || t('seo.defaultDescription')],
    ['property="og:title"', pageTitle],
    ['property="og:description"', description || t('seo.socialDescription')],
    ['name="twitter:title"', pageTitle],
    ['name="twitter:description"', description || t('seo.twitterDescription')],
  ];
  for (const [selector, value] of tags) {
    document.head.querySelector(`meta[${selector}]`)?.setAttribute('content', value);
  }
}

export function updateOrganizationMetadata(t) {
  const element = document.getElementById('organization-schema');
  if (!element) return;
  const schema = JSON.parse(element.textContent);
  schema.description = t('seo.organizationDescription');
  schema.knowsAbout = t('seo.topics', { returnObjects: true });
  element.textContent = JSON.stringify(schema);
}
