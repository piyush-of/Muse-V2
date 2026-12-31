const PATHS: Record<string, string> = {
  Tops: 'M22 10L8 18l5 13 7-3v28h24V28l7 3 5-13-14-8c-3 7-17 7-20 0z',
  Outerwear: 'M22 8L9 17 5 50h11l2-18v26h28V32l2 18h11l-4-33-13-9-10 14z',
  Bottoms: 'M19 8h26l5 50H37l-5-32-5 32H14z',
  Shoes: 'M8 30h16l10 10 20 5q5 2 3 10H8z',
  Accessories: 'M18 24h28l6 32H12zM24 24q0-16 8-16t8 16',
};

export function GarmentDoodle({ category, color }: { category: string; color: string }) {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full" aria-label={category}>
      <path d={PATHS[category] ?? PATHS.Tops} fill={color} stroke="#1D1438" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

export function stylingTip(hex: string) {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#4A1D6E';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(clean.slice(i, i + 2), 16) || 0);
  const max = Math.max(r, g, b);
  if (max < 70) return 'Dark top: tuck it in, light bottoms, one metallic accent.';
  if (Math.min(r, g, b) > 185) return 'Light top: half-tuck with dark denim and clean sneakers.';
  if (max - Math.min(r, g, b) < 35) return 'Neutral top: layer an overshirt and add one bright accessory.';
  return 'Bold top: keep bottoms neutral and roll the sleeves once.';
}
