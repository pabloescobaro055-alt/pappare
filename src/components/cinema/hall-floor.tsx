import {cinemaHallConfig as plan} from '@/data/cinema-hall';

function Olive({x,y,angle}:{x:number;y:number;angle:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <circle r="22" fill="#121712" opacity=".32"/>
    <circle r="17" fill="#433527" stroke="#ad8460" strokeWidth="2"/>
    {[0,135,270,45,180,315,90,225].map((turn,index)=>
      <g key={turn} transform={`rotate(${turn}) scale(${index%2 ? .77 : 1})`}>
        <path d="M0 0Q-16 -14 0 -33Q12 -14 0 0" fill={index%2 ? '#829668' : '#546b47'}/>
        <path d="M0 0L0 -29Q12 -14 0 0" fill="#b7c786" opacity=".42"/>
      </g>)}
  </g>;
}

export function HallFloor() {
  const {screen,walls,entrance}=plan;
  const edge=`M${screen.x1} ${screen.y1}L${screen.x2} ${screen.y2}`;
  return <g aria-hidden="true" pointerEvents="none">
    <defs>
      <pattern id="parquet" width="72" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
        <path d="M0 0H72M0 18H72M0 0V18M36 18V36" stroke="currentColor" opacity=".055" fill="none"/>
      </pattern>
      <linearGradient id="projection" gradientUnits="userSpaceOnUse" x1="120" y1="121" x2="351" y2="352">
        <stop stopColor="#ffe1a0" stopOpacity=".36"/><stop offset="1" stopColor="#ffe1a0" stopOpacity="0"/>
      </linearGradient>
      <radialGradient id="wall-lamp">
        <stop stopColor="#fff5c3"/><stop offset=".13" stopColor="#ffd48d" stopOpacity=".88"/>
        <stop offset="1" stopColor="#e9a443" stopOpacity="0"/>
      </radialGradient>
      <filter id="screen-glow" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="10"/></filter>
      <clipPath id="hall-outline"><path d={walls}/></clipPath>
    </defs>
    <path d={walls} className="hall-floor"/>
    <g clipPath="url(#hall-outline)">
      <path d={walls} fill="url(#parquet)"/>
      <path d={`${edge}L625 245L245 626Z`} fill="url(#projection)"/>
      {[[377,94],[756,106],[701,477],[126,478],[492,591]].map(([x,y])=>
        <circle key={x} cx={x} cy={y} r="36" fill="url(#wall-lamp)"/>)}
    </g>
    <path d="M532 91V156H659" className="inner-wall"/>
    <g transform={`translate(${entrance.x} ${entrance.y})`}>
      <path d="M-25 0H25" className="door-gap"/>
      <path d="M-25 0V50 A50 50 0 0 0 25 0" className="door-arc"/>
      <text y="-25" className="hall-label" textAnchor="middle">ВХОД ↓</text>
      <path d="M33 25Q120 64 34 162" className="walking-path"/>
    </g>
    <Olive x={550} y={170} angle={17}/><Olive x={740} y={147} angle={53}/>
    <Olive x={155} y={605} angle={-12}/><Olive x={674} y={558} angle={29}/>
    <path d={edge} className="screen-light" filter="url(#screen-glow)"/>
    <path d={edge} className="screen-line"/>
    <text transform="translate(144 145) rotate(-45)" textAnchor="middle" className="screen-label">ЭКРАН</text>
  </g>;
}
