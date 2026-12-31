import { CURRENT, t } from '../../i18n'
import { localSlot, VISITOR_TZ } from '../../lib/dates'
import { useAvailability } from '../../lib/useAvailability'

/** The label and slot buttons for one date: Singapore time, with the visitor's own time under it when it differs. */
export default function TimeSlots({ label, date, time, onPick }) {
  const { slots, loading, error } = useAvailability(date)
  const mine = (slot) => localSlot(date, slot, VISITOR_TZ, CURRENT.code === 'en' ? 'en-GB' : CURRENT.html)
  const city = slots.length ? mine(slots[0].time)?.city : ''
  const chosen = time && mine(time)

  return (
    <div className="form-group">
      <label>
        {label}
        <span className="cm-muted cm-block">
          {city ? t('The top time is Singapore (Sharan’s time). Your own time in {city} is under it.', { city })
            : t('All times are in Singapore Time (SGT, UTC+8)')}
        </span>
      </label>
      <div className="time-slots">
        {!date ? <p className="cm-muted">{t('Choose a date first.')}</p>
          : loading ? <p className="cm-muted">{t('Checking availability…')}</p>
            : error ? <p className="cm-error">{error}</p>
              : !slots.some((s) => s.available) ? <p className="cm-muted">{t('No times are open on this day. Readings are on Tuesdays and Thursdays, Singapore time.')}</p>
                : slots.map((s) => {
                  const own = mine(s.time)
                  return (
                    <button
                      type="button" key={s.time} disabled={!s.available}
                      className={`time-slot ${time === s.time ? 'selected' : ''} ${s.available ? '' : 'unavailable'}`}
                      onClick={() => onPick(s.time)}
                    >
                      {s.time}
                      {own && <span className="time-slot-own">{own.day}<br />{own.time}</span>}
                    </button>
                  )
                })}
      </div>
      {chosen && <p className="cm-muted">{t('Your time: {day}, {time} ({city})', chosen)}</p>}
    </div>
  )
}
