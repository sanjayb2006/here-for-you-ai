const AnimatedBackground = ({ subtle = false }: { subtle?: boolean }) => (
  <div className="animated-bg">
    <div className={`orb orb-1 ${subtle ? 'opacity-[0.12]' : ''}`} />
    <div className={`orb orb-2 ${subtle ? 'opacity-[0.12]' : ''}`} />
    <div className={`orb orb-3 ${subtle ? 'opacity-[0.12]' : ''}`} />
  </div>
);

export default AnimatedBackground;
