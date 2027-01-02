export type MovieEvent = {
  id: string; slug: string; title: string; date: string; time: string;
  startsAt: string; image: string; heroImage: string; shortDescription: string;
  description: string; menuDescription: string; pricePerSeat: number;
  menuImage?: string;
  tablePrices?: Record<string, number>;
  bookingPaused?: boolean;
  nextScreeningSlug?: string;
  status: 'active' | 'upcoming' | 'finished' | 'sold_out'; saleStatus: 'open' | 'closed';
  venue: string; demo: boolean; duration?: string; age?: string;
  menuCourses?: { category: string; name: string }[];
};
const octoberEvents: MovieEvent[] = [11, 20, 24].map(day => (
  { id: `eat-pray-love-202610${day}`, slug: `eat-pray-love-${day}-october`, title: 'Ешь, молись, люби',
    date: `2026-10-${day}`, time: '18:00', startsAt: `2026-10-${day}T18:00:00+08:00`,
    image: '/assets/eat-pray-love-poster.png', heroImage: '/assets/eat-pray-love-poster.png',
    shortDescription: 'Любимое кино и итальянский ужин из четырёх подач.',
    description: 'В 18:00 смотрим «Ешь, молись, люби» в Pappare. К фильму подготовили меню из четырёх подач.',
    menuDescription: 'В стоимость входят четыре подачи:',
    menuCourses: [
      { category: 'Аперитив', name: 'Коктейль лимончелло' },
      { category: 'Паста', name: 'Спагетти all’Amatriciana' },
      { category: 'Пицца', name: 'Маргарита из Неаполя' },
      { category: 'Горячее', name: 'Стейк из фермерской индейки с соусом вишневый демиглас' },
    ],
    pricePerSeat: 2500, status: 'active', saleStatus: 'closed', venue: 'PAPPARE · Иркутск', demo: false }));
const expressRepeatSlug = 'polar-express-10-january-2027';
const polarExpress = {
    title: 'Полярный экспресс',
    time: '16:00',
    menuImage: '/assets/events/january-2027/express-table.webp',
    shortDescription: 'Семейный киноужин с горячим шоколадом и четырьмя подачами.',
    description: 'Отправляемся на Северный полюс! Под танец официантов в «Полярном экспрессе» подадим горячий шоколад с маршмеллоу. Впереди ещё три угощения по сюжету фильма.',
    menuDescription: 'В стоимость входят четыре подачи.',
    menuCourses: [
      { category: 'Золотой билет', name: 'Хрустящая фокачча с моцареллой' },
      { category: 'Горячий шоколад', name: 'Молочный шоколад с мини-маршмеллоу' },
      { category: 'Вагон-ресторан', name: 'Лазанья с говядиной и сыром' },
      { category: 'Первый подарок Рождества', name: 'Ванильная панна-котта с малиной и печеньем-бубенчиком' },
    ],
    venue: 'Иркутск, Сухэбатора 11а',
    pricePerSeat: 2500, status: 'active', saleStatus: 'closed', demo: false,
} satisfies Partial<MovieEvent>;

const januaryEvents: MovieEvent[] = [
  {
    ...polarExpress,
    id: 'polar-express-20270102',
    slug: 'polar-express-2-january-2027',
    date: '2027-01-02',
    startsAt: '2027-01-02T16:00:00+08:00',
    image: '/assets/events/january-2027/express-poster.webp',
    heroImage: '/assets/events/january-2027/express-poster.webp',
    bookingPaused: true,
    nextScreeningSlug: expressRepeatSlug,
  },
  {
    id: 'grinch-20270105',
    slug: 'grinch-5-january-2027',
    title: 'Гринч (2018)',
    date: '2027-01-05',
    time: '15:00',
    startsAt: '2027-01-05T15:00:00+08:00',
    image: '/assets/events/january-2027/grinch-poster.webp',
    heroImage: '/assets/events/january-2027/grinch-poster.webp',
    menuImage: '/assets/events/january-2027/grinch-table.webp',
    shortDescription: 'Семейный киноужин с зелёным зельем Гринча и четырьмя подачами.',
    description: 'Встречаем Рождество в Ктограде! Попробуем зелёное зелье Гринча, а когда его сердце вырастет втрое, подадим три песочных сердечка с малиновой глазурью.',
    menuDescription: 'В стоимость входят четыре подачи.',
    menuCourses: [
      { category: 'Завтрак Синди Лу', name: 'Тост со скрэмблом и сливочным сыром' },
      { category: 'Зелье Гринча', name: 'Яблочный лимонад с лаймом и мятой' },
      { category: 'Рождественский ужин', name: 'Запечённая курица с картофельным пюре и клюквенным соусом' },
      { category: 'Три сердца', name: 'Три песочных печенья с малиновой глазурью' },
    ],
    venue: 'Иркутск, Сухэбатора 11а',
    pricePerSeat: 2500, status: 'active', saleStatus: 'closed', demo: false,
  },
  {
    id: 'narnia-20270108',
    slug: 'narnia-8-january-2027',
    title: 'Хроники Нарнии: Лев, колдунья и волшебный шкаф',
    date: '2027-01-08',
    time: '17:00',
    startsAt: '2027-01-08T17:00:00+08:00',
    image: '/assets/events/january-2027/narnia-poster.webp',
    heroImage: '/assets/events/january-2027/narnia-poster.webp',
    menuImage: '/assets/events/january-2027/narnia-table.webp',
    shortDescription: 'Семейный киноужин с пятью подачами по сюжету фильма.',
    description: 'Открываем дверь в Нарнию! Заглянем на чай к мистеру Тумнусу, попробуем угощение Белой колдуньи и встретим весну за десертом из белого шоколада.',
    menuDescription: 'В стоимость входят пять подач.',
    menuCourses: [
      { category: 'Чай у мистера Тумнуса', name: 'Ягодный чай и тост со сливочным сыром' },
      { category: 'Подарок Белой колдуньи', name: 'Рахат-лукум в серебристой коробочке' },
      { category: 'Ужин у бобров', name: 'Рыбные палочки с запечённым картофелем и йогуртовым соусом' },
      { category: 'Пир Аслана', name: 'Запечённая курица с грибным соусом и овощами' },
      { category: 'Возвращение весны', name: 'Мусс из белого шоколада с малиной' },
    ],
    venue: 'Иркутск, Сухэбатора 11а',
    pricePerSeat: 2500, status: 'active', saleStatus: 'closed', demo: false,
  },
  {
    ...polarExpress,
    id: 'polar-express-20270110',
    slug: expressRepeatSlug,
    date: '2027-01-10',
    startsAt: '2027-01-10T16:00:00+08:00',
    image: '/assets/events/january-2027/express-10-poster.webp',
    heroImage: '/assets/events/january-2027/express-10-poster.webp',
  },
];

export const movieEvents = [...octoberEvents, ...januaryEvents];
export const venueAddress = (event: MovieEvent) =>
  event.venue === 'PAPPARE · Иркутск' ? 'PAPPARE · переулок Богданова, 4' : event.venue;
export const cinemaCopy = {
  intro: 'Вечер, в котором кино выходит за пределы экрана. Мы подаём блюда, связанные со сценами и атмосферой фильма, — а вы пробуете историю на вкус.',
};
export const eventBySlug = (slug: string) => movieEvents.find(e => e.slug === slug) || (slug === 'eat-pray-love' ? movieEvents.find(e => !isPast(e)) || movieEvents[0] : undefined);
export const eventById = (id: string) => movieEvents.find(e => e.id === id);
export const isPast = (event: MovieEvent, now = Date.now()) => Date.parse(event.startsAt) <= now || event.status === 'finished';
export const canBook = (event: MovieEvent) => !event.bookingPaused && !(process.env.NODE_ENV === 'production' && event.demo) && !isPast(event) && event.status === 'active' && event.saleStatus === 'open';
export const canSelectSeats = (event:MovieEvent) => !event.bookingPaused && !isPast(event) && event.status==='active';
export function nextScreening(event: MovieEvent) {
  if (!event.nextScreeningSlug || canSelectSeats(event)) return;
  const next = movieEvents.find(item => item.slug === event.nextScreeningSlug);
  if (next && !isPast(next)) return next;
}
export const money = (value: number) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
export const dateLabel = (event: MovieEvent) => new Intl.DateTimeFormat('ru-RU', {day:'numeric', month:'long', timeZone:'Asia/Irkutsk'}).format(new Date(event.startsAt));
