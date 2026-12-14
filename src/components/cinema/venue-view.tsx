'use client';
import {useRef,useEffect,useState} from 'react';
import {X} from 'lucide-react';
import {cinemaViews,type CinemaViewId} from '@/data/cinema-views';

export function VenueView({viewId,onClose}:{viewId:CinemaViewId|null;onClose:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [media,setMedia]=useState<number|'photo'>(0);
  const view=cinemaViews.find(item=>item.id===viewId);
  const clip=media==='photo' ? null : view?.clips[media];
  useEffect(()=>{
    const el=dialog.current;
    if(!view || !el) return;
    el.showModal();
    return ()=>{el.close();setMedia(0);};
  },[view]);
  if(!view) return null;
  return <dialog ref={dialog} className="cinema-dialog venue-dialog" aria-label={view.label}
    onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <button type="button" className="dialog-close" aria-label="Закрыть просмотр зала" onClick={onClose}><X size={20}/></button>
    {clip ? <video key={clip.video} className="venue-video" controls playsInline preload="metadata"
        poster={clip.poster} aria-label={`Видео: ${view.label.toLowerCase()}`}>
      <source src={clip.video} type="video/mp4"/>
      <a href={clip.video}>Открыть ролик</a>
    </video> : <button type="button" className="venue-photo-close" onClick={onClose} aria-label="Закрыть фотографию зала"><img src={view.image} alt={view.alt}/></button>}
    <div>
      <span className="eyebrow">{view.label.toUpperCase()}</span>
      <div className="venue-media-switch" role="group" aria-label="Видео или фото зала">
        {view.clips.map((item,i)=><button type="button" key={item.video} aria-pressed={media===i} onClick={()=>setMedia(i)}>
          {view.clips.length>1 ? `Видео ${i+1}` : 'Видео'}
        </button>)}
        <button type="button" aria-pressed={media==='photo'} onClick={()=>setMedia('photo')}>Фото</button>
      </div>
      <p>{clip?'Так выглядит киноужин с этой точки. Расстановка столов может немного меняться.':'Зал до установки экрана.'}</p>
    </div>
  </dialog>;
}
