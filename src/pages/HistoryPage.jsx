import { useLang } from '../i18n.jsx';

// Images live in public/history/ (taken from the source .docx).
const img = (n) => `./history/image${n}.png`;

const TEXT = {
  uk: {
    title: 'Історична довідка',
    intro: [
      'Київська нота (також київська квадратна нотація, київське знам’я) – український різновид п’ятилінійної нотації, яка використовувався з кінця XVI ст. для запису партесного співу (багатоголосся) і монодійних піснеспівів (одноголосся) середньовічної літургійної практики.',
      'Піснеспіви сакральної монодії розміщувалися у новостворених збірниках – нотолінійних ірмологіонах. За короткий час ірмологіони виконували не лише богослужбову функцію, але також слугували підручниками для навчання музичної грамоти і співу всіх українських дітей. Таке навчання провадили дяки, яких називали «дяковчителями». Музична освіченість українців – унікальний феномен барокової доби.',
    ],
    sourcesLead: 'Київська нота створена на основі трьох типів музичного письма:',
    sources: [
      'старолатинського музичного письма т.зв. «nota quadrata»;',
      'новолатинської мензуральної нотації з розробленою системою ритмічних тривалостей:',
      'кулизм’яного письма для позначення окремих графічних форм нот.',
    ],
    durationsTitle: 'Назви і графічне зображення тривалостей',
    durationsHead: ['Назва', 'Давнє зображення', 'Сучасне зображення', 'Сучасні назви'],
    durations: [
      ['Такт', [1], [2], 'Ціла'],
      ['Полутакт', [3], [4], 'Половинна'],
      ['Сема, чвартка', [5, 6], [7], 'Четвертна'],
      ['Осмина, ламана', [8], [9], 'Вісімка'],
    ],
    groupsTitle: 'Ритмічні групи',
    groups: [
      ['Половинна з крапкою і четвертна', [10]],
      ['Синкопа', [11]],
      ['Четвертна з крапкою і вісімка', [12]],
      ['Вісімки під ребром', [13, 14]],
    ],
    or: 'або',
    clef: [
      'У київській квадратній ноті для запису монодійних піснеспівів використовувався ключ С (До), відомий у давніх трактатах як «цефаутний ключ».',
      'Ключ фіксував розташування звуку «до» першої октави (c¹) на п’ятилінійному нотоносці. Залежно від теситури розспіву ключ розміщувався на різних лінійках.',
      'На 1-й лінійці – «сопрановий», на 2-й лінійці «мецо-сопрановий», на 3-й лінійці «альтовий», на 4-й лінійці «теноровий», на 5-й лінійці «сопрановий.',
    ],
    clefLead: 'В ірмологіонах найчастіше використовувався альтовий ключ С на 3-й лінійці:',
    clefAlt: 'Альтовий ключ С на 3-й лінійці',
  },
  en: {
    title: 'Historical background',
    intro: [
      'Kyivan notation (also Kyivan square notation, Kyivan znamya) is the Ukrainian variety of five-line staff notation, used from the late 16th century to record partes singing (polyphony) and the monodic chants (single-voice singing) of medieval liturgical practice.',
      'The chants of sacred monody were collected in newly created books, the staff-notation heirmologia (irmolohiony). Within a short time the heirmologia served not only the liturgy but also as textbooks for teaching all Ukrainian children to read music and to sing. This teaching was done by cantors known as “diakovchyteli” (cantor-teachers). The musical literacy of Ukrainians is a unique phenomenon of the Baroque era.',
    ],
    sourcesLead: 'Kyivan notation grew out of three kinds of musical writing:',
    sources: [
      'old Latin notation, the so-called “nota quadrata”;',
      'new Latin mensural notation, with its developed system of rhythmic durations;',
      'kulyzma (znamenny) notation, for particular graphic forms of the notes.',
    ],
    durationsTitle: 'Names and graphic forms of note durations',
    durationsHead: ['Historical name', 'Historical form', 'Modern form', 'Modern name'],
    durations: [
      ['Takt', [1], [2], 'Whole note'],
      ['Polutakt', [3], [4], 'Half note'],
      ['Sema, chvartka', [5, 6], [7], 'Quarter note'],
      ['Osmyna, lamana', [8], [9], 'Eighth note'],
    ],
    groupsTitle: 'Rhythmic groups',
    groups: [
      ['Dotted half and quarter', [10]],
      ['Syncopation', [11]],
      ['Dotted quarter and eighth', [12]],
      ['Beamed eighths', [13, 14]],
    ],
    or: 'or',
    clef: [
      'Kyivan square notation wrote monodic chant with the C clef (Do), known in old treatises as the “cefaut clef”.',
      'The clef fixed the position of middle C (c¹) on the five-line staff. Depending on the range of the chant, it was placed on different lines.',
      'On the 1st line it is the “soprano” clef, on the 2nd the “mezzo-soprano”, on the 3rd the “alto”, on the 4th the “tenor”, and on the 5th the “soprano” clef.',
    ],
    clefLead: 'Heirmologia most often used the alto C clef, on the 3rd line:',
    clefAlt: 'Alto C clef on the 3rd line',
  },
};

function Pics({ list, alt, or }) {
  return (
    <span className="hist-pics">
      {list.map((n, i) => (
        <span key={n} className="hist-pic-wrap">
          {i > 0 && <span className="hist-or">{or}</span>}
          <img className="hist-pic" src={img(n)} alt={alt} loading="lazy" />
        </span>
      ))}
    </span>
  );
}

export default function HistoryPage() {
  const { lang } = useLang();
  const c = TEXT[lang] || TEXT.uk;
  return (
    <article className="page prose history">
      <h1 className="history-title">{c.title}</h1>
      {c.intro.map((p) => <p key={p}>{p}</p>)}

      <p>{c.sourcesLead}</p>
      <ul>{c.sources.map((s) => <li key={s}>{s}</li>)}</ul>

      <h2>{c.durationsTitle}</h2>
      <div className="table-scroll">
        <table className="hist-table">
          <thead>
            <tr>{c.durationsHead.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
          </thead>
          <tbody>
            {c.durations.map(([name, old, modern, modernName]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td><Pics list={old} alt={`${name}: ${c.durationsHead[1]}`} or={c.or} /></td>
                <td><Pics list={modern} alt={`${modernName}: ${c.durationsHead[2]}`} or={c.or} /></td>
                <td>{modernName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>{c.groupsTitle}</h2>
      <div className="hist-groups">
        {c.groups.map(([name, pics]) => (
          <figure key={name} className="hist-group">
            <Pics list={pics} alt={name} or={c.or} />
            <figcaption>{name}</figcaption>
          </figure>
        ))}
      </div>

      {c.clef.map((p) => <p key={p}>{p}</p>)}
      <p>{c.clefLead}</p>
      <p><img className="hist-pic" src={img(15)} alt={c.clefAlt} loading="lazy" /></p>
    </article>
  );
}
