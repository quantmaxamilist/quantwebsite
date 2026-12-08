// Where each client is, at town or county level as stated in its case study. Used by the UK map and the list beside it.
import geo from './geo.json';
import { cases, mediaKey } from './work';
const raw = [
  { place: 'Pembrokeshire', keys: ['goldtrop', 'jaggerz'], side: 'l', dy: 0 },
  { place: 'Wrexham', keys: ['voyager'], side: 'l', dy: 8 },
  { place: 'Cheshire', keys: ['scarlatt'], side: 'r', dy: -4 },
  { place: 'Lancashire', keys: ['ecoheat'], side: 'l', dy: 0 },
  { place: 'West Yorkshire', keys: ['dreamhome'], side: 'r', dy: 0 },
  { place: 'London', keys: ['vector', 'rs1'], side: 'l', dy: 0 },
  { place: 'Fermanagh', keys: ['loughside'], side: 'r', dy: 0 },
];
export const places = raw.map((g) => {
  const pts = g.keys.map((k) => geo.clients.find((c) => c.slug === k)!.xy);
  return { ...g, x: pts.reduce((a, p) => a + p[0], 0) / pts.length, y: pts.reduce((a, p) => a + p[1], 0) / pts.length + g.dy, cs: g.keys.map((k) => cases.find((c) => mediaKey[c.slug] === k)!) };
});
