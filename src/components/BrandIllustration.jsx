import PropTypes from 'prop-types';
import { useId } from 'react';
import './BrandIllustration.css';

const SCENES = {
  questions: [0, 0], driver: [1, 0], wash: [2, 0],
  mechanic: [0, 1], support: [1, 1], team: [2, 1],
  trust: [0, 2], stories: [1, 2], journey: [2, 2],
};
const MOMENTS = {
  relax: '240 0 550 430',
  partner: '975 0 570 430',
  booking: '240 440 550 447',
  care: '1000 475 510 412',
};

export default function BrandIllustration({ scene = 'journey', className = '' }) {
  const clipId = useId();
  const moment = MOMENTS[scene];
  const [column, row] = SCENES[scene] || SCENES.journey;
  const frame = moment || (scene === 'journey' ? '1940 1980 1060 1060' : `${column * 1000} ${row * 1000} 1000 1000`);
  const [x, y, width, height] = frame.split(' ').map(Number);
  return (
    <svg className={`brand-illustration ${className}`} viewBox={frame}
      aria-hidden="true" focusable="false">
      <defs><clipPath id={clipId}><rect x={x} y={y} width={width} height={height} /></clipPath></defs>
      <image href={moment ? '/illustrations/circleind-mascot-moments.png' : '/illustrations/circleind-mascot-transparent.png'}
        width={moment ? 1774 : 3000} height={moment ? 887 : 3000} preserveAspectRatio="none" clipPath={`url(#${clipId})`} />
    </svg>
  );
}

BrandIllustration.propTypes = {
  scene: PropTypes.oneOf([...Object.keys(SCENES), ...Object.keys(MOMENTS)]),
  className: PropTypes.string,
};
