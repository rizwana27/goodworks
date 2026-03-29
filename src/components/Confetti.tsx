'use client';
import { useState, useEffect } from 'react';

const COLORS = ['#14b8a6','#f97316','#8b5cf6','#ec4899','#fbbf24','#4ade80','#60a5fa','#f472b6'];

export function Confetti({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, [onDone]);

  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 1.5,
    color: COLORS[i % COLORS.length],
    size: 6 + Math.random() * 8,
    shape: i % 3 === 0 ? '50%' : '2px',
    duration: 2.5 + Math.random() * 1.5,
  }));

  return (
    <div className="confetti-wrapper">
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            backgroundColor: p.color,
            width: p.size,
            height: p.size,
            borderRadius: p.shape,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

export function Toast({ title, message, onClose }: { title: string; message: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="toast">
      <button onClick={onClose} style={{ position: 'absolute', top: '0.5rem', right: '0.75rem', color: 'var(--text-muted)', fontSize: '1rem' }}>×</button>
      <div className="toast-title">{title}</div>
      <div className="toast-msg">{message}</div>
    </div>
  );
}
