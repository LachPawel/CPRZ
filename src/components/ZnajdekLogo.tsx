export function ZnajdekLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'size-[73px]',      // 56px * 1.3 = 73px
    md: 'size-[100px]',     // 77px * 1.3 = 100px
    lg: 'size-[499px]'      // 384px * 1.3 = 499px
  };

  return (
    <div className={`relative ${sizeClasses[size]}`}>
      <div className="absolute inset-0" style={{
        maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 70%)',
        WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 70%)'
      }}>
        <video 
          autoPlay 
          className="w-full h-full object-contain" 
          controlsList="nodownload" 
          loop 
          playsInline 
          muted
          style={{ mixBlendMode: 'darken' }}
        >
          <source src="https://nsmhtfvvhmhdyxvwpnvn.supabase.co/storage/v1/object/sign/f/viaWCR54vXGChrWGzvPD6_video.mp4?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV8xNGI1MzBjZi04MzVkLTRlNzMtYTczMC1jM2E4YTQyMzU5MDQiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJmL3ZpYVdDUjU0dlhHQ2hyV0d6dlBENl92aWRlby5tcDQiLCJpYXQiOjE3NjMzMTUxNzYsImV4cCI6MTc5NDg1MTE3Nn0.ehnVk4CcJasCEaNVoXFxWx06wO0ZzlB6_anlYFtNgJ0" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}