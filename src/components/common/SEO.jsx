import { useLayoutEffect } from 'react';
import i18n from '../../i18n/config';
import { updateMetadata } from '../../i18n/metadata';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';

const SITE_NAME = 'GLP Pharma Standards';
const SITE_URL = 'https://glp-pharma.vercel.app';
const DEFAULT_IMAGE = `${SITE_URL}/logo.png`;

/**
 * Reusable SEO & Head Manager component powered by react-helmet-async.
 * Fully automates dynamic titles, meta descriptions, Open Graph, Twitter cards, and Schema.org JSON-LD.
 */
export const SEO = ({
  title,
  rawTitle,
  description,
  canonical,
  ogType = 'website',
  image = DEFAULT_IMAGE,
  schema,
  noIndex = false,
}) => {
  const { t } = useTranslation();
  const fullTitle = rawTitle
    ? rawTitle
    : title
    ? `${title} | ${SITE_NAME}`
    : t('seo.defaultTitle');

  const metaDesc = description || t('seo.defaultDescription');

  useLayoutEffect(() => {
    updateMetadata(t, fullTitle, metaDesc);
    return () => updateMetadata(i18n.t.bind(i18n));
  }, [t, fullTitle, metaDesc]);

  const canonicalUrl = canonical
    ? canonical.startsWith('http')
      ? canonical
      : `${SITE_URL}${canonical.startsWith('/') ? canonical : `/${canonical}`}`
    : undefined;

  const imageUrl = image?.startsWith('http') ? image : `${SITE_URL}${image?.startsWith('/') ? image : `/${image}`}`;

  return (
    <Helmet>
      {/* Primary HTML Meta Tags */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* Robots directives */}
      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow" />
      )}

      {/* Open Graph / Facebook / LinkedIn */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={ogType} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      {imageUrl && <meta property="og:image" content={imageUrl} />}

      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      {imageUrl && <meta name="twitter:image" content={imageUrl} />}

      {/* Schema.org Structured Data */}
      {schema && (
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
