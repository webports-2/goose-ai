export default function FruitLogo({ size = 24, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden="true">
      <rect width="512" height="512" rx="112" fill="#121212" />
      <path d="M250 107V250H107C107 171 171 107 250 107Z" fill="#4a4a4a" />
      <circle cx="333" cy="179" r="72" fill="#fff" />
      <path d="M250 261V404H107Z" fill="#b8b8b8" />
      <path d="M261 261H404C404 340 340 404 261 404Z" fill="#7a7a7a" />
    </svg>
  );
}
