export const GENETICA_COLORS = {
  'Q75': '#3b82f6',
  'ID': '#f97316',
  'IG': '#22c55e',
  'Q85': '#a855f7',
  'RQ': '#ef4444',
  'QG': '#eab308',
  'IN': '#ec4899',
  'F1-75': '#06b6d4',
  'F1': '#06b6d4',
  'RQC': '#92400e',
  'IC': '#84cc16',
  'Sense classificar': '#6b7280',
}

export function getGeneticaColor(genetica) {
  return GENETICA_COLORS[genetica] || '#9ca3af'
}

export const MONTH_NAMES = [
  { num: 1, nom: '01-GEN' },
  { num: 2, nom: '02-FEB' },
  { num: 3, nom: '03-MAR' },
  { num: 4, nom: '04-ABR' },
  { num: 5, nom: '05-MAI' },
  { num: 6, nom: '06-JUN' },
  { num: 7, nom: '07-JUL' },
  { num: 8, nom: '08-AGO' },
  { num: 9, nom: '09-SET' },
  { num: 10, nom: '10-OCT' },
  { num: 11, nom: '11-NOV' },
  { num: 12, nom: '12-DES' },
]

export const WEBHOOK_URL = 'http://localhost:5678/webhook/actualitzar-engreixades'

// Columns to fetch — never SELECT *
export const ENGREIXADES_COLUMNS = [
  'id',
  'codi_original',
  'any_',
  'mes_nom',
  'mes_num',
  'dia_mes',
  'data_ini',
  'data_liq',
  'nom_granja',
  'codi_granja',
  'activa',
  'cal_codi',
  'cal_nom',
  'genetica',
  'tipus_pro',
  'num_part',
  'pinso',
  'caps_entrada',
  'caps_sortida',
  'per_baixes',
  'per_renocs',
  'pes_entrada',
  'pes_sortida',
  'pes_canal',
  'conversio',
  'creixement',
  'estada',
  'cost_carn',
  'desviu_viu',
  'desviu_net',
  'ing_net',
  'pin_consum',
  'pin_con_cap',
  'pin_con_dia',
  'pin_ini_cap',
  'pin_pre_cap',
  'pin_sta_cap',
  'pin_ini_con',
  'pin_pre_con',
  'pin_str_con',
  'preu_entrada',
  'preu_sortida',
  'resultat',
  'resultat_por',
  'resultat_ved',
  'resultat_por_cap',
  'resultat_ved_cap',
  'medicaments',
  'cost_inte',
  'cost_ani',
  'cost_int_dia',
  'created_at',
  'updated_at',
].join(',')

export const REPRODUCTORA_CAL_CODI = 'R'

export function isReproductora(row) {
  return row.cal_codi === REPRODUCTORA_CAL_CODI
}
