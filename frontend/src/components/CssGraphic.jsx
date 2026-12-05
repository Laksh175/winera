import React from 'react';

/**
 * Renders decorative UI icons, directional arrows, curves, and accent graphics
 * using CSS backgroundImage inside an aria-hidden element rather than an <img> tag,
 * keeping page SEO image counts focused exclusively on genuine content images.
 */
const CssGraphic = ({
  src,
  className = '',
  style = {},
  display = 'inline-block',
  backgroundSize = 'contain',
  draggable = false,
  ...rest
}) => {
  if (!src) return null;

  const mergedClassName = ['winera-css-graphic', className].filter(Boolean).join(' ');

  return (
    <span
      aria-hidden="true"
      className={mergedClassName}
      style={{
        display,
        backgroundImage: `url("${src}")`,
        backgroundSize,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        ...style
      }}
      {...rest}
    />
  );
};

export default CssGraphic;
