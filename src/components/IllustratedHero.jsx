import PropTypes from 'prop-types';
import BrandIllustration from './BrandIllustration';
import './IllustratedHero.css';

export default function IllustratedHero({ title, description, scene, children, compact = false }) {
  return (
    <header className={`illustrated-hero${compact ? ' illustrated-hero--compact' : ''}`}>
      <div className="illustrated-hero-copy">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
      <BrandIllustration scene={scene} className="illustrated-hero-art" />
    </header>
  );
}

IllustratedHero.propTypes = {
  title: PropTypes.node.isRequired,
  description: PropTypes.string,
  scene: PropTypes.string,
  children: PropTypes.node,
  compact: PropTypes.bool,
};
