export const cinemaViews = [
  {
    id: 'table-1', x: 332, y: 610, label: 'Вид из дальней части зала', shortLabel: 'Из глубины зала',
    image: '/assets/cinema-view-from-table-1.png', alt: 'Зал PAPPARE из дальней части в направлении экрана',
    clips: [{ video: '/assets/cinema-view-from-table-1.mp4', poster: '/assets/cinema-view-from-table-1-poster.webp' }],
  },
  {
    id: 'right-corner', x: 720, y: 310, label: 'Вид из правой части зала', shortLabel: 'Справа',
    image: '/assets/cinema-view-from-right-corner.png', alt: 'Зал PAPPARE из правого угла: столы, окно и зелёные шторы',
    clips: [
      { video: '/assets/cinema-view-right-dinner.mp4', poster: '/assets/cinema-view-right-dinner.webp' },
      { video: '/assets/cinema-view-from-right-corner.mp4', poster: '/assets/cinema-view-from-right-corner-poster.webp' },
    ],
  },
] as const;
export type CinemaViewId = typeof cinemaViews[number]['id'];
