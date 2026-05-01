import { useEffect, useState } from 'react';

const ICONS = ['📚', '🎓', '✏️', '💡', '🧬', '⚛️', '📐', '💻', '🧪', '🔬', '🌍', '📈'];

export default function FloatingStudyIcons() {
  const [icons, setIcons] = useState([]);

  useEffect(() => {
    // Generate an array of random items. We only do this once on mount.
    const newIcons = Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      icon: ICONS[Math.floor(Math.random() * ICONS.length)],
      left: `${Math.random() * 100}%`,
      // Distribute animation duration randomly between 30s and 60s
      duration: `${30 + Math.random() * 30}s`,
      // Start them at random times so they aren't clumped
      delay: `-${Math.random() * 60}s`,
      fontSize: `${1.5 + Math.random() * 2.5}rem`,
      // Set target opacity as a custom CSS var so the animation can use it
      opacity: 0.03 + Math.random() * 0.08,
      rotationDir: Math.random() > 0.5 ? 1 : -1
    }));
    setIcons(newIcons);
  }, []);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      pointerEvents: 'none',
      zIndex: -1, // Place directly over the background and under the UI
      overflow: 'hidden'
    }}>
      {icons.map(item => (
        <div
          key={item.id}
          className="study-icon-float"
          style={{
            position: 'absolute',
            left: item.left,
            fontSize: item.fontSize,
            animationDuration: item.duration,
            animationDelay: item.delay,
            '--target-opacity': item.opacity,
            '--rotation-dir': item.rotationDir,
            filter: 'grayscale(100%) contrast(200%) brightness(150%) blur(1px)'
          }}
        >
          {item.icon}
        </div>
      ))}
    </div>
  );
}
