import React from 'react';

const DEFAULT_STROKE_SRC = 'https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345696/winera_uploads/kllqvzchxecftuxi6zdn.png';

/**
 * Renders the decorative yellow brush stroke via CSS backgroundImage instead of an <img> tag,
 * keeping SEO image counts focused on genuine page content images while preserving exact layout.
 */
const YellowStrokeLine = ({
  src = DEFAULT_STROKE_SRC,
  className = '',
  style = {},
  ...rest
}) => {
  const mergedClassName = [
    'winera-yellow-stroke',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      aria-hidden="true"
      className={mergedClassName}
      style={{
        display: 'block',
        backgroundImage: `url("${src}")`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        aspectRatio: '492 / 10',
        ...style
      }}
      {...rest}
    />
  );
};

export default YellowStrokeLine;
