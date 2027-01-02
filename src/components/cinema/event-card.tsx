'use client';
import {eventPriceLabel} from '@/data/cinema-pricing';

import Link from 'next/link';
import {useEffect,useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {type MovieEvent,canBook,canSelectSeats,dateLabel,isPast,nextScreening} from '@/data/cinema';
export function Availability({event}:{event:MovieEvent}) {
  const [count,setCount]=useState<number|null>(null);
  useEffect(()=>{let live=true;async function poll(){try{const r=await fetch(`/api/cinema/events/${event.id}/seats`,{cache:'no-store'});if(!r.ok)throw new Error();const data=await r.json();if(live)setCount(data.seats.filter((s:{status:string})=>s.status==='available').length);}catch{if(live)setCount(null);}}void poll();const t=setInterval(poll,7000);return()=>{live=false;clearInterval(t);};},[event.id]);
  return <span className="availability">{count===null?'Наличие мест уточняется':count===0?'Все места заняты':`Свободно ${count} из 20 мест`}</span>;
}
export function EventCard({event}:{event:MovieEvent}) {
  const next = nextScreening(event);
  return <article className={event.menuImage?'cinema-card illustrated-card':'cinema-card'}>
  <Link href={`/kino/${event.slug}`} className="card-image"><img src={event.image} alt={`Афиша фильма «${event.title}»`}/>{!event.menuImage&&<><span>{isPast(event)?'Прошедший просмотр':event.bookingPaused?'Бронирование остановлено':canBook(event)?'Бронирование открыто':'Киноужин · 20 мест'}</span><i><ArrowUpRight/></i></>}</Link>
  <div className="card-meta">{dateLabel(event)} <span>·</span> {event.time}{!event.menuImage&&<small>КИНОУЖИН</small>}</div>
  <Link href={`/kino/${event.slug}`}><h3>{event.title}</h3></Link>{event.menuImage&&<div className="card-venue">{event.venue}</div>}<p>{event.shortDescription}</p>
  <div className="card-bottom">{event.pricePerSeat>0?<span>{eventPriceLabel(event)} <small>/ гость</small></span>:<span>Меню из четырёх подач</span>}{canSelectSeats(event)?<Link href={`/kino/${event.slug}/seats`}>Выбрать места ↗</Link>:<Link href={`/kino/${event.slug}`}>Меню вечера ↗</Link>}</div>
  {canSelectSeats(event)&&<Availability event={event}/>}
  {event.bookingPaused&&!isPast(event)&&<span className="availability">Бронирование закрыто</span>}
  {next&&<Link className="order-link" href={`/kino/${next.slug}`}>Следующий показ · {dateLabel(next)} ↗</Link>}
</article>;}
