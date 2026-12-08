import { SUBURBS, TERMS, type Hours } from '../data/site'
import { money, type Terms } from '../lib/format'
import { groupHours } from '../lib/hours'
import type { Dict } from '../i18n/pl'

export type QA = { q: string; a: string }

const hoursText = (t: Dict, h: Hours | null | undefined) =>
  groupHours(h)
    .filter((g) => g.h)
    .map((g) => `${g.from === g.to ? t.days[g.from] : `${t.days[g.from]}–${t.days[g.to]}`} ${g.h![0]}–${g.h![1]}`)
    .join(', ')

/** Home-page FAQ — every number comes from the DB (travel fee, office hours, callback time, prices). */
export function homeFaq(t: Dict, live: { travel_fee: number | null; office_hours: Hours | null; callback_minutes: number | null; terms?: Terms }): QA[] {
  const x = live.terms ?? TERMS
  const fee = money(x.travel_max, t.code)
  const trip = money(x.trip_fee, t.code)
  const step = money(Math.round((x.hourly_rate * x.step_min) / 60), t.code)
  const hours = hoursText(t, live.office_hours)
  const cb = live.callback_minutes ?? 15
  const sub = SUBURBS.map((s) => s.name).join(', ')
  if (t.code === 'en')
    return [
      { q: 'How much is the call-out fee?', a: `Travel costs at most ${fee} and is added to the service price at the end — the tradesperson may charge less, never more. For towns outside Warsaw we confirm it by phone.` },
      { q: 'What does the price from the form include?', a: `It is the exact price of the service from our price list. It covers up to ${x.included_min} minutes of work; each started extra ${x.step_min === 60 ? 'hour' : `${x.step_min} min`} costs ${step}. On top: travel (up to ${fee}) and — only if the tradesperson has to go for materials — ${trip}. If the scope turns out different on site, the tradesperson tells you before starting.` },
      { q: 'How quickly will you call back?', a: hours ? `During office hours (${hours}) we aim to call back within about ${cb} minutes. Requests sent outside these hours are handled when the office opens.` : `We aim to call back within about ${cb} minutes during office hours.` },
      { q: 'How do I follow my order?', a: 'Once you give your e-mail, we send the order number and a private link. The link opens your order straight away — no login: the stage, visit time, your tradesperson, working time and the final bill. You can also cancel the order there.' },
      { q: 'Can I cancel a request?', a: 'Yes, on your order page (link from the e-mail) — while the order is received, in contact or scheduled. Later, please tell us directly.' },
      { q: 'How do I pay?', a: 'After the work is done, in cash or by card. The bill — service, travel and any extra time — appears on your order page.' },
      { q: 'Will the tradesperson bring materials?', a: `If the tradesperson has to go for materials during the job, the trip costs ${trip} and its time (up to ${x.trip_min ?? 70} min) is not billed. You pay for the materials themselves. We advise by phone what is worth preparing.` },
      { q: 'Which areas do you cover?', a: `All districts of Warsaw and nearby towns: ${sub}.` },
      { q: 'What happens to my description?', a: 'An AI system analyses the description automatically to match services from our price list. Please do not include personal data in it — name, address and contact details go into separate fields.' },
    ]
  if (t.code === 'ru')
    return [
      { q: 'Сколько стоит выезд?', a: `Выезд стоит не больше ${fee} и добавляется к цене услуги в конце — мастер может взять меньше, но не больше. Выезд за пределы Варшавы подтвердим по телефону.` },
      { q: 'Что входит в цену из формы?', a: `Это точная цена услуги из нашего прайса. Она включает до ${x.included_min} минут работы; ${x.step_min === 60 ? 'каждый следующий начатый час' : `каждые следующие начатые ${x.step_min} мин`} — ${step}. Дополнительно: выезд (до ${fee}) и — только если мастеру нужно съездить за материалами — ${trip}. Если на месте объём работ окажется другим, мастер скажет об этом до начала работы.` },
      { q: 'Как быстро вы перезвоните?', a: hours ? `В рабочие часы офиса (${hours}) стараемся перезвонить примерно за ${cb} минут. Заявки, отправленные в другое время, обрабатываем после открытия офиса.` : `В рабочие часы стараемся перезвонить примерно за ${cb} минут.` },
      { q: 'Как следить за заказом?', a: 'Когда вы укажете e-mail, мы пришлём номер заказа и личную ссылку. Ссылка сразу открывает ваш заказ — без входа: этап, время визита, мастер, время работы и итоговый расчёт. Там же можно отменить заказ.' },
      { q: 'Можно ли отменить заявку?', a: 'Да, на странице заказа (ссылка из письма) — пока заказ принят, на связи или назначен. Позже сообщите нам напрямую.' },
      { q: 'Как оплатить?', a: 'После выполнения работы, наличными или картой. Расчёт — услуга, выезд и доп. время — виден на странице заказа.' },
      { q: 'Привезёт ли мастер материалы?', a: `Если во время работы мастеру нужно съездить за материалами, поездка стоит ${trip}, а её время (до ${x.trip_min ?? 70} мин) не оплачивается. Сами материалы оплачиваете вы. По телефону подскажем, что лучше подготовить.` },
      { q: 'Куда вы выезжаете?', a: `Во все районы Варшавы и в города рядом: ${sub}.` },
      { q: 'Что происходит с моим описанием?', a: 'Описание автоматически анализирует система ИИ, чтобы подобрать услуги из нашего прайса. Не указывайте в нём личные данные — имя, адрес и контакты вносятся в отдельные поля.' },
    ]
  return [
    { q: 'Ile kosztuje dojazd?', a: `Dojazd kosztuje najwyżej ${fee} i jest doliczany do ceny usługi na koniec — fachowiec może policzyć mniej, nigdy więcej. Dojazd poza Warszawę potwierdzimy przez telefon.` },
    { q: 'Co obejmuje cena z formularza?', a: `To dokładna cena usługi z naszego cennika. Obejmuje do ${x.included_min} minut pracy; ${x.step_min === 60 ? 'każda kolejna rozpoczęta godzina' : `każde kolejne rozpoczęte ${x.step_min} min`} kosztuje ${step}. Do tego dojazd (do ${fee}) i — tylko jeśli fachowiec musi pojechać po materiały — ${trip}. Jeśli na miejscu okaże się, że zakres prac jest inny, fachowiec powie o tym przed rozpoczęciem pracy.` },
    { q: 'Jak szybko oddzwonicie?', a: hours ? `W godzinach pracy biura (${hours}) staramy się oddzwonić w ciągu ok. ${cb} minut. Zgłoszenia wysłane poza tymi godzinami obsługujemy po otwarciu biura.` : `W godzinach pracy biura staramy się oddzwonić w ciągu ok. ${cb} minut.` },
    { q: 'Jak śledzić swoje zlecenie?', a: 'Gdy podasz e-mail, wyślemy numer zlecenia i prywatny link. Link od razu otwiera Twoje zlecenie — bez logowania: etap, termin wizyty, fachowiec, czas pracy i końcowe rozliczenie. Tam też anulujesz zlecenie.' },
    { q: 'Czy mogę anulować zgłoszenie?', a: 'Tak, na stronie zlecenia (link z e-maila) — dopóki zlecenie jest przyjęte, w kontakcie lub umówione. Później daj nam znać bezpośrednio.' },
    { q: 'Jak płacę za usługę?', a: 'Po wykonaniu pracy, gotówką lub kartą. Rozliczenie — usługa, dojazd i ewentualny dodatkowy czas — zobaczysz na stronie zlecenia.' },
    { q: 'Czy fachowiec przywiezie materiały?', a: `Jeśli w trakcie pracy fachowiec musi pojechać po materiały, wyjazd kosztuje ${trip}, a jego czas (do ${x.trip_min ?? 70} min) nie jest doliczany. Za same materiały płacisz Ty. Przez telefon doradzimy, co warto przygotować.` },
    { q: 'Gdzie dojeżdżacie?', a: `Do wszystkich dzielnic Warszawy i do okolicznych miejscowości: ${sub}.` },
    { q: 'Co dzieje się z moim opisem?', a: 'Opis problemu automatycznie analizuje system AI, żeby dopasować usługi z naszego cennika. Nie wpisuj w nim danych osobowych — imię, adres i kontakt podajesz w osobnych polach.' },
  ]
}
