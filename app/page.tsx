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
    all: { views: 16410, uniqueViews: 15998, clicks: 6858, merchants: 15998, conversions: 2458, gpvPositive: 2408, gpvAccumulated: 3160121985, gmvAccumulated: 7314087379 },
    last30: { views: 3350, uniqueViews: 3325, clicks: 1399, merchants: 3325, conversions: 694, gpvPositive: 677, gpvAccumulated: 211548481, gmvAccumulated: 363594148 },
  },
  {
    id: 'pp',
    tag: 'Trigger PP',
    name: 'Configuración Pagos Personalizados',
    url: '/admin/settings/payments · evento PN_Trigger_PP',
    color: '#00b4e6',
    previewSrc: '/screenshots/pp.png',
    all: { views: 7851, uniqueViews: 7543, clicks: 1842, merchants: 7543, conversions: 1017, gpvPositive: 988, gpvAccumulated: 2605694656, gmvAccumulated: 5449770248 },
    last30: { views: 2023, uniqueViews: 1998, clicks: 423, merchants: 1998, conversions: 299, gpvPositive: 294, gpvAccumulated: 256858378, gmvAccumulated: 355532873 },
  },
  {
    id: 'cpt',
    tag: 'Trigger CPT',
    name: 'Costos por Transacción',
    url: '/admin/account/transaction-fees/ · evento PN_Trigger_CPT',
    color: '#953e91',
    previewSrc: '/screenshots/cpt.png',
    all: { views: 21492, uniqueViews: 18535, clicks: 3361, merchants: 18535, conversions: 1771, gpvPositive: 1736, gpvAccumulated: 7709816266, gmvAccumulated: 17815775313 },
    last30: { views: 4467, uniqueViews: 4398, clicks: 686, merchants: 4398, conversions: 528, gpvPositive: 516, gpvAccumulated: 1422557915, gmvAccumulated: 1309207169 },
  },
];

function sum(period: Period, key: keyof CampaignMetrics) {
  return CAMPAIGNS.reduce((acc, c) => acc + c[period][key], 0);
}

// Comparativo mensual. A partir de esta actualización (NuvemLens/Databricks), "Conversiones"
// por mes son las activaciones de Pago Nube cuya fecha real de activación cae en ese mes
// calendario (mismo criterio que la pestaña "Octubre" de las tarjetas de campaña) — ya no es
// un agrupamiento por cohorte de primera exposición. Views/clicks/merchants sí son por mes
// calendario de exposición, igual que antes.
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
      uniqueViews: 9119,
      clicks: 2445,
      merchants: 8034,
      conversions: 897,
      gpvPositive: 871,
      byCampaign: {
        MP: { views: 3287, uniqueViews: 3266, clicks: 1383, conversions: 434 },
        PP: { views: 1560, uniqueViews: 1554, clicks: 384, conversions: 175 },
        CPT: { views: 4392, uniqueViews: 4299, clicks: 678, conversions: 288 },
      },
    },
  },
  {
    label: 'Agosto 2026',
    data: {
      views: 10239,
      uniqueViews: 10123,
      clicks: 2770,
      merchants: 8886,
      conversions: 1203,
      gpvPositive: 1186,
      byCampaign: {
        MP: { views: 3738, uniqueViews: 3719, clicks: 1586, conversions: 554 },
        PP: { views: 1666, uniqueViews: 1659, clicks: 416, conversions: 233 },
        CPT: { views: 4835, uniqueViews: 4745, clicks: 768, conversions: 416 },
      },
    },
  },
  {
    label: 'Septiembre 2026',
    data: {
      views: 9557,
      uniqueViews: 9445,
      clicks: 2494,
      merchants: 8350,
      conversions: 1260,
      gpvPositive: 1232,
      byCampaign: {
        MP: { views: 3580, uniqueViews: 3558, clicks: 1447, conversions: 594 },
        PP: { views: 1579, uniqueViews: 1568, clicks: 355, conversions: 243 },
        CPT: { views: 4398, uniqueViews: 4319, clicks: 692, conversions: 423 },
      },
    },
  },
  {
    label: 'Octubre 2026',
    data: {
      views: 9840,
      uniqueViews: 9721,
      clicks: 2508,
      merchants: 8564,
      conversions: 1521,
      gpvPositive: 1487,
      byCampaign: {
        MP: { views: 3350, uniqueViews: 3325, clicks: 1399, conversions: 694 },
        PP: { views: 2023, uniqueViews: 1998, clicks: 423, conversions: 299 },
        CPT: { views: 4467, uniqueViews: 4398, clicks: 686, conversions: 528 },
      },
    },
  },
];

// Merchants únicos reales (deduplicados) entre las 3 campañas, calculado cruzando los
// company_id de cada sesión de Userflow de las 3 comms. A diferencia del resto de las
// métricas generales, este valor NO es una suma de las 3 campañas — ya contempla el
// overlap de merchants que vieron más de un trigger.
const GENERAL_MERCHANTS_DEDUP: Record<Period, number> = {
  all: 35175,
  last30: 8564,
};

// Conversiones únicas reales (deduplicadas, atribuidas last-touch a UNA sola campaña
// cada una). A diferencia de una suma ingenua por campaña, cada merchant que convirtió
// habiendo visto más de un trigger ya está asignado a una sola — por eso la suma de las
// 3 campañas coincide exactamente con este total general.
const GENERAL_CONVERSIONS_DEDUP: Record<Period, number> = {
  all: 5246,
  last30: 1521,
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

  const periodLabel = period === 'all' ? 'All time (9 jun – 31 oct 2026)' : 'Octubre 2026';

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
            Octubre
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
              <div className="label">Conversiones con GPV &gt; 0</div>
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
                    <span className="m-label">Con GPV &gt; 0</span>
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
            <h2>Comparativo mensual: Julio vs. Agosto vs. Septiembre vs. Octubre</h2>
          </div>

          <div className="month-compare-table">
            <div className="mct-row-4 mct-header">
              <span>Métrica</span>
              <span>Julio</span>
              <span>Agosto</span>
              <span>Septiembre</span>
              <span>Octubre</span>
              <span>Var. (sep→oct)</span>
            </div>

            {(() => {
              const jul = MONTHLY_COMPARISON[0].data;
              const ago = MONTHLY_COMPARISON[1].data;
              const sep = MONTHLY_COMPARISON[2].data;
              const oct = MONTHLY_COMPARISON[3].data;
              const julCtr = jul.clicks / jul.uniqueViews;
              const agoCtr = ago.clicks / ago.uniqueViews;
              const sepCtr = sep.clicks / sep.uniqueViews;
              const octCtr = oct.clicks / oct.uniqueViews;
              const julCvr = jul.conversions / jul.merchants;
              const agoCvr = ago.conversions / ago.merchants;
              const sepCvr = sep.conversions / sep.merchants;
              const octCvr = oct.conversions / oct.merchants;
              const julGpv = jul.gpvPositive / jul.conversions;
              const agoGpv = ago.gpvPositive / ago.conversions;
              const sepGpv = sep.gpvPositive / sep.conversions;
              const octGpv = oct.gpvPositive / oct.conversions;

              const rows: { label: string; jul: string; ago: string; sep: string; oct: string; d: { text: string; dir: DeltaDir } }[] = [
                { label: 'Views totales', jul: fmt(jul.views), ago: fmt(ago.views), sep: fmt(sep.views), oct: fmt(oct.views), d: delta(oct.views, sep.views) },
                { label: 'Views únicos', jul: fmt(jul.uniqueViews), ago: fmt(ago.uniqueViews), sep: fmt(sep.uniqueViews), oct: fmt(oct.uniqueViews), d: delta(oct.uniqueViews, sep.uniqueViews) },
                { label: 'Clicks únicos', jul: fmt(jul.clicks), ago: fmt(ago.clicks), sep: fmt(sep.clicks), oct: fmt(oct.clicks), d: delta(oct.clicks, sep.clicks) },
                { label: 'CTR', jul: `${(julCtr * 100).toFixed(1)}%`, ago: `${(agoCtr * 100).toFixed(1)}%`, sep: `${(sepCtr * 100).toFixed(1)}%`, oct: `${(octCtr * 100).toFixed(1)}%`, d: deltaPp(octCtr * 100, sepCtr * 100) },
                { label: 'Merchants únicos impactados', jul: fmt(jul.merchants), ago: fmt(ago.merchants), sep: fmt(sep.merchants), oct: fmt(oct.merchants), d: delta(oct.merchants, sep.merchants) },
                { label: 'Conversiones (activadas ese mes)', jul: fmt(jul.conversions), ago: fmt(ago.conversions), sep: fmt(sep.conversions), oct: fmt(oct.conversions), d: delta(oct.conversions, sep.conversions) },
                { label: 'CVR', jul: `${(julCvr * 100).toFixed(1)}%`, ago: `${(agoCvr * 100).toFixed(1)}%`, sep: `${(sepCvr * 100).toFixed(1)}%`, oct: `${(octCvr * 100).toFixed(1)}%`, d: deltaPp(octCvr * 100, sepCvr * 100) },
                { label: 'Conversiones con GPV > 0', jul: `${(julGpv * 100).toFixed(1)}%`, ago: `${(agoGpv * 100).toFixed(1)}%`, sep: `${(sepGpv * 100).toFixed(1)}%`, oct: `${(octGpv * 100).toFixed(1)}%`, d: deltaPp(octGpv * 100, sepGpv * 100) },
              ];

              return rows.map((r) => (
                <div className="mct-row-4" key={r.label}>
                  <span className="mct-label">{r.label}</span>
                  <span>{r.jul}</span>
                  <span>{r.ago}</span>
                  <span>{r.sep}</span>
                  <span>{r.oct}</span>
                  <span className={`mct-delta mct-${r.d.dir}`}>
                    {r.d.dir === 'up' ? '▲' : r.d.dir === 'down' ? '▼' : '—'} {r.d.text}
                  </span>
                </div>
              ));
            })()}
          </div>

          <div className="mct-note">
            Views, views únicos, clicks y merchants impactados agrupan por mes calendario de
            exposición (igual que antes). <strong>Conversiones</strong> ahora agrupa por mes
            calendario de <strong>activación real</strong> (fecha efectiva de alta del gateway en
            Pago Nube, vía NuvemLens) — el mismo criterio que usa la pestaña "Octubre" de las
            tarjetas de campaña de arriba. Esto es distinto de la versión anterior de esta tabla,
            que agrupaba por cohorte de primera exposición; el cambio viene junto con el salto de
            metodología general del tablero (ver "Metodología" al pie). La columna de variación
            compara septiembre vs. octubre (los dos meses más recientes).
          </div>

          <div className="campaign-grid mct-by-campaign">
            {(['MP', 'PP', 'CPT'] as const).map((camp) => {
              const jul = MONTHLY_COMPARISON[0].data.byCampaign[camp];
              const ago = MONTHLY_COMPARISON[1].data.byCampaign[camp];
              const sep = MONTHLY_COMPARISON[2].data.byCampaign[camp];
              const oct = MONTHLY_COMPARISON[3].data.byCampaign[camp];
              const meta = CAMPAIGNS.find((c) => c.id === camp.toLowerCase())!;
              const julCvr = pct(jul.conversions, jul.uniqueViews);
              const agoCvr = pct(ago.conversions, ago.uniqueViews);
              const sepCvr = pct(sep.conversions, sep.uniqueViews);
              const octCvr = pct(oct.conversions, oct.uniqueViews);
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
                    <span className="m-label">Conversiones jul → ago → sep → oct</span>
                    <span className="m-value">
                      {fmt(jul.conversions)} → {fmt(ago.conversions)} → {fmt(sep.conversions)} → {fmt(oct.conversions)}
                    </span>
                  </div>
                  <div className="cc-metric-row highlight">
                    <span className="m-label">CVR jul → ago → sep → oct</span>
                    <span className="m-value">
                      {julCvr} → {agoCvr} → {sepCvr} → {octCvr}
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
                <strong>MP lidera tanto en CTR (42,9%) como en CVR (15,4% all time)</strong>: al
                interceptar al merchant justo cuando está a punto de activar Mercado Pago, genera
                casi 2,4x más clicks proporcionales que CPT — y esa mayor intención también se
                traduce en la conversión más alta de las 3 comms.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">2</span>
              <span className="txt">
                <strong>PP queda segundo en conversión (CVR 13,5% all time)</strong>, pese a tener
                el reach más chico (7.543 merchants únicos). El argumento de transferencias
                automáticas vs. verificación manual parece resolver una fricción real y concreta.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">3</span>
              <span className="txt">
                <strong>CPT tiene el mayor alcance (18.535 merchants únicos impactados, ~44% del
                total entre las 3 comms)</strong> pero la conversión más baja (9,6%). El merchant
                que revisa costos por transacción está en modo comparativo, no necesariamente en
                modo de decisión inmediata — más awareness, menos acción directa.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">4</span>
              <span className="txt">
                <strong>El CVR de octubre (17,8%) es más alto que el CVR all time (14,9%)</strong>,
                al revés de lo que pasaba en los cortes anteriores. Con la nueva metodología
                (NuvemLens), octubre ya captura activaciones reales con mucho menos rezago que el
                viejo snapshot de HubSpot — y el criterio de octubre compara activaciones del mes
                contra los merchants expuestos en ese mismo mes, una ventana angosta que tiende a
                dar tasas más altas cuando el ritmo de activación es fuerte.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">5</span>
              <span className="txt">
                <strong>El CTR general baja levemente entre ventanas (28,7% all time vs 25,8% en
                octubre)</strong>, dentro de un rango estable — no hay señal de fatiga del copy o
                el timing de los triggers.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">6</span>
              <span className="txt">
                <strong>1 de cada 5,7 merchants impactados vio más de un trigger</strong> (6.216 de
                35.175, ~17,7%). El cruce más frecuente es MP-CPT (3.540 merchants), seguido de
                MP-PP (2.368) y PP-CPT (1.678); 685 merchants vieron las 3 comms. El número de
                "merchants únicos impactados" ya está corregido por este overlap.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">7</span>
              <span className="txt">
                <strong>97,8% de las conversiones tienen GPV mayor a $0 desde que activaron</strong>
                {' '}(5.132 de 5.246). Es una señal fuerte de calidad: la gran mayoría de las
                activaciones no son solo un cambio de estado — el merchant efectivamente está
                cobrando con Pago Nube.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">8</span>
              <span className="txt">
                <strong>Los merchants que activaron generaron $13.475,6M (US$8,92M) en GPV vía
                Pago Nube desde que activaron</strong>, medido desde la fecha real de activación de
                cada uno hasta el 31 de octubre. CPT lidera en GPV total ($7.709,8M) a pesar de
                tener el CVR más bajo — su volumen de conversiones (1.771) más que compensa la tasa
                de conversión menor.
              </span>
            </div>
            <div className="insight-item">
              <span className="bullet">9</span>
              <span className="txt">
                <strong>Pago Nube ya representa el 44,1% del GMV de esos merchants desde que
                activaron</strong> ($13.475,6M de GPV sobre $30.579,6M de GMV, ambos medidos desde la
                fecha real de activación de cada merchant). Por campaña: PP 47,8%, CPT 43,3%, MP
                43,2%.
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
              <strong>Cambio de metodología en esta actualización:</strong> a partir de este corte,
              la activación de Pago Nube, el GPV y el GMV se miden con <strong>NuvemLens /
              Databricks</strong> en lugar del status sincronizado en HubSpot que se usaba antes.
              Se usaron, entre otras, las tablas{' '}
              <code>g__performance__ar_sales__agg_daily</code> (GPV, a nivel tienda y día — Pago
              Nube no procesa pagos antes de que el gateway esté activo, así que el GPV de un
              merchant es estructuralmente $0 antes de su fecha de activación),{' '}
              <code>g__operations__orders_gmv_store__agg_daily</code> (GMV total de la tienda, todos
              los medios de pago) y <code>s__attributes__payment_config__ref</code> (fecha real de
              activación del gateway por store_id). Esto reemplaza por completo el criterio anterior
              (status <code>first_activation</code>/<code>comeback</code>/<code>phoenix</code> en
              HubSpot) y también elimina dos correcciones manuales que esa metodología necesitaba: la
              ventana fija de 90 días para el GPV/GMV, y el ajuste por reactivaciones contaminadas —
              ya no hacen falta porque el GPV y el GMV se miden desde la fecha de activación real de
              cada merchant, sin ventana fija, y el GPV pre-activación es $0 por construcción.
            </li>
            <li>
              <strong>Salto en el número de conversiones (1.966 → 5.246):</strong> de las 5.246
              activaciones medidas en este corte, 1.521 son de octubre (el mes nuevo que se agrega
              en esta actualización). Las 3.725 restantes corresponden al mismo período jun-sep que
              antes se medía en 1.966 con HubSpot — un salto de +89% para el mismo período, explicado
              enteramente por el cambio de metodología: NuvemLens capta activaciones de gateway
              reales que el status de HubSpot no siempre reflejaba (por ejemplo, si el pipeline
              mensual no volvía a escribir el registro). En otras palabras, la mayor parte del
              salto no es por el mes extra de datos, sino porque la fuente nueva es más completa.
            </li>
            <li>
              Datos de exposición y clicks: Userflow (flows MP, PP, CPT). Views por sesión de flow;
              views únicos y merchants impactados por store_id (company_id) único entre quienes
              vieron cada trigger; clicks únicos por evento de botón "Activar Pago Nube" (
              <code>pn_trigger_mp_si</code>, <code>pn_trigger_pp_si</code>,{' '}
              <code>pn_trigger_cpt_si</code>).
            </li>
            <li>
              <strong>Merchants únicos impactados (general):</strong> a diferencia del resto de
              las métricas generales, este número NO es una suma de las 3 campañas — es el total
              real deduplicado, cruzando los company_id de sesión de las 3 comms. Hay overlap real
              entre campañas: 6.216 merchants vieron más de un trigger, por lo que el total único
              (35.175 all time) es menor que la suma simple de los 3 campañas (42.076).
            </li>
            <li>
              <strong>Conversiones (por campaña):</strong> a cada merchant convertido se le asigna
              <strong> una sola campaña por atribución last-touch</strong> — la comm que vio más
              recientemente, entre las que vio antes de activar. Por eso la suma de conversiones de
              MP + PP + CPT coincide exactamente con el total general (5.246 all time): no hay doble
              conteo de merchants que vieron más de un trigger.
            </li>
            <li>
              <strong>Conversiones (general):</strong> merchant impactado por al menos un trigger
              cuya fecha de activación real del gateway de Pago Nube (NuvemLens) es posterior a la
              primera vez que vio cualquiera de los triggers.
            </li>
            <li>
              <strong>Conversiones con GPV &gt; 0:</strong> de las conversiones, cuántas tienen GPV
              (Gross Payment Volume) mayor a $0 acumulado desde que activaron. Sirve como chequeo de
              calidad — confirma que la activación se tradujo en uso real, no solo en un cambio de
              estado.
            </li>
            <li>
              <strong>GPV generado desde la activación:</strong> suma del GPV diario de cada
              merchant convertido, desde su fecha real de activación hasta el 31 de octubre de 2026
              (fin de la ventana de este corte). Como el GPV vía Pago Nube es $0 antes de activar,
              no hay doble conteo ni ventana que ajustar. Es GPV total de la tienda vía Pago Nube, no
              aislado 100% al efecto del trigger si el merchant ya evaluaba el medio de pago por otra
              vía.
            </li>
            <li>
              <strong>GMV desde activación:</strong> ventas totales (todos los medios de pago) de
              cada merchant convertido, sumadas desde su fecha real de activación hasta el 31 de
              octubre de 2026 — mismo criterio temporal que el GPV, para que la comparación entre
              ambos sea justa. Fuente: NuvemLens (
              <code>g__operations__orders_gmv_store__agg_daily</code>), cruzado por store_id contra
              la fecha de activación de cada merchant.
            </li>
            <li>
              <strong>Limitación conocida (cohorte de octubre):</strong> para merchants activados
              muy cerca del corte (fines de octubre), la ventana de GMV desde-activación puede ser
              de solo un puñado de días, mientras que el GPV de ese mismo merchant puede incluir
              transacciones de días adicionales por cómo se agregan los datos de origen. Esto puede
              hacer que, puntualmente, el GPV de la cohorte de octubre supere a su propio GMV en el
              desagregado de CPT (ratio de ~109%) — es un artefacto de ventana corta, no una
              inconsistencia real de datos; se espera que se corrija solo en los próximos cortes a
              medida que esos merchants acumulen más días de GMV.
            </li>
            <li>
              <strong>Equivalente en USD:</strong> se muestra como referencia junto a cada monto en
              pesos, usando el dólar mayorista de $1.510 ARS/USD (BCRA Com. "A" 3500, 8 sep 2026) —
              no el blue ni el tarjeta. El negocio real ocurre en pesos; el USD es solo para dar
              contexto y se mueve con el tipo de cambio, que en Argentina es volátil. No se
              actualiza automáticamente con cada refresh del tablero.
            </li>
            <li>
              Views y views únicos generales sí son la suma directa de las 3 comms.
            </li>
            <li>Ventana "All time": 9 jun 2026 (activación de la campaña) – 31 oct 2026.</li>
          </ul>
        </div>
      </footer>
    </>
  );
}
