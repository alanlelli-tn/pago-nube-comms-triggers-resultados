'use client';

import { useState } from 'react';
import Image from 'next/image';

type Period = 'all' | 'last30';

type CampaignMetrics = {
  views: number;
  uniqueViews: number;
  clicks: number;
  merchants: number;
  conversions: number;
  gpvPositive: number;
  gpvAccumulated: number;
  gmvAccumulated: number;
};

type Campaign = {
  id: 'mp' | 'pp' | 'cpt';
  tag: string;
  name: string;
  url: string;
  color: string;
  previewSrc: string;
  all: CampaignMetrics;
  last30: CampaignMetrics;
};

const CAMPAIGNS: Campaign[] = [
  {
    id: 'mp',
    tag: 'Trigger MP',
    name: 'Configuración Mercado Pago',
    url: '/admin/settings/payments · evento PN_Trigger_MP',
    color: '#0050c3',
    previewSrc: '/screenshots/mp.png',
    all: { views: 13060, uniqueViews: 12768, clicks: 5412, merchants: 12768, conversions: 910, gpvPositive: 889, gpvAccumulated: 1267316285, gmvAccumulated: 2182066730 },
    last30: { views: 3580, uniqueViews: 3558, clicks: 1446, merchants: 3558, conversions: 223, gpvPositive: 212, gpvAccumulated: 98077390, gmvAccumulated: 140933876 },
  },
  {
    id: 'pp',
    tag: 'Trigger PP',
    name: 'Configuración Pagos Personalizados',
    url: '/admin/settings/payments · evento PN_Trigger_PP',
    color: '#00b4e6',
    previewSrc: '/screenshots/pp.png',
    all: { views: 5828, uniqueViews: 5656, clicks: 1413, merchants: 5656, conversions: 382, gpvPositive: 372, gpvAccumulated: 921142093, gmvAccumulated: 1540210520 },
    last30: { views: 1579, uniqueViews: 1569, clicks: 355, merchants: 1569, conversions: 77, gpvPositive: 72, gpvAccumulated: 54541455, gmvAccumulated: 137999072 },
  },
  {
    id: 'cpt',
    tag: 'Trigger CPT',
    name: 'Costos por Transacción',
    url: '/admin/account/transaction-fees/ · evento PN_Trigger_CPT',
    color: '#953e91',
    previewSrc: '/screenshots/cpt.png',
    all: { views: 17025, uniqueViews: 14963, clicks: 2620, merchants: 14963, conversions: 674, gpvPositive: 659, gpvAccumulated: 2967881224, gmvAccumulated: 6557278072 },
    last30: { views: 4398, uniqueViews: 4321, clicks: 692, merchants: 4321, conversions: 161, gpvPositive: 152, gpvAccumulated: 398688868, gmvAccumulated: 1499746520 },
  },
];

function sum(period: Period, key: keyof CampaignMetrics) {
  return CAMPAIGNS.reduce((acc, c) => acc + c[period][key], 0);
}

// Comparativo mensual (cohortes por mes de primera exposición). Cada mes usa la misma
// metodología que el resto del tablero: merchants dedup real, conversiones con
// atribución last-touch, y CVR = conversiones / merchants dedup de ese mes.
type MonthMetrics = {
  views: number;
  uniqueViews: number;
  clicks: number;
  merchants: number;
  conversions: number;
  gpvPositive: number;
  byCampaign: Record<'MP' | 'PP' | 'CPT', { views: number; uniqueViews: number; clicks: number; conversions: number }>;
};

const MONTHLY_COMPARISON: { label: string; data: MonthMetrics }[] = [
  {
    label: 'Julio 2026',
    data: {
      views: 9239,
      uniqueViews: 9115,
      clicks: 2438,
      merchants: 8031,
      conversions: 619,
      gpvPositive: 610,
      byCampaign: {
        MP: { views: 3287, uniqueViews: 3265, clicks: 1378, conversions: 247 },
        PP: { views: 1560, uniqueViews: 1552, clicks: 384, conversions: 122 },
        CPT: { views: 4392, uniqueViews: 4298, clicks: 676, conversions: 250 },
      },
    },
  },
  {
    label: 'Agosto 2026',
    data: {
      views: 10239,
      uniqueViews: 10121,
      clicks: 2767,
      merchants: 8883,
      conversions: 692,
      gpvPositive: 677,
      byCampaign: {
        MP: { views: 3738, uniqueViews: 3718, clicks: 1584, conversions: 319 },
        PP: { views: 1666, uniqueViews: 1659, clicks: 416, conversions: 135 },
        CPT: { views: 4835, uniqueViews: 4744, clicks: 767, conversions: 238 },
      },
    },
  },
  {
    label: 'Septiembre 2026',
    data: {
      views: 9557,
      uniqueViews: 9448,
      clicks: 2493,
      merchants: 8352,
      conversions: 461,
      gpvPositive: 436,
      byCampaign: {
        MP: { views: 3580, uniqueViews: 3558, clicks: 1446, conversions: 223 },
        PP: { views: 1579, uniqueViews: 1569, clicks: 355, conversions: 77 },
        CPT: { views: 4398, uniqueViews: 4321, clicks: 692, conversions: 161 },
      },
    },
  },
];

// Merchants únicos reales (deduplicados) entre las 3 campañas, calculado por fuera de
// Userflow cruzando los exports crudos de sesiones (Company: ID) de cada trigger.
// A diferencia del resto de las métricas generales, este valor NO es una suma de las
// 3 campañas — ya contempla el overlap de merchants que vieron más de un trigger.
const GENERAL_MERCHANTS_DEDUP: Record<Period, number> = {
  all: 28156,
  last30: 8352,
};

// Conversiones únicas reales (deduplicadas, atribuidas last-touch a UNA sola campaña
// cada una). A diferencia de una suma ingenua por campaña, cada merchant que convirtió
// habiendo visto más de un trigger ya está asignado a una sola — por eso la suma de las
// 3 campañas coincide exactamente con este total general.
const GENERAL_CONVERSIONS_DEDUP: Record<Period, number> = {
  all: 1966,
  last30: 461,
};

function pct(numerator: number, denominator: number) {
  if (!denominator) return '0%';
  return `${((numerator / denominator) * 100).toFixed(1)}%`;
}

function fmt(n: number) {
  return n.toLocaleString('es-AR');
}

function fmtCurrency(n: number) {
  const millones = n / 1_000_000;
  return `$${millones.toLocaleString('es-AR', { maximumFractionDigits: 1 })}M`;
}

// Cotización dólar mayorista de referencia: $1.510 ARS/USD (8 sep 2026, BCRA Com. "A" 3500).
// Se usa el mayorista (no blue/tarjeta) por ser el estándar para reportes de negocio.
// El GPV/GMV son en pesos (moneda real de la operación) — el USD es solo referencia,
// y se mueve con el tipo de cambio, que en Argentina es volátil.
const ARS_PER_USD = 1510;

function fmtUSD(n: number) {
  const millonesUsd = n / ARS_PER_USD / 1_000_000;
  return `US$${millonesUsd.toLocaleString('es-AR', { maximumFractionDigits: 2 })}M`;
}

type DeltaDir = 'up' | 'down' | 'flat';

function delta(current: number, previous: number): { text: string; dir: DeltaDir } {
  if (!previous) return { text: '—', dir: 'flat' };
  const diff = ((current - previous) / previous) * 100;
  const dir: DeltaDir = diff > 0.5 ? 'up' : diff < -0.5 ? 'down' : 'flat';
  const sign = diff > 0 ? '+' : '';
  return { text: `${sign}${diff.toFixed(1)}%`, dir };
}

function deltaPp(current: number, previous: number): { text: string; dir: DeltaDir } {
  const diff = current - previous;
  const dir: DeltaDir = diff > 0.05 ? 'up' : diff < -0.05 ? 'down' : 'flat';
  const sign = diff > 0 ? '+' : '';
  return { text: `${sign}${diff.toFixed(1)} pp`, dir };
}

export default function Page() {
  const [period, setPeriod] = useState<Period>('all');
  const [openPreview, setOpenPreview] = useState<Campaign['id'] | null>(null);

  const totals = {
    views: sum(period, 'views'),
    uniqueViews: sum(period, 'uniqueViews'),
    clicks: sum(period, 'clicks'),
    merchants: GENERAL_MERCHANTS_DEDUP[period],
    conversions: GENERAL_CONVERSIONS_DEDUP[period],
    gpvPositive: sum(period, 'gpvPositive'),
    gpvAccumulated: sum(period, 'gpvAccumulated'),
    gmvAccumulated: sum(period, 'gmvAccumulated'),
  };

  const ctr = pct(totals.clicks, totals.uniqueViews);
  const cvr = pct(totals.conversions, totals.merchants);
  const gpvShare = pct(totals.gpvPositive, totals.conversions);
  const gpvOfGmv = pct(totals.gpvAccumulated, totals.gmvAccumulated);

  const periodLabel = period === 'all' ? 'All time (9 jun – 30 sep 2026)' : 'Septiembre 2026';

  return (
    <>
      <header className="hero">
        <div className="container">
          <span className="eyebrow">Pago Nube · Lifecycle AR</span>
          <h1>Resultados: Comms por Triggers de comportamiento</h1>
          <p className="subtitle">
            Triggers in-app que interceptan al merchant en el momento exacto en que evalúa medios
            de pago — Mercado Pago, Pagos Personalizados y Costos por Transacción — para presentar
            a Pago Nube como alternativa.
            <br />
            Audiencia: merchants con Pago Nube inactivo o que nunca activaron.
          </p>
          <div className="meta-row">
            <span>
              Responsable: <strong>Alan Lelli</strong>
            </span>
            <span>
              Activación: <strong>9 jun 2026</strong>
            </span>
            <span>
              Criterio de conversión: <strong>Activación de Pago Nube</strong>
            </span>
          </div>
        </div>
      </header>

      <div className="toggle-wrap">
        <div className="toggle">
          <button className={period === 'all' ? 'active' : ''} onClick={() => setPeriod('all')}>
            All time
          </button>
          <button
            className={period === 'last30' ? 'active' : ''}
            onClick={() => setPeriod('last30')}
          >
            Septiembre
          </button>
        </div>
      </div>

      <main>
        <section className="block container">
          <div className="section-title">
            <h2>Resultados generales</h2>
            <span className="period-badge">{periodLabel}</span>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="label">Views totales</div>
              <div className="value">{fmt(totals.views)}</div>
              <div className="sub">Suma de las 3 comms</div>
            </div>
            <div className="kpi-card">
              <div className="label">Views únicos</div>
              <div className="value">{fmt(totals.uniqueViews)}</div>
              <div className="sub">Merchants-sesión únicos</div>
            </div>
            <div className="kpi-card">
              <div className="label">Clicks únicos</div>
              <div className="value">{fmt(totals.clicks)}</div>
              <div className="sub">Opción "Activar Pago Nube"</div>
            </div>
            <div className="kpi-card">
              <div className="label">CTR</div>
              <div className="value accent">{ctr}</div>
              <div className="sub">Clicks únicos / Views únicos</div>
            </div>
            <div className="kpi-card">
              <div className="label">Merchants únicos impactados</div>
              <div className="value">{fmt(totals.merchants)}</div>
              <div className="sub">Store IDs únicos entre views</div>
            </div>
            <div className="kpi-card">
              <div className="label">Conversiones</div>
              <div className="value">{fmt(totals.conversions)}</div>
              <div className="sub">Merchants que activaron Pago Nube</div>
            </div>
            <div className="kpi-card">
              <div className="label">CVR</div>
              <div className="value accent">{cvr}</div>
              <div className="sub">Conversiones / Merchants impactados</div>
            </div>
            <div className="kpi-card">
              <div className="label">Conversiones con GPV &gt; 0 (30d)</div>
              <div className="value accent">{gpvShare}</div>
              <div className="sub">{fmt(totals.gpvPositive)} de {fmt(totals.conversions)} conversiones venden</div>
            </div>
            <div className="kpi-card">
              <div className="label">GPV generado desde la activación</div>
              <div className="value accent">{fmtCurrency(totals.gpvAccumulated)}</div>
              <div className="sub">{fmtUSD(totals.gpvAccumulated)} · Acumulado vía Pago Nube desde que activaron</div>
            </div>
            <div className="kpi-card">
              <div className="label">GMV desde activación</div>
              <div className="value">{fmtCurrency(totals.gmvAccumulated)}</div>
              <div className="sub">{fmtUSD(totals.gmvAccumulated)} · Pago Nube es {gpvOfGmv} de su GMV</div>
            </div>
            <div className="kpi-card">
              <div className="label">Comunicaciones activas</div>
              <div className="value">3</div>
              <div className="sub">MP · PP · CPT</div>
            </div>
          </div>
        </section>

        <section className="block container">
          <div className="section-title">
            <h2>Desagregado por campaña</h2>
            <span className="period-badge">{periodLabel}</span>
          </div>

          <div className="campaign-grid">
            {CAMPAIGNS.map((c) => {
              const m = c[period];
              const cCtr = pct(m.clicks, m.uniqueViews);
              const cCvr = pct(m.conversions, m.merchants);
              return (
                <div
                  key={c.id}
                  className="campaign-card"
                  style={{ '--campaign-color': c.color } as React.CSSProperties}
                >
                  <div className="cc-head">
                    <span className="cc-tag">{c.tag}</span>
                  </div>
                  <h3>{c.name}</h3>
                  <div className="cc-url">{c.url}</div>

                  <button
                    type="button"
                    className="cc-preview-cta"
                    onClick={() => setOpenPreview(c.id)}
                  >
                    👁 Ver comunicación
                  </button>

                  <div className="cc-metric-row">
                    <span className="m-label">Views totales</span>
                    <span className="m-value">{fmt(m.views)}</span>
                  </div>
                  <div className="cc-metric-row">
                    <span className="m-label">Views únicos</span>
                    <span className="m-value">{fmt(m.uniqueViews)}</span>
                  </div>
                  <div className="cc-metric-row">
                    <span className="m-label">Clicks únicos (Sí)</span>
                    <span className="m-value">{fmt(m.clicks)}</span>
                  </div>
                  <div className="cc-metric-row highlight">
                    <span className="m-label">CTR</span>
                    <span className="m-value">{cCtr}</span>
                  </div>
                  <div className="cc-metric-row">
                    <span className="m-label">Merchants impactados</span>
                    <span className="m-value">{fmt(m.merchants)}</span>
                  </div>
                  <div className="cc-metric-row">
                    <span className="m-label">Conversiones</span>
                    <span className="m-value">{fmt(m.conversions)}</span>
                  </div>
                  <div className="cc-metric-row">
                    <span className="m-label">Con GPV &gt; 0 (30d)</span>
                    <span className="m-value">
                      {fmt(m.gpvPositive)} ({pct(m.gpvPositive, m.conversions)})
                    </span>
                  </div>
                  <div className="cc-metric-row cc-metric-row-stack">
                    <span className="m-label">GPV desde activación</span>
                    <span className="m-value-block">
                      <span className="m-value">{fmtCurrency(m.gpvAccumulated)}</span>
                      <span className="m-value-usd">{fmtUSD(m.gpvAccumulated)}</span>
                    </span>
                  </div>
                  <div className="cc-metric-row cc-metric-row-stack">
                    <span className="m-label">GMV desde activación</span>
                    <span className="m-value-block">
                      <span className="m-value">{fmtCurrency(m.gmvAccumulated)}</span>
                      <span className="m-value-usd">
                        {fmtUSD(m.gmvAccumulated)} ({pct(m.gpvAccumulated, m.gmvAccumulated)})
                      </span>
                    </span>
                  </div>
                  <div className="cc-metric-row highlight">
                    <span className="m-label">CVR</span>
                    <span className="m-value">{cCvr}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {openPreview && (
          <div className="preview-modal-backdrop" onClick={() => setOpenPreview(null)}>
            <div className="preview-modal" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="preview-modal-close"
                onClick={() => setOpenPreview(null)}
                aria-label="Cerrar"
              >
                ✕
              </button>
              <Image
                src={CAMPAIGNS.find((c) => c.id === openPreview)!.previewSrc}
                alt={`Vista previa del trigger in-app: ${
                  CAMPAIGNS.find((c) => c.id === openPreview)!.name
                }`}
                width={560}
                height={620}
                className="preview-modal-img"
              />
              <p className="preview-modal-caption">
                {CAMPAIGNS.find((c) => c.id === openPreview)!.name}
              </p>
            </div>
          </div>
        )}

        <section className="block container">
          <div className="section-title">
            <h2>Comparativo mensual: Julio vs. Agosto vs. Septiembre</h2>
          </div>

          <div className="month-compare-table">
            <div className="mct-row-3 mct-header">
              <span>Métrica</span>
              <span>Julio</span>
              <span>Agosto</span>
              <span>Septiembre</span>
              <span>Var. (ago→sep)</span>
            </div>

            {(() => {
              const jul = MONTHLY_COMPARISON[0].data;
              const ago = MONTHLY_COMPARISON[1].data;
              const sep = MONTHLY_COMPARISON[2].data;
              const julCtr = jul.clicks / jul.uniqueViews;
              const agoCtr = ago.clicks / ago.uniqueViews;
              const sepCtr = sep.clicks / sep.uniqueViews;
              const julCvr = jul.conversions / jul.merchants;
              const agoCvr = ago.conversions / ago.merchants;
              const sepCvr = sep.conversions / sep.merchants;
              const julGpv = jul.gpvPositive / jul.conversions;
              const agoGpv = ago.gpvPositive / ago.conversions;
              const sepGpv = sep.gpvPositive / sep.conversions;

              const rows: { label: string; jul: string; ago: string; sep: string; d: { text: string; dir: DeltaDir } }[] = [
                { label: 'Views totales', jul: fmt(jul.views), ago: fmt(ago.views), sep: fmt(sep.views), d: delta(sep.views, ago.views) },
                { label: 'Views únicos', jul: fmt(jul.uniqueViews), ago: fmt(ago.uniqueViews), sep: fmt(sep.uniqueViews), d: delta(sep.uniqueViews, ago.uniqueViews) },
                { label: 'Clicks únicos', jul: fmt(jul.clicks), ago: fmt(ago.clicks), sep: fmt(sep.clicks), d: delta(sep.clicks, ago.clicks) },
                { label: 'CTR', jul: `${(julCtr * 100).toFixed(1)}%`, ago: `${(agoCtr * 100).toFixed(1)}%`, sep: `${(sepCtr * 100).toFixed(1)}%`, d: deltaPp(sepCtr * 100, agoCtr * 100) },
                { label: 'Merchants únicos impactados', jul: fmt(jul.merchants), ago: fmt(ago.merchants), sep: fmt(sep.merchants), d: delta(sep.merchants, ago.merchants) },
                { label: 'Conversiones', jul: fmt(jul.conversions), ago: fmt(ago.conversions), sep: fmt(sep.conversions), d: delta(sep.conversions, ago.conversions) },
                { label: 'CVR', jul: `${(julCvr * 100).toFixed(1)}%`, ago: `${(agoCvr * 100).toFixed(1)}%`, sep: `${(sepCvr * 100).toFixed(1)}%`, d: deltaPp(sepCvr * 100, agoCvr * 100) },
                { label: 'Conversiones con GPV > 0', jul: `${(julGpv * 100).toFixed(1)}%`, ago: `${(agoGpv * 100).toFixed(1)}%`, sep: `${(sepGpv * 100).toFixed(1)}%`, d: deltaPp(sepGpv * 100, agoGpv * 100) },
              ];

              return rows.map((r) => (
                <div className="mct-row-3" key={r.label}>
                  <span className="mct-label">{r.label}</span>
                  <span>{r.jul}</span>
                  <span>{r.ago}</span>
                  <span>{r.sep}</span>
                  <span className={`mct-delta mct-${r.d.dir}`}>
                    {r.d.dir === 'up' ? '▲' : r.d.dir === 'down' ? '▼' : '—'} {r.d.text}
                  </span>
                </div>
              ));
            })()}
          </div>

          <div className="mct-note">
            Cada mes agrupa a los merchants por la primera vez que vieron cualquiera de los 3
            triggers dentro de ese mes calendario (cohorte por mes), con la misma metodología de
            dedup y atribución last-touch que el resto del tablero. La columna de variación
            compara agosto vs. septiembre (los dos meses más recientes).
            <br />
            <strong>Sobre la caída de CVR en septiembre:</strong> es esperable, no es una caída de
            performance. La cohorte de septiembre tuvo mucho menos tiempo para convertir al
            momento de este corte (30 sep) que las de julio y agosto — a más días desde la
            exposición, más chance de que el estado de Pago Nube ya haya cambiado.
          </div>

          <div className="campaign-grid mct-by-campaign">
            {(['MP', 'PP', 'CPT'] as const).map((camp) => {
              const jul = MONTHLY_COMPARISON[0].data.byCampaign[camp];
              const ago = MONTHLY_COMPARISON[1].data.byCampaign[camp];
              const sep = MONTHLY_COMPARISON[2].data.byCampaign[camp];
              const meta = CAMPAIGNS.find((c) => c.id === camp.toLowerCase())!;
              const julCvr = pct(jul.conversions, jul.uniqueViews);
              const agoCvr = pct(ago.conversions, ago.uniqueViews);
              const sepCvr = pct(sep.conversions, sep.uniqueViews);
              return (
                <div
                  key={camp}
                  className="campaign-card mct-mini-card"
                  style={{ '--campaign-color': meta.color } as React.CSSProperties}
                >
                  <div className="cc-head">
                    <span className="cc-tag">{meta.tag}</span>
                  </div>
                  <div className="cc-metric-row">
                    <span className="m-label">Conversiones jul → ago → sep</span>
                    <span className="m-value">
                      {fmt(jul.conversions)} → {fmt(ago.conversions)} → {fmt(sep.conversions)}
                    </span>
                  </div>
                  <div className="cc-metric-row highlight">
                    <span className="m-label">CVR jul → ago → sep</span>
                    <span className="m-value">
                      {julCvr} → {agoCvr} → {sepCvr}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="block container">
          <div className="section-title">
            <h2>Insights & highlights</h2>
          </div>
          <div className="insights-panel">
            <div className="insight-item">
              <span className="bullet">1</span>
              <span className="txt">
                <strong>MP lidera tanto en CTR (42,4%) como en CVR (7,1% all time, atribución last-touch)</strong>:
                al interceptar al merchant justo cuando está a punto de activar Mercado Pago,
                genera casi 2,5x más clicks proporcionales que CPT — y esa mayor intención también
                se traduce en la conversión más alta de las 3 comms.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">2</span>
              <span className="txt">
                <strong>PP queda segundo en conversión (CVR 6,8% all time)</strong>, pese a tener el
                reach más chico (5.656 merchants). El argumento de transferencias automáticas vs.
                verificación manual parece resolver una fricción real y concreta — MP y PP
                convierten a tasas más parecidas entre sí que frente a CPT.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">3</span>
              <span className="txt">
                <strong>CPT tiene el mayor alcance (14.963 merchants impactados, ~45% del total)</strong>
                {' '}pero la conversión más baja (4,5%). El merchant que revisa costos por transacción
                está en modo comparativo, no necesariamente en modo de decisión inmediata — más
                awareness, menos acción directa.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">4</span>
              <span className="txt">
                <strong>El CVR de septiembre es más bajo que el CVR all time en las 3 comms</strong>
                {' '}(general: 5,5% vs 7,0%). Esperable: la conversión ahora exige que el cambio de
                estado de Pago Nube sea posterior a la exposición, así que los merchants expuestos
                hace más tiempo tuvieron más días para convertir dentro de esa ventana. No es una
                caída de performance de la comunicación.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">5</span>
              <span className="txt">
                <strong>El CTR general se mantiene estable entre ventanas (28,3% all time vs 26,4% en septiembre)</strong>,
                lo que indica que el copy y el timing de los triggers siguen siendo relevantes para
                la audiencia sin señales de fatiga.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">6</span>
              <span className="txt">
                <strong>1 de cada 6,4 merchants impactados vio más de un trigger</strong> (5.231 de
                33.387, ~15,7%). El cruce más frecuente es MP-CPT (2.753 merchants), seguido de
                MP-PP (1.763) — coherente con que ambos comparten el flujo de configuración de
                medios de pago. El número de "merchants únicos impactados" ya está corregido por
                este overlap.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">7</span>
              <span className="txt">
                <strong>97,7% de las conversiones tienen GPV mayor a $0 en los últimos 30 días</strong>.
                Es una señal fuerte de calidad: la gran mayoría de las activaciones no son solo un
                cambio de estado en el sistema — el merchant efectivamente está cobrando con Pago
                Nube.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">8</span>
              <span className="txt">
                <strong>Los merchants que activaron generaron ~$5.156M en GPV vía Pago Nube desde
                que activaron</strong> (ventana de 90 días, que cubre todo el período de la campaña).
                CPT lidera en GPV total ($2.968M) a pesar de tener el CVR más bajo — su volumen de
                conversiones (674) más que compensa la tasa de conversión menor.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">9</span>
              <span className="txt">
                <strong>Pago Nube ya representa el 50,2% del GMV de esos merchants desde que activaron</strong>{' '}
                ($5.156M de GPV sobre $10.280M de GMV, medido desde la fecha real de activación de
                cada uno, con los $ de reactivaciones contaminadas excluidos en las 3 campañas). Por
                campaña: PP 59,8%, MP 58,1%, CPT 45,3%.
              </span>
            </div>
          </div>
        </section>
      </main>

      <footer className="methodology">
        <div className="container">
          <h4>Metodología</h4>
          <ul>
            <li>
              Datos de exposición y clicks: Userflow (flows MP, PP, CPT). Views y views únicos por
              sesión de flow; clicks únicos por evento de botón "Activar Pago Nube".
            </li>
            <li>
              Merchants únicos impactados (por campaña): store IDs (companies) únicos entre
              quienes vieron cada trigger.
            </li>
            <li>
              <strong>Merchants únicos impactados (general):</strong> a diferencia del resto de
              las métricas generales, este número NO es una suma de las 3 campañas — es el total
              real deduplicado, calculado cruzando los exports crudos de sesiones de las 3 comms
              (Company: ID). Hay overlap real entre campañas: 5.231 merchants vieron más de un
              trigger, por lo que el total único (28.156 all time) es menor que la suma simple de
              los 3 campañas (33.387).
            </li>
            <li>
              <strong>Conversiones (por campaña):</strong> a cada merchant convertido se le asigna
              <strong> una sola campaña por atribución last-touch</strong> — la comm que vio más
              recientemente, entre las que vio antes de que cambiara su estado de Pago Nube. Por
              eso la suma de conversiones de MP + PP + CPT coincide exactamente con el total
              general (1.966 all time): ya no hay doble conteo de merchants que vieron más de un
              trigger.
            </li>
            <li>
              <strong>Conversiones (general):</strong> merchant impactado por al menos un trigger
              cuyo estado de Pago Nube en HubSpot (Nuvem Pago Monthly Status) es{' '}
              <code>first_activation</code>, <code>comeback</code> o <code>phoenix</code>{' '}
              (fintech, sincronizado desde HubSpot), Y cuya fecha de última actualización de ese
              estado es posterior a la primera vez que vio cualquiera de los triggers.
            </li>
            <li>
              <strong>Conversiones con GPV &gt; 0:</strong> de las conversiones, cuántas tienen GPV
              (Gross Payment Volume) mayor a $0 en los últimos 30 días (<code>gpv_30d_fintech</code>,
              HubSpot). Sirve como chequeo de calidad — confirma que la activación se tradujo en uso
              real, no solo en un cambio de estado.
            </li>
            <li>
              <strong>GPV generado desde la activación:</strong> suma del <code>gpv_90d_fintech</code>{' '}
              (HubSpot) de cada merchant convertido. Como la campaña arrancó el 9 de junio, para la
              mayoría de los merchants (activados dentro de los últimos 90 días) esta ventana
              cubre todo el período desde su activación — antes de activar, el GPV vía Pago Nube
              era $0, así que no hay doble conteo. <strong>Limitación nueva en este corte:</strong>{' '}
              82 de los 1.966 merchants (4,2%) activaron entre el 9 y el 30 de junio, más de 90
              días atrás de este corte — para esos casos puntuales, la ventana de 90 días puede
              no cubrir sus primeros días de actividad, subestimando levemente su GPV individual.
              Es GPV total de la tienda vía Pago Nube, no aislado 100% al efecto del trigger si el
              merchant ya usaba el medio de pago en otro contexto.
            </li>
            <li>
              <strong>GMV desde activación:</strong> ventas totales (todos los medios de pago) de
              cada merchant convertido, sumadas desde su fecha real de activación (no una ventana
              fija) hasta hoy — mismo criterio temporal que el GPV, para que la comparación entre
              ambos sea justa. Fuente: NuvemLens (<code>orders_gmv_store_daily</code>), cruzado por
              store_id contra la fecha de activación de cada merchant. 107 de los 1.966 merchants
              no tuvieron ventas registradas desde que activaron (probablemente muy nuevos o sin
              actividad reciente).
            </li>
            <li>
              <strong>Corrección de metodología (importante):</strong> una versión anterior de este
              número usaba una ventana fija de 90 días para todos los merchants por igual. Como el
              53% de los merchants activó recién en los últimos 30 días, esa ventana fija incluía
              muchos días de ventas <em>previas</em> a la activación (vía otros medios de pago), lo
              que inflaba el GMV y subestimaba el % de Pago Nube (mostraba 29,5% en vez del ~50%
              real). Se corrigió anclando el GMV a la fecha de activación real de cada merchant.
            </li>
            <li>
              <strong>Corrección por reactivaciones contaminadas (las 3 campañas):</strong> dentro
              de cada campaña, algunas conversiones son reactivaciones ("comeback"/"phoenix" en
              HubSpot), no primeras activaciones. Para cada una, se comparó su GPV individual
              contra su propio GMV desde activación: si el GPV superaba el GMV —matemáticamente
              imposible si midieran el mismo período— es evidencia de que el merchant ya facturaba
              con Pago Nube antes de la fecha de reactivación registrada, y se excluyó ese $ del
              cálculo (las conversiones no cambian, solo el GPV/GMV atribuido). Reactivaciones
              contaminadas encontradas (jun-sep): MP 79 de 134 (59%), PP 60 de 137 (44%), CPT 63 de
              169 (37%). Los montos de GPV/GMV por campaña ya están publicados netos de esta
              corrección.
            </li>
            <li>
              <strong>Equivalente en USD:</strong> se muestra como referencia junto a cada monto en
              pesos, usando el dólar mayorista de $1.510 ARS/USD (BCRA Com. "A" 3500, 8 sep 2026) —
              no el blue ni el tarjeta. El negocio real ocurre en pesos; el USD es solo para dar
              contexto y se mueve con el tipo de cambio, que en Argentina es volátil. No se
              actualiza automáticamente con cada refresh del tablero.
            </li>
            <li>
              Limitación conocida: la fecha de "última actualización de estado" no siempre refleja
              el momento exacto del evento de activación (puede quedar congelada si el pipeline
              mensual no vuelve a escribir el registro), por lo que este número es una aproximación
              conservadora — probablemente subestima la conversión real atribuible al trigger antes
              que sobreestimarla.
            </li>
            <li>
              Views y views únicos generales sí son la suma directa de las 3 comms.
            </li>
            <li>Ventana "All time": 9 jun 2026 (activación) – 30 sep 2026.</li>
          </ul>
        </div>
      </footer>
    </>
  );
}
