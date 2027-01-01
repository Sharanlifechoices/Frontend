import { useCallback, useState } from 'react'
import { admin } from '../../lib/adminApi'
import { Status } from './shared'
import { capital, toStep } from './leads'
import { useAdminLoad, when } from './utils'
import { ChartTable, LineChart, Ring } from './DashCharts'
import './Insights.css'
import './Pastel.css'

// Insights: one page of totals and graphs from the website's own records (sign-ups, enquiries, Contact Us
// leads, orders, emails), plus Google Analytics visitors and Mira's conversations once those are connected.
// The backend sends totals only: no names, emails, phone numbers or birthdays reach this page.
const PERIODS = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
  { days: 365, label: '12 months' },
]

const CHANNELS = {
  instagram: 'Instagram', facebook: 'Facebook', google: 'Google', youtube: 'YouTube', whatsapp: 'WhatsApp',
  email: 'Email', ai: 'AI assistants (ChatGPT etc.)', search: 'Other search engines', direct: 'Typed in / bookmark',
  website: 'Our own website', mira: 'Mira', phone: 'Phone', other: 'Other websites and links', unknown: 'Not recorded (before tracking)',
}
const SERIES = [
  { key: 'signups', label: 'Account sign-ups', cls: 'ins-c1' },
  { key: 'enquiries', label: 'Retreat enquiries', cls: 'ins-c2' },
  { key: 'contact_leads', label: 'Contact Us form', cls: 'ins-c3' },
]
// One fixed colour per channel, so a channel keeps its colour in every period.
const CHANNEL_COLOR = { facebook: 'ins-c1', google: 'ins-c2', whatsapp: 'ins-c3', email: 'ins-c4', instagram: 'ins-c5', direct: 'ins-c6', mira: 'ins-c7', youtube: 'ins-c8' }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const n = (v) => (v ?? 0).toLocaleString('en-GB')
const money = (minor, currency) => `${currency} ${((minor || 0) / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0)

function Change({ value, previous }) {
  if (!previous) return <span className="ins-change">{value ? 'new this period' : 'none yet'}</span>
  const diff = value - previous
  const p = Math.round((diff / previous) * 100)
  const cls = diff > 0 ? 'ins-up' : diff < 0 ? 'ins-down' : ''
  return <span className={`ins-change ${cls}`}>{diff > 0 ? '+' : ''}{p}% vs previous {diff === 0 ? '(same)' : ''}</span>
}

function Kpi({ label, value, children }) {
  return (
    <div className="ins-kpi">
      <span className="ins-kpi-label">{label}</span>
      <span className="ins-kpi-value">{value}</span>
      {children}
    </div>
  )
}

function Card({ title, note, tag, children, wide, tint = '' }) {
  return (
    <section className={`ins-card ${tint && `ins-card--${tint}`} ${wide ? 'ins-wide' : ''}`}>
      <div className="ins-card-head">
        <h3>{title}</h3>
        {tag}
      </div>
      {children}
      {note && <p className="ins-note">{note}</p>}
    </section>
  )
}

const Tag = ({ tone, children }) => <span className={`ins-tag ins-tag--${tone}`}>{children}</span>

function Bars({ rows, valueLabel = (v) => n(v), color = 'ins-c1' }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <div className="ins-hbars">
      {rows.map((r) => (
        <div className="ins-hbar" key={r.label}>
          <span className="ins-hbar-label">{r.label}</span>
          <span className="ins-hbar-track"><span className={`ins-hbar-fill ${r.cls || color}`} style={{ width: `${Math.max(r.value ? 2 : 0, (r.value / max) * 100)}%` }} /></span>
          <span className="ins-hbar-value">{valueLabel(r.value, r)}</span>
        </div>
      ))}
    </div>
  )
}

function Columns({ points, height = 160, stacked, labelEvery = 1, aria }) {
  // points: [{ label, parts: [{ value, cls }] }]
  const max = Math.max(1, ...points.map((p) => p.parts.reduce((a, x) => a + x.value, 0)))
  return (
    <div className="ins-cols-wrap" role="img" aria-label={aria}>
      <div className="ins-cols" style={{ height }}>
        {points.map((p, i) => {
          const total = p.parts.reduce((a, x) => a + x.value, 0)
          return (
            <div className="ins-col" key={p.label + i} title={`${p.label}: ${p.parts.map((x) => `${x.name || ''} ${x.value}`).join(', ')}`}>
              {p.parts.map((x, k) => x.value > 0 && (
                <span key={k} className={`ins-col-part ${x.cls}`} style={{ height: `${(x.value / max) * (height - (stacked ? 0 : 18))}px` }} />
              ))}
              {!stacked && total > 0 && <span className="ins-col-value">{p.valueLabel ?? total}</span>}
            </div>
          )
        })}
      </div>
      <div className="ins-cols-axis">
        {points.map((p, i) => <span key={p.label + i}>{i % labelEvery === 0 && (labelEvery === 1 || points.length - i > labelEvery / 2) ? p.label : ''}</span>)}
      </div>
    </div>
  )
}

function Legend({ items }) {
  return (
    <div className="ins-legend">
      {items.map((s) => <span key={s.label}><i className={s.cls} />{s.label}</span>)}
    </div>
  )
}

// Health: one line per data feed (daily job, emails, forms, payments, Google Analytics, Mira, WhatsApp).
const HEALTH_ICON = { ok: '●', warn: '▲', bad: '■', off: '○' }
const HEALTH_WORD = { ok: 'Working', warn: 'Check', bad: 'Problem', off: 'Not connected' }

function Health({ rows = [] }) {
  if (!rows.length) return null
  const problems = rows.filter((r) => r.state === 'bad' || r.state === 'warn').length
  return (
    <Card wide title="Health: is every feed still sending data?"
      tag={<span className={`ins-tag ins-tag--${problems ? 'warn' : 'ok'}`}>{problems ? `${problems} to check` : 'All working'}</span>}
      note="Checked each time this page loads. Red means something has stopped; amber is worth a look.">
      <ul className="ins-health">
        {rows.map((r) => (
          <li key={r.key} className={`ins-h-${r.state}`}>
            <span className="ins-h-dot" aria-hidden="true">{HEALTH_ICON[r.state]}</span>
            <strong>{r.label}</strong>
            <span className="ins-h-word">{HEALTH_WORD[r.state]}</span>
            <span className="ins-h-detail">{r.detail}{r.last ? ` Last: ${when(r.last)}.` : ''}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

// Which numbers (1-9) got in touch and which bought. Everyone is counted once, matched by email.
function LeadsByNumber({ data, openTab }) {
  const rows = data.numbers
  const max = Math.max(1, ...rows.map((r) => Math.max(r.people, r.buyers)))
  const bar = (value, cls) => <span>{value > 0 && n(value)}<i className={cls} style={{ height: value ? `${Math.max(4, (value / max) * 88)}px` : 0 }} /></span>
  return (
    <Card tint="mint" title="Leads by number" tag={<button type="button" className="ad-link" onClick={() => openTab('people')}>Open people</button>}
      note={`People in this period, each counted once. ${n(data.unknown.people)} more got in touch and ${n(data.unknown.buyers)} more bought without a date of birth on file, so their number is not known.`}>
      <Legend items={[{ label: 'Got in touch', cls: 'ins-c1' }, { label: 'Bought', cls: 'ins-c2' }]} />
      <div className="ins-pairs" role="img" aria-label={rows.map((r) => `Number ${r.number}: ${r.people} got in touch, ${r.buyers} bought`).join('. ')}>
        {rows.map((r) => (
          <div className="ins-pair" key={r.number}>
            <div className="ins-pair-bars">{bar(r.people, 'ins-c1')}{bar(r.buyers, 'ins-c2')}</div>
            <strong>{r.number}</strong>
          </div>
        ))}
      </div>
    </Card>
  )
}

function Campaigns({ rows = [], gaOn }) {
  return (
    <Card wide title="Campaigns" tag={!gaOn && <Tag tone="soon">Visits: needs Google Analytics</Tag>}
      note="By the campaign tag in the link people arrived by (utm_campaign, e.g. numbersayso on the Meta posts). Shop views count shop, book and course pages.">
      {rows.length === 0 ? <p className="ins-muted">No tagged campaign visits in this period yet.</p> : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Campaign</th><th>Visits</th><th>Shop views</th><th>New contacts</th><th>Paid orders</th><th>Sales</th></tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.campaign}>
                <td>{c.campaign}</td>
                <td>{c.visits == null ? '-' : n(c.visits)}</td>
                <td>{c.shop_views == null ? '-' : n(c.shop_views)}</td>
                <td>{n(c.contacts)}</td>
                <td>{n(c.orders)}</td>
                <td>{Object.entries(c.sales || {}).map(([cur, m]) => money(m, cur)).join(' · ') || '-'}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function WizTecCard({ w = {}, openTab }) {
  const gaOn = w.wiztec_visits !== undefined
  return (
    <Card tint="butter" title="WizTec" tag={!gaOn && <Tag tone="soon">Visits: needs Google Analytics</Tag>}
      note="The /wiztec page: business enquiries for WizTec, kept apart from My LifeChoices.">
      <div className="ins-minis">
        <div><span className="ins-kpi-label">Page views</span><span className="ins-kpi-value">{gaOn ? n(w.wiztec_visits) : '-'}</span>
          {gaOn && <span className="ins-change">{n(w.wiztec_visitors)} visitors</span>}</div>
        <div><span className="ins-kpi-label">Pitch video plays</span><span className="ins-kpi-value">{w.pitch_plays !== undefined ? n(w.pitch_plays) : '-'}</span></div>
        <div><span className="ins-kpi-label">Went to WhatsApp</span><span className="ins-kpi-value">{w.whatsapp_clicks !== undefined ? n(w.whatsapp_clicks) : '-'}</span></div>
        <div><span className="ins-kpi-label">Enquiries saved</span><span className="ins-kpi-value">{n(w.leads)}</span><Change value={w.leads || 0} previous={w.leads_previous} /></div>
      </div>
      {w.leads > 0 && <button type="button" className="ad-link" onClick={() => openTab('leads')}>Open leads</button>}
    </Card>
  )
}

function Setup({ data }) {
  const s = data.setup || {}
  const items = [
    !s.lead_sources && 'Database update 0018 has not been run yet, so new sign-ups, enquiries and orders do not record where people came from.',
    !s.contact_leads && 'The Contact Us leads table does not exist yet (same database update 0018).',
    !s.ga4 && (data.ga4?.error || 'Google Analytics is not connected yet, so visitor numbers are missing.'),
    !s.mira && (data.mira?.error || 'Mira (ElevenLabs) is not connected yet, so her conversations are not counted.'),
    !s.whatsapp && (data.whatsapp?.error || 'WhatsApp chats are not connected yet (Telnyx, keeping your number and the phone app). Clicks on the WhatsApp buttons are counted by Google Analytics.'),
  ].filter(Boolean)
  return (
    <details className="ins-setup">
      <summary>Still to switch on ({items.length})</summary>
      <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
    </details>
  )
}

function Insights({ data, openTab }) {
  const k = data.kpis
  const kind = data.period.bucket
  const series = data.contacts_series

  // The ring shows the channels with a colour of their own; the small rest is one grey slice, spelled out in the table.
  const named = data.sources.filter((s) => CHANNEL_COLOR[s.channel])
  const rest = data.sources.filter((s) => !CHANNEL_COLOR[s.channel])
  const restCount = rest.reduce((a, s) => a + s.count, 0)
  const sources = [
    ...named.map((s) => ({ label: CHANNELS[s.channel], value: s.count, cls: CHANNEL_COLOR[s.channel] })),
    ...(restCount ? [{ label: rest.length === 1 ? CHANNELS[rest[0].channel] || rest[0].channel : 'Everything else', value: restCount, cls: 'ins-cmuted' }] : []),
  ]
  const totalSources = data.sources.reduce((a, s) => a + s.count, 0)

  const f = data.funnel
  const funnelRows = [
    { label: 'Website visitors', value: f.visitors, cls: 'ins-c4' },
    { label: 'Left their details', value: f.contacts, cls: 'ins-c1' },
    { label: 'Confirmed their email (accounts)', value: f.verified, cls: 'ins-c1' },
    { label: 'Started a payment', value: f.checkout_started, cls: 'ins-c1' },
    { label: 'Paid', value: f.paid, cls: 'ins-c2' },
  ].filter((r) => r.value !== null && r.value !== undefined)

  const c = data.completeness
  const completeRows = [
    ['Name', c.name], ['Email', c.email], ['Email confirmed', c.verified], ['Date of birth', c.dob],
    ['Phone / WhatsApp', c.phone], ['Still accepts our emails', c.subscribed],
  ].map(([label, v]) => ({ label, value: pct(v, c.total), cls: 'ins-c5' }))

  const currencies = [...new Set(data.sales_series.flatMap((p) => Object.keys(p.by_currency)).concat(data.revenue.map((r) => r.currency)))]
  const mainCurrency = currencies.includes('SGD') ? 'SGD' : currencies[0] || 'SGD'
  const salesPoints = data.sales_series.map((p) => ({
    label: p.label, valueLabel: p.by_currency[mainCurrency] ? Math.round(p.by_currency[mainCurrency] / 100).toLocaleString('en-GB') : '',
    parts: [{ value: p.by_currency[mainCurrency] || 0, cls: 'ins-c2' }],
  }))
  const b = data.birthdays
  const e = data.enquiries
  const waiting = e.waiting_24h + (data.contact_leads.waiting_24h || 0)
  const ga = data.ga4 || {}
  const mira = data.mira || {}
  const waClicks = ga.events?.whatsapp_click
  const wa = data.whatsapp || {}
  const waEvery = (wa.series || []).length > 8 ? Math.ceil(wa.series.length / 6) : 1

  return (
    <>
      <div className="ins-kpis">
        <Kpi label="New contacts" value={n(k.new_contacts.value)}><Change {...k.new_contacts} /></Kpi>
        <Kpi label="Account sign-ups" value={n(k.signups.value)}><Change {...k.signups} /></Kpi>
        <Kpi label="Retreat enquiries" value={n(k.retreat_enquiries.value)}><Change {...k.retreat_enquiries} /></Kpi>
        <Kpi label="Contact Us form" value={n(k.contact_leads.value)}><Change {...k.contact_leads} /></Kpi>
        {k.free_reading_leads && (
          <Kpi label="Free reading app" value={n(k.free_reading_leads.value)}>
            <span className="ins-change">
              {ga.events?.numbersayso_reading !== undefined ? `${n(ga.events.numbersayso_reading)} readings started` : 'people who left details'}
            </span>
          </Kpi>
        )}
        {k.tarot_leads && (
          <Kpi label="Free tarot game" value={n(k.tarot_leads.value)}>
            <span className="ins-change">
              {data.tarot?.readings !== undefined
                ? `${n(data.tarot.readings)} readings started${data.tarot.visits !== undefined ? ` · ${n(data.tarot.visits)} page views` : ''}`
                : 'people who left details'}
            </span>
          </Kpi>
        )}
        {k.wiztec_leads && <Kpi label="WizTec enquiries" value={n(k.wiztec_leads.value)}><Change {...k.wiztec_leads} /></Kpi>}
        {k.soulmate_sketch_leads && <Kpi label="Soulmate Sketch" value={n(k.soulmate_sketch_leads.value)}><Change {...k.soulmate_sketch_leads} /></Kpi>}
        <Kpi label="Paid orders" value={n(k.paid_orders.value)}><Change {...k.paid_orders} /></Kpi>
        {(data.revenue.length ? data.revenue : [{ currency: 'SGD', minor: 0, previous_minor: 0 }]).map((r) => (
          <Kpi key={r.currency} label={`Sales (${r.currency})`} value={money(r.minor, r.currency).replace(`${r.currency} `, '')}>
            <Change value={r.minor} previous={r.previous_minor} />
          </Kpi>
        ))}
        <Kpi label="Website visitors" value={ga.visitors !== undefined ? n(ga.visitors) : '-'}>
          <span className="ins-change">{ga.visitors !== undefined ? `${n(ga.new_visitors)} new` : 'Google Analytics not connected'}</span>
        </Kpi>
        <Kpi label="Emails sent" value={n(k.emails.sent)}>
          <span className={`ins-change ${k.emails.failed ? 'ins-down' : ''}`}>{k.emails.failed ? `${n(k.emails.failed)} failed` : 'none failed'}</span>
        </Kpi>
      </div>

      {(waiting > 0 || data.contact_leads.by_status.new > 0) && (
        <div className="ins-alert" role="status">
          {waiting > 0 && <span>{waiting} {waiting === 1 ? 'message has' : 'messages have'} waited more than 24 hours for a reply. <button type="button" className="ad-link" onClick={() => openTab('people')}>Open people</button></span>}
          {data.contact_leads.by_status.new > 0 && <span>{data.contact_leads.by_status.new} Contact Us {data.contact_leads.by_status.new === 1 ? 'lead is' : 'leads are'} still marked new. <button type="button" className="ad-link" onClick={() => openTab('leads')}>Open leads</button></span>}
        </div>
      )}

      <div className="ins-grid">
        <Health rows={data.health} />

        <Card tint="sky" wide title={`New contacts per ${kind}`} note="Every name, email and birthday we collect, by the form it came through.">
          <Legend items={SERIES} />
          <LineChart aria="New contacts over time" labels={series.map((p) => p.label)}
            series={SERIES.map((s) => ({ label: s.label, cls: s.cls, values: series.map((p) => p[s.key] || 0) }))} />
          <ChartTable head={[capital(kind), ...SERIES.map((s) => s.label)]} rows={series.map((p) => [p.label, ...SERIES.map((s) => n(p[s.key]))])} />
        </Card>

        <Card tint="lilac" title="Where they come from" tag={<span className="ins-muted">{n(totalSources)} contacts</span>}
          note="From the first link a visitor arrived by (Instagram, Google, a campaign link). Older records say Not recorded.">
          {totalSources ? (
            <>
              <Ring rows={sources} unit="contacts" />
              <ChartTable head={['Channel', 'Contacts']} rows={data.sources.map((s) => [CHANNELS[s.channel] || s.channel, n(s.count)])} />
            </>
          ) : <p className="ins-muted">No contacts in this period.</p>}
          {data.buyer_sources?.length > 0 && (
            <p className="ins-muted">Buyers: {data.buyer_sources.map((s) => `${CHANNELS[s.channel] || s.channel} ${s.count}`).join(' · ')}</p>
          )}
        </Card>

        <Card tint="peach" title="From visitor to buyer" tag={ga.visitors === undefined && <Tag tone="soon">Visitors: needs Google Analytics</Tag>}
          note="Each bar is the number of people at that step in this period.">
          <Bars rows={funnelRows} valueLabel={(v, r) => {
            const i = funnelRows.indexOf(r)
            return i > 0 && funnelRows[i - 1].value ? `${n(v)} · ${Math.round((v / funnelRows[i - 1].value) * 1000) / 10}%` : n(v)
          }} />
        </Card>

        {data.leads_by_number && <LeadsByNumber data={data.leads_by_number} openTab={openTab} />}

        {data.campaigns && <Campaigns rows={data.campaigns} gaOn={ga.configured && !ga.error} />}

        {data.wiztec && <WizTecCard w={data.wiztec} openTab={openTab} />}

        <Card tint="rose" title="How complete our details are" tag={<span className="ins-muted">{n(c.total)} accounts</span>}
          note="Share of all website accounts with each detail. Phone is optional at sign-up.">
          <Bars rows={completeRows} valueLabel={(v) => `${v}%`} />
        </Card>

        <Card tint="sky" title={`Sales per ${data.period.sales_bucket} (${mainCurrency})`} note="Paid orders only, after Razorpay confirms the payment.">
          <Columns points={salesPoints} height={150} labelEvery={salesPoints.length > 8 ? Math.ceil(salesPoints.length / 6) : 1} aria="Sales over time" />
          {data.products.length > 0 && (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead><tr><th>What sold</th><th>Items</th><th>Amount</th></tr></thead>
                <tbody>{data.products.map((p) => <tr key={p.group + p.currency}><td>{p.group}</td><td>{n(p.items)}</td><td>{money(p.minor, p.currency)}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </Card>

        <Card tint="butter" title="Birthdays and karmic numbers" note="From the dates of birth on accounts and the Contact Us form. Birthday emails go out by themselves.">
          <div className="ins-minis">
            <div><span className="ins-kpi-label">Birthdays in the next 7 days</span><span className="ins-kpi-value">{n(b.next_7_days)}</span></div>
            <div><span className="ins-kpi-label">Dates of birth on file</span><span className="ins-kpi-value">{n(b.with_dob)}</span></div>
          </div>
          <span className="ins-kpi-label">People per karmic number</span>
          <Columns height={110} aria="People per karmic number" points={b.karmic.map((v, i) => ({ label: String(i + 1), parts: [{ value: v, cls: 'ins-c2' }] }))} />
          <span className="ins-kpi-label">Birthdays per month</span>
          <Columns height={90} aria="Birthdays per month" points={b.by_month.map((v, i) => ({ label: MONTHS[i], parts: [{ value: v, cls: 'ins-c5' }] }))} />
        </Card>

        <Card tint="lilac" title="Emails" note="Every email the website sends, counted since 3 Dec 2026.">
          {data.emails.length === 0 ? <p className="ins-muted">No emails recorded in this period yet.</p> : (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead><tr><th>Email</th><th>Sent</th><th>Failed</th></tr></thead>
                <tbody>{data.emails.map((m) => <tr key={m.kind}><td>{m.label}</td><td>{n(m.sent)}</td><td className={m.failed ? 'ins-bad' : ''}>{n(m.failed)}</td></tr>)}</tbody>
              </table>
            </div>
          )}
          {data.newsletter.campaigns > 0 && <p className="ins-muted">Newsletters: {data.newsletter.campaigns} sent to {n(data.newsletter.sent)} people ({n(data.newsletter.failed)} failed).</p>}
          <p className="ins-muted">WhatsApp button clicks on the website: {waClicks !== undefined ? n(waClicks) : 'counted once Google Analytics is connected'}.</p>
        </Card>

        <Card tint="mint" title="Follow-ups" note="Retreat enquiries and Contact Us leads by where they stand right now.">
          <span className="ins-kpi-label">Retreat enquiries</span>
          <div className="ins-status">
            {Object.entries(e.by_status).map(([s, v]) => <button type="button" key={s} className={`ins-status-box ins-s-${s}`} onClick={() => openTab('enquiries')}><span>{toStep(s)}</span><strong>{n(v)}</strong></button>)}
          </div>
          <span className="ins-kpi-label">Contact Us leads</span>
          <div className="ins-status">
            {Object.entries(data.contact_leads.by_status).map(([s, v]) => <button type="button" key={s} className={`ins-status-box ins-s-${s}`} onClick={() => openTab('leads')}><span>{s}</span><strong>{n(v)}</strong></button>)}
          </div>
        </Card>

        {ga.configured && !ga.error && (
          <Card tint="sky" title="Website visitors by channel" note="From Google Analytics (only visitors who allowed cookies, where we ask).">
            <Bars rows={(ga.channels || []).slice(0, 8).map((r) => ({ label: r.channel, value: r.sessions, cls: 'ins-c4' }))} valueLabel={(v) => `${n(v)} visits`} />
            {ga.events && <p className="ins-muted">Clicks and actions: WhatsApp {n(ga.events.whatsapp_click)} · email {n(ga.events.email_click)} · sign-ups {n(ga.events.sign_up)} · enquiries and Contact Us {n(ga.events.generate_lead)} · added to cart {n(ga.events.add_to_cart)}{ga.events.karmic_calculate !== undefined && ` · karmic numbers calculated ${n(ga.events.karmic_calculate)}`}</p>}
          </Card>
        )}

        <Card title="Mira's conversations" tag={!mira.configured && <Tag tone="soon">Not connected yet</Tag>}
          note={mira.configured ? 'From ElevenLabs: chats and calls with Mira on the retreats page.' : 'Shows her chats and calls, minutes, languages and how each ended once her ElevenLabs key is added.'}>
          {mira.configured && !mira.error ? (
            <>
              <div className="ins-minis">
                <div><span className="ins-kpi-label">Conversations</span><span className="ins-kpi-value">{n(mira.conversations)}</span></div>
                <div><span className="ins-kpi-label">Minutes</span><span className="ins-kpi-value">{n(mira.minutes)}</span></div>
              </div>
              <Bars rows={Object.entries(mira.outcomes || {}).map(([o, v]) => ({ label: { success: 'Went well', failure: 'Did not go well', unknown: 'Not judged' }[o] || o, value: v, cls: o === 'failure' ? 'ins-c3' : 'ins-c5' }))} />
              <p className="ins-muted">Languages: {Object.entries(mira.languages || {}).map(([l, v]) => `${l} ${v}`).join(' · ') || '-'}</p>
            </>
          ) : mira.error ? <p className="ad-error">{mira.error}</p> : null}
        </Card>

        <Card tint="rose" title="WhatsApp chats" tag={!wa.configured && <Tag tone="soon">Not connected yet</Tag>}
          note={wa.configured ? 'One-to-one chats on your WhatsApp Business number (groups are never included). No message text or phone numbers are stored.' : 'Shows chats per day, new WhatsApp contacts, customers among them and how fast they get an answer once WhatsApp is connected.'}>
          {wa.configured && !wa.error ? (
            <>
              <div className="ins-minis">
                <div><span className="ins-kpi-label">Messages received</span><span className="ins-kpi-value">{n(wa.messages_in)}</span><Change value={wa.messages_in} previous={wa.messages_in_previous} /></div>
                <div><span className="ins-kpi-label">People who wrote</span><span className="ins-kpi-value">{n(wa.people)}</span><span className="ins-change">{n(wa.customers)} known customers or leads</span></div>
                <div><span className="ins-kpi-label">New WhatsApp contacts</span><span className="ins-kpi-value">{n(wa.new_contacts)}</span></div>
                <div><span className="ins-kpi-label">Answered within 24 h</span><span className="ins-kpi-value">{wa.answered_24h_pct ?? '-'}{wa.answered_24h_pct != null && '%'}</span>
                  <span className={`ins-change ${wa.waiting_over_24h ? 'ins-down' : ''}`}>{wa.median_reply_minutes != null ? `usual reply ${wa.median_reply_minutes < 60 ? `${Math.round(wa.median_reply_minutes)} min` : `${(wa.median_reply_minutes / 60).toFixed(1)} h`}` : 'no replies yet'}{wa.waiting_over_24h ? ` · ${wa.waiting_over_24h} waiting over 24 h` : ''}</span></div>
              </div>
              <Legend items={[{ label: 'Received', cls: 'ins-c4' }, { label: 'Sent', cls: 'ins-c5' }]} />
              <Columns stacked labelEvery={waEvery} aria="WhatsApp messages over time"
                points={(wa.series || []).map((p) => ({ label: p.label, parts: [{ value: p.in, cls: 'ins-c4' }, { value: p.out, cls: 'ins-c5' }] }))} />
              <p className="ins-muted">Sent: {n(wa.messages_out)} ({n(wa.from_phone)} typed on your phone).</p>
            </>
          ) : wa.error ? <p className="ad-error">{wa.error}</p> : null}
        </Card>
      </div>

      <Setup data={data} />
      <p className="ins-muted ins-center">Updated {when(data.generated_at)}. Visitor and Mira numbers refresh every 15 to 30 minutes; WhatsApp is live.</p>
    </>
  )
}

export default function InsightsTab({ openTab = () => {} }) {
  const [days, setDays] = useState(30)
  const loader = useCallback(() => admin.get(`/admin/insights?days=${days}`), [days])
  const { data, loading, error, reload } = useAdminLoad(loader)

  return (
    <div className="ad-section ins">
      <div className="ad-toolbar">
        <h2 className="ins-title">Leads and customers</h2>
        <span className="ad-grow" />
        {PERIODS.map((p) => (
          <button key={p.days} type="button" className={`ad-btn ${days === p.days ? 'ad-btn--primary' : ''}`} onClick={() => setDays(p.days)}>{p.label}</button>
        ))}
        <button type="button" className="ad-btn" onClick={reload} disabled={loading}>Refresh</button>
      </div>
      <Status loading={loading} error={error}>
        {data && <Insights data={data} openTab={openTab} />}
      </Status>
    </div>
  )
}
