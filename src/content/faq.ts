import { serviceByCode, SUBURBS, type Hours } from '../data/site'
import { money } from '../lib/format'
import { groupHours } from '../lib/hours'
import type { Dict } from '../i18n/pl'

export type QA = { q: string; a: string }

const hoursText = (t: Dict, h: Hours | null | undefined) =>
  groupHours(h)
    .filter((g) => g.h)
    .map((g) => `${g.from === g.to ? t.days[g.from] : `${t.days[g.from]}–${t.days[g.to]}`} ${g.h![0]}–${g.h![1]}`)
    .join(', ')

/** Home-page FAQ — every number comes from the DB (travel fee, office hours, callback time, prices). */
export function homeFaq(t: Dict, live: { travel_fee: number | null; office_hours: Hours | null; callback_minutes: number | null }): QA[] {
  const fee = money(live.travel_fee ?? 50, t.code)
  const hours = hoursText(t, live.office_hours)
  const cb = live.callback_minutes ?? 15
  const parts = serviceByCode.get(96)?.price_min
  const sub = SUBURBS.map((s) => s.name).join(', ')
  if (t.code === 'en')
    return [
      { q: 'How much is the call-out fee?', a: `Travel within Warsaw costs ${fee}. It is already included in the estimate shown by the form. For towns outside Warsaw we confirm the travel cost by phone.` },
      { q: 'Is the price from the form final?', a: 'No. It is an approximate price calculated from our price list based on your description. We agree the final price by phone before the visit. If the scope turns out different on site, the tradesperson tells you before starting.' },
      { q: 'How quickly will you call back?', a: hours ? `During office hours (${hours}) we aim to call back within about ${cb} minutes. Requests sent outside these hours are handled when the office opens.` : `We aim to call back within about ${cb} minutes during office hours.` },
      { q: 'What is the PIN for?', a: 'Once you give your e-mail, we send the request number and a 6-digit PIN. On the Status page they show the stage of the job, the visit time and your tradesperson — and let you cancel the request.' },
      { q: 'Can I cancel a request?', a: 'Yes, on the Status page — while the request is received, in contact or scheduled. Later, please tell us directly.' },
      { q: 'How do I pay?', a: 'After the work is done, in cash or by card, at the price agreed before the visit.' },
      { q: 'Will the tradesperson bring materials?', a: parts ? `Small parts can be bought on the way — the "buying parts" service costs from ${money(parts, 'en')} plus the cost of parts. We advise by phone what is worth preparing.` : 'Small parts can be bought on the way. We advise by phone what is worth preparing.' },
      { q: 'Which areas do you cover?', a: `All districts of Warsaw and nearby towns: ${sub}.` },
      { q: 'What happens to my description?', a: 'An AI system analyses the description automatically to estimate the price. Please do not include personal data in it — name, address and contact details go into separate fields.' },
    ]
  if (t.code === 'ru')
    return [
      { q: 'Сколько стоит выезд?', a: `Выезд по Варшаве стоит ${fee}. Он уже включён в примерную цену из формы. Стоимость выезда за пределы Варшавы подтвердим по телефону.` },
      { q: 'Цена из формы окончательная?', a: 'Нет. Это примерная цена, рассчитанная по нашему прайсу на основе описания. Окончательную цену согласуем по телефону до визита. Если на месте объём работ окажется другим, мастер скажет об этом до начала работы.' },
      { q: 'Как быстро вы перезвоните?', a: hours ? `В рабочие часы офиса (${hours}) стараемся перезвонить примерно за ${cb} минут. Заявки, отправленные в другое время, обрабатываем после открытия офиса.` : `В рабочие часы стараемся перезвонить примерно за ${cb} минут.` },
      { q: 'Зачем нужен PIN?', a: 'Когда вы укажете e-mail, мы пришлём номер заявки и 6-значный PIN. На странице «Статус» по ним видно этап работы, время визита и мастера, а также можно отменить заявку.' },
      { q: 'Можно ли отменить заявку?', a: 'Да, на странице статуса — пока заявка принята, на связи или назначена. Позже сообщите нам напрямую.' },
      { q: 'Как оплатить?', a: 'После выполнения работы, наличными или картой, по цене, согласованной до визита.' },
      { q: 'Привезёт ли мастер материалы?', a: parts ? `Мелкие запчасти можно купить по дороге — услуга «покупка запчастей» стоит от ${money(parts, 'ru')} плюс стоимость деталей. По телефону подскажем, что лучше подготовить.` : 'Мелкие запчасти можно купить по дороге. По телефону подскажем, что лучше подготовить.' },
      { q: 'Куда вы выезжаете?', a: `Во все районы Варшавы и в города рядом: ${sub}.` },
      { q: 'Что происходит с моим описанием?', a: 'Описание автоматически анализирует система ИИ, чтобы оценить цену. Не указывайте в нём личные данные — имя, адрес и контакты вносятся в отдельные поля.' },
    ]
  return [
    { q: 'Ile kosztuje dojazd?', a: `Dojazd na terenie Warszawy kosztuje ${fee}. Jest już wliczony w szacunkową cenę z formularza. Koszt dojazdu do miejscowości poza Warszawą potwierdzimy przez telefon.` },
    { q: 'Czy cena z formularza jest ostateczna?', a: 'Nie. To cena orientacyjna, wyliczona z naszego cennika na podstawie opisu. Ostateczną cenę ustalamy przez telefon przed przyjazdem. Jeśli na miejscu okaże się, że zakres prac jest inny, fachowiec powie o tym przed rozpoczęciem pracy.' },
    { q: 'Jak szybko oddzwonicie?', a: hours ? `W godzinach pracy biura (${hours}) staramy się oddzwonić w ciągu ok. ${cb} minut. Zgłoszenia wysłane poza tymi godzinami obsługujemy po otwarciu biura.` : `W godzinach pracy biura staramy się oddzwonić w ciągu ok. ${cb} minut.` },
    { q: 'Do czego służy PIN?', a: 'Gdy podasz e-mail, wyślemy numer zgłoszenia i 6-cyfrowy PIN. Na stronie Status sprawdzisz nimi etap zlecenia, termin wizyty i fachowca, a także anulujesz zgłoszenie.' },
    { q: 'Czy mogę anulować zgłoszenie?', a: 'Tak, na stronie statusu — dopóki zgłoszenie jest przyjęte, w kontakcie lub umówione. Później daj nam znać bezpośrednio.' },
    { q: 'Jak płacę za usługę?', a: 'Po wykonaniu pracy, gotówką lub kartą, według ceny ustalonej przed przyjazdem.' },
    { q: 'Czy fachowiec przywiezie materiały?', a: parts ? `Drobne części możemy kupić po drodze — usługa „zakup części z dojazdem” kosztuje od ${money(parts, 'pl')} plus koszt części. Przez telefon doradzimy, co warto przygotować.` : 'Drobne części możemy kupić po drodze. Przez telefon doradzimy, co warto przygotować.' },
    { q: 'Gdzie dojeżdżacie?', a: `Do wszystkich dzielnic Warszawy i do okolicznych miejscowości: ${sub}.` },
    { q: 'Co dzieje się z moim opisem?', a: 'Opis problemu automatycznie analizuje system AI, żeby wyliczyć orientacyjną cenę. Nie wpisuj w nim danych osobowych — imię, adres i kontakt podajesz w osobnych polach.' },
  ]
}
