/** Logo "GM": quadrado arredondado em degradê com as iniciais. Usado no cabeçalho e na abertura. */
export function LogoMark({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`flex items-center justify-center bg-gradient-to-br from-accent to-accent-strong font-extrabold text-[#060B16] ${className}`}
      style={{ width: size, height: size, borderRadius: size * 0.25, fontSize: size * 0.44 }}
    >
      GM
    </span>
  )
}
