import { useEffect, useState } from 'react';
import { Upload, Search, Building2 } from 'lucide-react';
import { ZnajdekLogo } from './ZnajdekLogo';

interface Props {
  onUploadClick: () => void;
  onReportClick: () => void;
  onOfficialClick: () => void;
  images: string[];
}

export function ZnalezioneHero({ onUploadClick, onReportClick, onOfficialClick, images }: Props) {
  const [dimensions, setDimensions] = useState({
    radius: 480,
    cardSize: 120,
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setDimensions({ radius: 260, cardSize: 80 });
      } else if (width < 1024) {
        setDimensions({ radius: 360, cardSize: 100 });
      } else {
        setDimensions({ radius: 480, cardSize: 120 });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const startAngle = 20;
  const endAngle = 160;
  const count = Math.max(images.length, 2);
  const step = (endAngle - startAngle) / (count - 1);

  return (
    <section className="relative overflow-hidden bg-[#F0F0EC] dark:bg-stone-900 min-h-screen flex flex-col">
      {/* Arc Gallery Background */}
      <div
        className="relative mx-auto"
        style={{
          width: '100%',
          height: dimensions.radius * 1.2,
        }}
      >
        <div className="absolute left-1/2 bottom-0 -translate-x-1/2">
          {images.map((src, i) => {
            const angle = startAngle + step * i;
            const angleRad = (angle * Math.PI) / 180;
            const x = Math.cos(angleRad) * dimensions.radius;
            const y = Math.sin(angleRad) * dimensions.radius;
            
            return (
              <div
                key={i}
                className="absolute opacity-0 animate-fade-in-up"
                style={{
                  width: dimensions.cardSize,
                  height: dimensions.cardSize,
                  left: `calc(50% + ${x}px)`,
                  bottom: `${y}px`,
                  transform: `translate(-50%, 50%)`,
                  animationDelay: `${i * 100}ms`,
                  animationFillMode: 'forwards',
                  zIndex: count - i,
                }}
              >
                <div 
                  className="rounded-2xl shadow-xl overflow-hidden ring-1 ring-amber-200 dark:ring-amber-800 bg-white dark:bg-stone-800 transition-transform hover:scale-105 w-full h-full"
                  style={{ transform: `rotate(${angle / 4}deg)` }}
                >
                  <img
                    src={src}
                    alt={`Item ${i + 1}`}
                    className="block w-full h-full object-cover"
                    draggable={false}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/400x400/78716c/e7e5e4?text=Item`;
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content Section */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-6 -mt-40 md:-mt-52 lg:-mt-64 pb-16">
        <div className="text-center max-w-3xl">
          <div className="mb-2 opacity-0 animate-fade-in" style={{ animationDelay: '800ms', animationFillMode: 'forwards' }}>
            <h2 className="text-5xl md:text-7xl text-amber-700 dark:text-amber-600" style={{ fontFamily: "'Delicious Handrawn', cursive" }}>
              Cześć!
            </h2>
            <h2 className="text-4xl md:text-5xl text-amber-700 dark:text-amber-600 mt-1" style={{ fontFamily: "'Delicious Handrawn', cursive" }}>
              Jestem Znajdek!
            </h2>
          </div>
          
          <div className="flex items-center justify-center mb-8 opacity-0 animate-fade-in" style={{ animationDelay: '1200ms', animationFillMode: 'forwards' }}>
            <ZnajdekLogo size="lg" />
          </div>
          
          <p className="text-xl md:text-2xl text-stone-700 dark:text-stone-300 max-w-2xl mx-auto opacity-0 animate-fade-in" style={{ animationDelay: '1600ms', animationFillMode: 'forwards' }}>
            Wykorzystuję sztuczną inteligencję by pomóc ci automatycznie dopasować znalezisko do właściciela
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 opacity-0 animate-fade-in" style={{ animationDelay: '2000ms', animationFillMode: 'forwards' }}>
            <button 
              onClick={onUploadClick}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-amber-700 dark:bg-amber-600 text-white hover:bg-amber-800 dark:hover:bg-amber-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2 justify-center font-medium"
            >
              <Upload className="w-5 h-5" />
              Znalazłem
            </button>
            <button 
              onClick={onReportClick}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-stone-700 dark:bg-stone-600 text-white hover:bg-stone-800 dark:hover:bg-stone-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2 justify-center font-medium"
            >
              <Search className="w-5 h-5" />
              Zgubiłem
            </button>
          </div>

          <div className="mt-6 opacity-0 animate-fade-in" style={{ animationDelay: '2400ms', animationFillMode: 'forwards' }}>
            <div className="h-px bg-stone-300 dark:bg-stone-700 max-w-xs mx-auto mb-6"></div>
            <button 
              onClick={onOfficialClick}
              className="w-full sm:w-auto px-8 py-4 rounded-full border-2 border-amber-700 dark:border-amber-600 text-amber-700 dark:text-amber-600 hover:bg-amber-50 dark:hover:bg-stone-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2 justify-center font-medium mx-auto"
            >
              <Building2 className="w-5 h-5" />
              Panel urzędnika (dane.gov.pl)
            </button>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-2">
              Dla jednostek samorządu terytorialnego
            </p>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translate(-50%, 60%);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 50%);
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes bounce-in {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          50% {
            opacity: 1;
            transform: scale(1.1);
          }
          100% {
            transform: scale(1);
          }
        }
        @keyframes slide-in-right {
          0% {
            opacity: 0;
            transform: translateX(20px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes wave-in {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          50% {
            opacity: 1;
            transform: translateY(-10px);
          }
          100% {
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation-name: fade-in-up;
          animation-duration: 0.8s;
          animation-timing-function: ease-out;
        }
        .animate-fade-in {
          animation-name: fade-in;
          animation-duration: 1s;
          animation-timing-function: ease-out;
        }
        .animate-bounce-in {
          animation-name: bounce-in;
          animation-duration: 1s;
          animation-timing-function: ease-out;
        }
        .animate-slide-in-right {
          animation-name: slide-in-right;
          animation-duration: 1s;
          animation-timing-function: ease-out;
        }
        .animate-wave-in {
          animation-name: wave-in;
          animation-duration: 1s;
          animation-timing-function: ease-out;
        }
      `}</style>
    </section>
  );
}