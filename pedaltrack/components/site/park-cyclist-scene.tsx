"use client";

import { useEffect, useState } from "react";

type TimeOfDay = "dawn" | "day" | "dusk" | "night";

function resolveTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "dusk";
  return "night";
}

function SkyClouds({ opacity = 0.16 }: { opacity?: number }) {
  return (
    <g fill="currentColor" opacity={opacity}>
      {/* Tile A (0..1440) */}
      <g>
        <path d="M120,46 h74 a14,14 0 0 0 0,-28 a18,18 0 0 0 -34,-6 a16,16 0 0 0 -30,10 a12,12 0 0 0 -10,24 z" />
        <path d="M470,64 h92 a13,13 0 0 0 0,-26 a20,20 0 0 0 -38,-7 a16,16 0 0 0 -34,11 a11,11 0 0 0 -20,22 z" />
        <path d="M890,38 h68 a12,12 0 0 0 0,-24 a16,16 0 0 0 -30,-5 a14,14 0 0 0 -26,9 a10,10 0 0 0 -12,20 z" />
        <path d="M1230,58 h84 a12,12 0 0 0 0,-24 a18,18 0 0 0 -36,-6 a14,14 0 0 0 -28,10 a11,11 0 0 0 -20,20 z" />
      </g>
      {/* Tile B (-1440..0) for seamless rightward scroll */}
      <g transform="translate(-1440, 0)">
        <path d="M120,46 h74 a14,14 0 0 0 0,-28 a18,18 0 0 0 -34,-6 a16,16 0 0 0 -30,10 a12,12 0 0 0 -10,24 z" />
        <path d="M470,64 h92 a13,13 0 0 0 0,-26 a20,20 0 0 0 -38,-7 a16,16 0 0 0 -34,11 a11,11 0 0 0 -20,22 z" />
        <path d="M890,38 h68 a12,12 0 0 0 0,-24 a16,16 0 0 0 -30,-5 a14,14 0 0 0 -26,9 a10,10 0 0 0 -12,20 z" />
        <path d="M1230,58 h84 a12,12 0 0 0 0,-24 a18,18 0 0 0 -36,-6 a14,14 0 0 0 -28,10 a11,11 0 0 0 -20,20 z" />
      </g>
    </g>
  );
}

function FarParkLayer() {
  const renderTile = (offsetX: number) => (
    <g transform={`translate(${offsetX}, 0)`}>
      {/* Rolling park horizon */}
      <path
        d="M0,180 Q180,148 360,168 T720,162 T1080,170 T1440,180 L1440,186 L0,186 Z"
        fill="currentColor"
        opacity="0.1"
      />
      {/* Distant pine/cedar silhouettes */}
      {[90, 145, 290, 340, 560, 615, 790, 845, 1060, 1110, 1310, 1370].map(
        (x, i) => {
          const h = 28 + (i % 3) * 10;
          return (
            <polygon
              key={`${offsetX}-${x}`}
              points={`${x},${172 - h} ${x - 14},172 ${x + 14},172`}
              fill="currentColor"
              opacity="0.14"
            />
          );
        }
      )}
    </g>
  );

  return (
    <g className="park-scroll-slow">
      {renderTile(0)}
      {renderTile(-1440)}
    </g>
  );
}

function MidParkLayer({ lampsLit }: { lampsLit: boolean }) {
  const renderTile = (offsetX: number) => (
    <g transform={`translate(${offsetX}, 0)`}>
      {/* Park trees */}
      {[120, 440, 760, 1080, 1360].map((x) => (
        <g key={`tree-${offsetX}-${x}`} opacity="0.28">
          <rect x={x - 2.5} y="142" width="5" height="40" fill="currentColor" />
          <circle cx={x} cy="130" r="20" fill="currentColor" />
          <circle cx={x - 12} cy="138" r="14" fill="currentColor" />
          <circle cx={x + 12} cy="138" r="14" fill="currentColor" />
        </g>
      ))}

      {/* Park benches */}
      {[265, 920].map((x) => (
        <g
          key={`bench-${offsetX}-${x}`}
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.32"
        >
          <line x1={x} y1="168" x2={x + 34} y2="168" />
          <line x1={x + 2} y1="161" x2={x + 32} y2="161" />
          <line x1={x + 5} y1="161" x2={x + 5} y2="181" />
          <line x1={x + 29} y1="161" x2={x + 29} y2="181" />
        </g>
      ))}

      {/* Vintage park lamp posts */}
      {[335, 650, 1005, 1275].map((x) => (
        <g key={`lamp-${offsetX}-${x}`}>
          {lampsLit && (
            <circle cx={x} cy="118" r="20" fill="currentColor" opacity="0.1" />
          )}
          <line
            x1={x}
            y1="122"
            x2={x}
            y2="182"
            stroke="currentColor"
            strokeWidth="2.5"
            opacity="0.34"
          />
          <circle
            cx={x}
            cy="118"
            r="5"
            fill="currentColor"
            opacity={lampsLit ? 0.85 : 0.34}
          />
        </g>
      ))}
    </g>
  );

  return (
    <g className="park-scroll-mid">
      {renderTile(0)}
      {renderTile(-1440)}
    </g>
  );
}

function GroundTrackLayer() {
  const renderTile = (offsetX: number) => (
    <g transform={`translate(${offsetX}, 0)`}>
      {/* Dashed path markings scrolling right as the bike rides left */}
      {[40, 160, 280, 400, 520, 640, 760, 880, 1000, 1120, 1240, 1360].map(
        (x) => (
          <g key={`track-${offsetX}-${x}`} opacity="0.35">
            <rect
              x={x}
              y="188"
              width="38"
              height="2"
              rx="1"
              fill="currentColor"
            />
            <path
              d={`M${x + 65},182 l-3,-7 M${x + 68},182 l1,-9 M${x + 71},182 l4,-6`}
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        )
      )}
    </g>
  );

  return (
    <g className="park-scroll-fast">
      {renderTile(0)}
      {renderTile(-1440)}
    </g>
  );
}

export function ParkCyclistScene() {
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("day");

  useEffect(() => {
    const update = () => setTimeOfDay(resolveTimeOfDay(new Date().getHours()));
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, []);

  const showStars =
    timeOfDay === "night" || timeOfDay === "dawn" || timeOfDay === "dusk";
  const starOpacity =
    timeOfDay === "night" ? 0.72 : timeOfDay === "dusk" ? 0.36 : 0.22;
  const lampsLit = timeOfDay === "night" || timeOfDay === "dusk";

  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden text-[#0a0d1e] dark:text-[#f4f7fb]"
    >
      <style>{`
        @keyframes parkScrollRight {
          from { transform: translateX(0); }
          to { transform: translateX(1440px); }
        }
        @keyframes wheelSpinLeft {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        @keyframes pedalSpinLeft {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        @keyframes sunSpinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes frameBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-1.6px); }
        }
        @keyframes starTwinkle {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.9; }
        }
        .park-scroll-clouds {
          animation: parkScrollRight 54s linear infinite;
        }
        .park-scroll-slow {
          animation: parkScrollRight 34s linear infinite;
        }
        .park-scroll-mid {
          animation: parkScrollRight 18s linear infinite;
        }
        .park-scroll-fast {
          animation: parkScrollRight 8.5s linear infinite;
        }
        .bike-wheel-spin {
          animation: wheelSpinLeft 1.45s linear infinite;
        }
        .bike-pedal-spin {
          animation: pedalSpinLeft 1.45s linear infinite;
        }
        .bike-frame-bob {
          animation: frameBob 0.72s ease-in-out infinite;
        }
        .sun-rays-spin {
          animation: sunSpinSlow 36s linear infinite;
        }
        .star-twinkle-a {
          animation: starTwinkle 3.2s ease-in-out infinite;
        }
        .star-twinkle-b {
          animation: starTwinkle 4.4s ease-in-out 1.1s infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .park-scroll-clouds,
          .park-scroll-slow,
          .park-scroll-mid,
          .park-scroll-fast,
          .bike-wheel-spin,
          .bike-pedal-spin,
          .bike-frame-bob,
          .sun-rays-spin,
          .star-twinkle-a,
          .star-twinkle-b {
            animation: none !important;
          }
        }
      `}</style>

      <svg
        viewBox="0 -14 1440 218"
        preserveAspectRatio="xMidYMax slice"
        className="block h-auto min-h-36 w-full sm:min-h-44"
      >
        {/* Celestial body depending on time of day */}
        {showStars && (
          <g fill="currentColor" opacity={starOpacity}>
            {[
              [95, 28, "a"],
              [190, 52, "b"],
              [310, 22, "a"],
              [420, 44, "b"],
              [560, 26, "a"],
              [690, 49, "b"],
              [820, 20, "a"],
              [960, 42, "b"],
              [1110, 24, "a"],
              [1240, 48, "b"],
              [1365, 30, "a"],
            ].map(([cx, cy, cls], idx) => (
              <circle
                key={idx}
                cx={cx as number}
                cy={cy as number}
                r={idx % 3 === 0 ? 1.8 : 1.2}
                className={cls === "a" ? "star-twinkle-a" : "star-twinkle-b"}
              />
            ))}
          </g>
        )}

        {timeOfDay === "night" && (
          <g transform="translate(1165, 44)" opacity="0.72">
            <path
              d="M0,-18 A18,18 0 1,0 16,10 A14,14 0 1,1 0,-18 Z"
              fill="currentColor"
            />
          </g>
        )}

        {timeOfDay === "day" && (
          <g transform="translate(1165, 46)" opacity="0.45">
            <circle cx="0" cy="0" r="14" fill="currentColor" />
            <g className="sun-rays-spin" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              {Array.from({ length: 8 }).map((_, i) => {
                const angle = (i * Math.PI) / 4;
                return (
                  <line
                    key={i}
                    x1={Math.cos(angle) * 20}
                    y1={Math.sin(angle) * 20}
                    x2={Math.cos(angle) * 26}
                    y2={Math.sin(angle) * 26}
                  />
                );
              })}
            </g>
          </g>
        )}

        {(timeOfDay === "dawn" || timeOfDay === "dusk") && (
          <g
            transform={`translate(${timeOfDay === "dawn" ? 1140 : 280}, 152)`}
            opacity="0.32"
          >
            <circle cx="0" cy="0" r="24" fill="currentColor" />
            <circle cx="0" cy="0" r="36" fill="currentColor" opacity="0.25" />
          </g>
        )}

        {/* Drifting clouds */}
        <g className="park-scroll-clouds">
          <SkyClouds opacity={timeOfDay === "night" ? 0.08 : 0.16} />
        </g>

        {/* Parallax Park Horizon & Trees */}
        <FarParkLayer />
        <MidParkLayer lampsLit={lampsLit} />

        {/* Ground Horizon Line */}
        <line
          x1="0"
          y1="182"
          x2="1440"
          y2="182"
          stroke="currentColor"
          strokeWidth="2"
          opacity="0.4"
        />

        {/* Ground Track & Grass */}
        <GroundTrackLayer />

        {/* Stationary Cyclist + Bicycle facing LEFT */}
        <g transform="translate(650, 90)">
          {/* Rear Wheel (x=82, y=68, r=24) */}
          <g>
            <circle
              cx="82"
              cy="68"
              r="23"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              opacity="0.92"
            />
            <g
              className="bike-wheel-spin"
              style={{ transformOrigin: "82px 68px" }}
              stroke="currentColor"
              strokeWidth="1.4"
              opacity="0.55"
            >
              <line x1="82" y1="45" x2="82" y2="91" />
              <line x1="59" y1="68" x2="105" y2="68" />
              <line x1="66" y1="52" x2="98" y2="84" />
              <line x1="98" y1="52" x2="66" y2="84" />
            </g>
            <circle cx="82" cy="68" r="3" fill="currentColor" />
          </g>

          {/* Front Wheel (x=0, y=68, r=24) */}
          <g>
            <circle
              cx="0"
              cy="68"
              r="23"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              opacity="0.92"
            />
            <g
              className="bike-wheel-spin"
              style={{ transformOrigin: "0px 68px" }}
              stroke="currentColor"
              strokeWidth="1.4"
              opacity="0.55"
            >
              <line x1="0" y1="45" x2="0" y2="91" />
              <line x1="-23" y1="68" x2="23" y2="68" />
              <line x1="-16" y1="52" x2="16" y2="84" />
              <line x1="16" y1="52" x2="-16" y2="84" />
            </g>
            <circle cx="0" cy="68" r="3" fill="currentColor" />
          </g>

          {/* Bike Frame & Cyclist (gentle ride bob) */}
          <g className="bike-frame-bob">
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.95"
            >
              {/* Front fork & stem */}
              <line x1="0" y1="68" x2="16" y2="27" />
              {/* Handlebar drop */}
              <path d="M16,27 L10,27 Q3,27 3,34 Q3,39 9,39" />
              {/* Top tube */}
              <line x1="16" y1="33" x2="62" y2="33" />
              {/* Down tube */}
              <line x1="16" y1="33" x2="45" y2="68" />
              {/* Seat tube + seatpost */}
              <line x1="45" y1="68" x2="66" y2="26" />
              {/* Saddle */}
              <line x1="59" y1="26" x2="75" y2="26" strokeWidth="3.6" />
              {/* Chainstay + Seatstay */}
              <line x1="45" y1="68" x2="82" y2="68" />
              <line x1="62" y1="33" x2="82" y2="68" />
            </g>

            {/* Rotating Crankset & Pedals around Bottom Bracket (45, 68) */}
            <circle
              cx="45"
              cy="68"
              r="7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.7"
            />
            <g
              className="bike-pedal-spin"
              style={{ transformOrigin: "45px 68px" }}
              stroke="currentColor"
              strokeLinecap="round"
            >
              <line x1="45" y1="56" x2="45" y2="80" strokeWidth="2.4" />
              <line x1="40" y1="56" x2="50" y2="56" strokeWidth="3" />
              <line x1="40" y1="80" x2="50" y2="80" strokeWidth="3" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
