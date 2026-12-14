'use client';
import {useLayoutEffect,useRef,useState,type KeyboardEvent} from 'react';
import {Check,LayoutGrid,List,Minus,Plus,RotateCcw,Video,X} from 'lucide-react';
import {money} from '@/data/cinema';
import {cinemaHallConfig as config,seatLabel,type Seat,type SeatState} from '@/data/cinema-hall';
import {cinemaViews,type CinemaViewId} from '@/data/cinema-views';
import {HallFloor} from './hall-floor';

type Props = {
  seats:Seat[]; selected:string[]; onToggle:(id:string)=>void; locked?:boolean;
  price:number; tablePrices?:Record<string,number>; onView:(id:CinemaViewId)=>void;
};
const labels = {available:'Свободно',selected:'Ваш выбор',held:'В резерве',sold:'Занято',disabled:'Недоступно'};
type Status = SeatState|'selected';
function activate(e:KeyboardEvent<SVGGElement>,action:()=>void) {
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault();
    if(!e.repeat) action();
  }
}
function seatKey(e:KeyboardEvent<SVGGElement>,action:()=>void) {
  activate(e,action);
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const nodes=Array.from(e.currentTarget.ownerSVGElement!.querySelectorAll<SVGGElement>('.hall-seat'));
  const step=['ArrowLeft','ArrowUp'].includes(e.key) ? -1 : 1;
  nodes[(nodes.indexOf(e.currentTarget)+step+nodes.length)%nodes.length]?.focus();
}
function SeatSymbol({status,number}:{status:Status;number:number}) {
  if(status==='available')return <text textAnchor="middle" dominantBaseline="central" className="seat-symbol">{number}</text>;
  const Icon=status==='selected'?Check:status==='held'?Minus:X;
  return <Icon x={-13} y={-13} size={26} strokeWidth={3} aria-hidden="true"/>;
}

export function CinemaHall({seats,selected,onToggle,locked=false,price,tablePrices,onView}:Props) {
  const [zoom,setZoom]=useState(1);
  const [list,setList]=useState(false);
  const scroll=useRef<HTMLDivElement>(null);
  const drag=useRef<{x:number;y:number;left:number;top:number}|null>(null);
  const center=useRef({x:.5,y:.5});
  function resize(next:number) {
    const el=scroll.current;
    if(!el)return;
    center.current={x:(el.scrollLeft+el.clientWidth/2)/el.scrollWidth,y:(el.scrollTop+el.clientHeight/2)/el.scrollHeight};
    setZoom(next);
  }
  useLayoutEffect(()=>{
    const el=scroll.current;
    if(!el)return;
    el.scrollLeft=center.current.x*el.scrollWidth-el.clientWidth/2;
    el.scrollTop=center.current.y*el.scrollHeight-el.clientHeight/2;
  },[zoom,list]);

  // Both modes share availability, pricing and the same table toggle.
  const tables=config.tables.map(table=>{
    const cost=tablePrices?.[table.id]??price;
    const number=String(table.number).padStart(2,'0');
    const places=table.seats.map(seat=>{
      const status:Status=selected.includes(seat.id)?'selected':seats.find(s=>s.id===seat.id)?.status??'disabled';
      const disabled=locked||(status!=='available'&&status!=='selected');
      const label=`${seatLabel(seat.id)}, ${labels[status]}, ${money(cost)}`;
      return {...seat,status,disabled,label,toggle:()=>{if(!disabled)onToggle(seat.id);}};
    });
    const enabled=places.filter(p=>!p.disabled);
    const all=enabled.length>0&&enabled.every(p=>p.status==='selected');
    const active=places.some(p=>p.status==='selected');
    function toggle(){
      for(const p of enabled)if(all||p.status!=='selected')p.toggle();
    }
    const label=`Стол ${number}, ${money(cost)} за место. ${!enabled.length?'Выбор недоступен':all?'Снять выбор':'Выбрать все свободные места'}`;
    const attrs={'aria-label':label,'aria-pressed':active&&!all?'mixed' as const:all,'aria-disabled':!enabled.length,onClick:toggle};
    return {table,cost,number,places,active,toggle,attrs};
  });

  return <div className="hall-wrap">
    <div className="hall-tools">
      <div className="hall-modes" role="group" aria-label="Вид мест">
        <button type="button" aria-pressed={!list} onClick={()=>setList(false)}><LayoutGrid size={16}/>Схема</button>
        <button type="button" aria-pressed={list} onClick={()=>setList(true)}><List size={17}/>Список</button>
      </div>
      {!list&&<div className="hall-zoom">
        <button type="button" aria-label="Уменьшить схему" onClick={()=>resize(zoom-.5)} disabled={zoom===1}><Minus size={18}/></button>
        <button type="button" aria-label="Увеличить схему" onClick={()=>resize(zoom+.5)} disabled={zoom===3}><Plus size={18}/></button>
        <button type="button" aria-label="Сбросить масштаб" onClick={()=>resize(1)} disabled={zoom===1}><RotateCcw size={16}/></button>
      </div>}
    </div>
    {list?<div className="hall-list">
      {tables.map(({table,cost,number,places,attrs})=><div key={table.id} className="hall-row">
        <button type="button" className="row-table" {...attrs} disabled={attrs['aria-disabled']}>Стол {number}<small>{money(cost)} / гость</small></button>
        {places.map(p=><button type="button" key={p.id} className={`row-seat seat-${p.status}`} aria-pressed={p.status==='selected'} aria-label={p.label} disabled={p.disabled} onClick={p.toggle}>
          {p.status==='selected'&&<Check size={14}/>}Место {p.number}
          {p.status!=='available'&&p.status!=='selected'&&<small>{labels[p.status]}</small>}
        </button>)}
      </div>)}
    </div>:<div className="hall-scroll" ref={scroll} data-zoomed={zoom>1}
      onPointerDown={e=>{
        if(zoom>1&&e.button===0&&e.pointerType==='mouse'&&!(e.target as Element).closest('[role="button"]')){
          drag.current={x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop};
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerMove={e=>{
        if(!drag.current)return;
        e.currentTarget.scrollLeft=drag.current.left-(e.clientX-drag.current.x);
        e.currentTarget.scrollTop=drag.current.top-(e.clientY-drag.current.y);
      }}
      onLostPointerCapture={()=>drag.current=null}>
      <svg className="cinema-hall" viewBox={config.viewBox} style={{width:`${zoom*100}%`,height:`${zoom*100}%`}} aria-label="Схема PAPPARE: 10 столов и 20 мест" role="group">
        <HallFloor/>
        {tables.map(({table,cost,places,number,active,toggle,attrs})=>{
          const vertical=table.orientation==='vertical';
          const w=vertical?32:60, h=vertical?60:32;
          return <g key={table.id} transform={`translate(${table.x} ${table.y})`} className={`hall-table ${active?'table-active':''}`}>
            <g role="button" tabIndex={0} {...attrs} onKeyDown={e=>activate(e,toggle)}>
              <title>{attrs['aria-label']}</title>
              <rect x={-60} y={-h-28} width="120" height={2*h+56} fill="transparent"/>
              <rect x={-w} y={-h} width={2*w} height={2*h} rx="32" className="table-top"/>
              <text className="table-number" y={-h-15} textAnchor="middle" dominantBaseline="central">{number}</text>
              <text className="table-price" y={h+16} textAnchor="middle" dominantBaseline="central">{money(cost)}</text>
            </g>
            {places.map(p=><g key={p.id} transform={`translate(${p.x} ${p.y})`} className={`hall-seat seat-${p.status}`}
              role="button" tabIndex={0} aria-disabled={p.disabled} aria-pressed={p.status==='selected'} aria-label={p.label}
              onClick={p.toggle} onKeyDown={e=>seatKey(e,p.toggle)}>
              <title>{p.label}</title><circle r="28" fill="transparent"/>
              <g className="seat-face">
                <circle className="seat-cushion" r="23"/>
                <path d="M-16 13Q0 28 16 13" className="seat-seam"/>
                <SeatSymbol number={p.number} status={p.status}/>
              </g>
            </g>)}
          </g>;
        })}
        {cinemaViews.map(view=><g key={view.id} className="hall-viewpoint" transform={`translate(${view.x} ${view.y})`} role="button" tabIndex={0}
          aria-label={view.label} onClick={()=>onView(view.id)} onKeyDown={e=>activate(e,()=>onView(view.id))}>
          <title>{view.label} · Видео и фото</title>
          <circle r="33" fill="currentColor" opacity=".14"/>
          <circle className="viewpoint-halo" r="25"/>
          <Video x="-14" y="-14" size={28} strokeWidth={2}/>
        </g>)}
      </svg>
    </div>}
    <div className="seat-legend">{(Object.keys(labels) as Status[]).map(s=><span key={s}><i className={`legend-${s}`} aria-hidden="true">{s==='selected'?'✓':s==='sold'||s==='disabled'?'×':s==='held'?'–':''}</i>{labels[s]}</span>)}</div>
    <p className="hall-footnote">{locked?'Указана цена за одного гостя':'Цена за гостя · Нажмите на номер, чтобы выбрать стол'}</p>
  </div>;
}
