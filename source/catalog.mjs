// Iso-live catalog. Display names match iso-art.js RIGS.
// Not the live server catalog (server/src/catalog.mjs is untouched).
// Device stats for the original 14 models follow the v1 proto numbers.
// Tidebook / TideRX / TideRTX / TideCore / TideCore Dual watts are tuning placeholders.
// Units: h in H/s (base, badge rate), w in W.

export const ALGO = { CPU: 'RandomX', GPU: 'Etchash', ASIC: 'SHA-256' };
export const COIN_OF = { CPU: 'XMR', GPU: 'ETC', ASIC: 'BTC' };
export const ALGO_OF_COIN = { XMR: 'RandomX', ETC: 'Etchash', BTC: 'SHA-256' };
export const MINED = ['BTC', 'XMR', 'ETC'];

const m = (id, model, family, h, w, dT, t_lim, extra = {}) => ({
  id, model, family, algo: ALGO[family], coin: COIN_OF[family], h_base: h, w_base: w, dT, t_lim, hyd: false,
  game_price_usd: null, buyable: false, ...extra
});

export const MODELS = [
  // Starter (GDD: Tidebook is the only multi-algo, start-only miner)
  m('start', 'Tidebook', 'CPU', 2e6, 45, 28, 90, {
    starter: true, buyable: false, game_price_usd: 0,
    algo: 'SHA-256 / RandomX / Etchash', multi_algo: true, art: 'c0'
  }),
  m('rx1', 'TideRX', 'GPU', 32e6, 180, 32, 83, { art: 'c18' }),
  m('rtx1', 'TideRTX', 'GPU', 140e6, 450, 36, 83, { art: 'c19' }),
  m('gpu1', 'GT Rig', 'GPU', 180e6, 1150, 44, 83, { art: 'c15' }),
  m('gpu2', 'RX Rig', 'GPU', 192e6, 820, 32, 83, { art: 'c16' }),
  m('gpu3', 'RTX Rig', 'GPU', 850e6, 2400, 36, 83, { art: 'c17' }),
  m('cpu1', 'Breeze S1', 'CPU', 4.2e3, 65, 40, 90, { game_price_usd: 0.20, art: 'c2' }),
  m('cpu2', 'FrostPeak T1 Tower', 'CPU', 6.8e3, 95, 32, 90, { game_price_usd: 0.40, buyable: true, art: 'c3' }),
  m('cpu3', 'FrostPeak PA-D2 Dual', 'CPU', 8.6e3, 125, 27, 90, { game_price_usd: 1.50, buyable: true, art: 'c4' }),
  m('cpu4', 'Glacier 240 AIO', 'CPU', 10.4e3, 140, 22, 90, { art: 'c5' }),
  m('tc1', 'TideCore', 'CPU', 18e3, 280, 30, 90, { art: 'c20' }),
  m('tc2', 'TideCore Dual', 'CPU', 36e3, 560, 30, 90, { art: 'c21' }),
  m('a1', 'HashBrick H1', 'ASIC', 14e12, 1350, 42, 85, { art: 'c7' }),
  m('a2', 'HashBrick H2 Dual', 'ASIC', 28e12, 2700, 42, 85, { art: 'c12' }),
  m('a3', 'HashBrick H3 Pro', 'ASIC', 53e12, 2100, 40, 85, { art: 'c8' }),
  m('a4', 'HashBrick H4', 'ASIC', 200e12, 3500, 38, 85, { art: 'c10' }),
  m('a5', 'HashBrick H4 Dual', 'ASIC', 400e12, 7000, 38, 85, { art: 'c13' }),
  m('a6', 'HashBrick H5 Hydro', 'ASIC', 580e12, 5800, 20, 85, { hyd: true, art: 'c11' }),
  m('a7', 'HashBrick H5 Hydro Dual', 'ASIC', 1160e12, 11600, 20, 85, { hyd: true, art: 'c14' })
];

export const MODEL = Object.fromEntries(MODELS.map(x => [x.id, x]));
export function findModel(q) {
  const s = String(q || '').trim().toLowerCase();
  return MODELS.find(x => x.id === s || x.model.toLowerCase() === s) || null;
}

export const PRESETS = {
  eco: { pl: 0.70, clk: -0.15 },
  standard: { pl: 1.00, clk: 0 },
  oc: { pl: 1.15, clk: 0.10 }
};
export const LIMITS = { pl: [0.50, 1.20], clk: [-0.25, 0.15], fan: [0, 1] };
export const DEFAULT_FAN = 0.7;

export const SITES = {
  Home: { name: 'Home', t_ambient: 27, kw_cap: 1.3, cooling_kw: 0.45, slots: 4, tariff_usd_kwh: 0.179 }
};

export const TUNING = {
  s_pool: 0.03,
  pool_name: 'Tidepool',
  fee: { PPS: 0.02, FPPS: 0.025, PPLNS: 0.01 },
  d_share: { BTC: 65536, XMR: 5000, ETC: 1e9 },
  pplns_n_factor: 1,
  solo_gate: { XMR: 1e6, ETC: 1e9, BTC: 100e12 },
  starter_days: 7,
  kwh_cap_days: 7,
  kwh_markup: 0,
  kwh_package_days: [1, 3],
  service_base_usd: 0.05,
  service_pct: 0.05,
  sell_fee: 0.001,
  market_fresh_ms: 60_000,
  book_recover_ms: 60_000,
  net_stale_ms: 30 * 60_000,
  segment_max_ms: 3600_000,
  welcome_min_gap_ms: 10 * 60_000,
  pplns_hist_max_ms: 2 * 86400_000
};
export const T_TARGET = { BTC: 600, XMR: 120, ETC: 13 };
export const R_SUBSIDY_ETC = 1.6384;
export const R_TAIL_XMR = 0.6;
export const btcSubsidy = h => 50 / 2 ** Math.floor(h / 210000);

export const MARKET_COINS = [
  ['BTC', 'Bitcoin'], ['ETH', 'Ethereum'], ['BNB', 'BNB'], ['XRP', 'XRP'], ['SOL', 'Solana'],
  ['TRX', 'TRON'], ['HYPE', 'Hyperliquid'], ['ZEC', 'Zcash'], ['XMR', 'Monero'], ['ETC', 'Ethereum Classic']
];

export const DISCLAIMER = 'Unofficial educational simulation. Not affiliated with or endorsed by the Bitcoin, Monero, Ethereum, Ethereum Classic, XRP Ledger, Zcash or other listed-asset projects, or any exchange. Logos are used only to identify those assets. No real mining happens on your device. In-game USD has no cash value and cannot be withdrawn. Market data: Binance, Kraken (attribution).';
