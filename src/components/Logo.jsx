import PropTypes from 'prop-types';

const Logo = ({ size = 32, className = '' }) => (
  <img 
    src="/circleind-logo.png"
    alt="CircleInd logo"
    width={size} 
    height={size} 
    className={className}
    style={{ flexShrink: 0, minWidth: size, minHeight: size, objectFit: 'contain' }}
  />
);

Logo.propTypes = {
  size: PropTypes.number,
  className: PropTypes.string,
};

export default Logo;

