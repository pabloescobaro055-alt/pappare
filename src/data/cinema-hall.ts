// The diagram is illustrative. Visible numbers and booking IDs must not depend
// on the drawing coordinates: existing prices and reservations use these IDs.
export type HallTable = { id: string; number: number; shape: 'round' | 'square'; orientation: 'vertical' | 'horizontal'; x: number; y: number; rotation: number; seats: {id: string; number: number; x: number; y: number}[] };
const positions: [bookingId: number, x: number, y: number][] = [
  [10, 290, 195],
  [9, 177, 270], [8, 435, 250],
  [5, 204, 406], [6, 346, 368], [7, 488, 395], [4, 630, 386],
  [1, 242, 533], [2, 422, 522], [3, 587, 524],
];

export const cinemaHallConfig = {
  viewBox: '0 0 800 665',
  walls: 'M 22 219 L 218 23 L 286 91 H 773 V 365 L 704 426 V 594 H 370 V 647 H 122 V 319 Z',
  screen: { x1: 22, y1: 219, x2: 218, y2: 23 },
  entrance: { x: 617, y: 91 },
  tables: positions.map(([id,x,y], index): HallTable => {
    const vertical = id === 10;
    return {
      id: `table-${id}`, number: index + 1, shape: 'round',
      orientation: vertical ? 'vertical' : 'horizontal', x, y, rotation: 0,
      seats: [1,2].map(n => ({
        id: `T${String(id).padStart(2,'0')}-S${n}`, number: n,
        x: vertical ? 0 : (n===1 ? -28 : 28), y: vertical ? (n===1 ? -28 : 28) : 0,
      })),
    };
  }),
};
export const seatIds = cinemaHallConfig.tables.flatMap(t=>t.seats.map(s=>s.id)).sort();
export const seatLabel = (id: string) => {
  const table=cinemaHallConfig.tables.find(t=>t.seats.some(s=>s.id===id));
  return `Стол ${table?.number??'?'} · место ${id.slice(-1)}`;
};
export type SeatState = 'available' | 'held' | 'sold' | 'disabled';
export type Seat = { id: string; status: SeatState };
