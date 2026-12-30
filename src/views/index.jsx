import DataView from '../components/DataView'
import Kundli from './Kundli'
import Dasha from './Dasha'
import Shadbala from './Shadbala'
import Gemstones from './Gemstones'
import KpCharts from './KpCharts'
import { DoshaOverview, Manglik, KaalSarp, Pitra, SadeSati } from './Dosha'

const VIEWS = {
  kundli: Kundli,
  dasha: Dasha,
  'kundli/shadbala': Shadbala,
  'kundli/dosha': DoshaOverview,
  'dosha/manglik': Manglik,
  'dosha/kaalsarp': KaalSarp,
  'dosha/pitra': Pitra,
  'dosha/sadesati': SadeSati,
  'remedies/gemstones': Gemstones,
  'kp/chart': KpCharts,
  'kp/horary': KpCharts,
}

export const viewFor = (endpoint) => VIEWS[endpoint] ?? DataView
