// Костяк • Атлас мутаций. Each authored name is indexed by a real trigger and a real effect.
// Stable IDs combine those keys, NOT presentation order. No stat ranks or cosmetic duplicates.
(()=>{'use strict';
const triggers=[
 // key, short filter, player-facing condition, recovery (seconds)
 ['pulse','Импульс','Каждые 4 с',4],
 ['dash','Рывок','В начале рывка',1.43],
 ['dashEnd','Торможение','В конце рывка',1.43],
 ['hit','Ранение','При потере сердца',1.25],
 ['kill','Охота','Каждый 4-й убитый враг',.72],
 ['streak','Серия','Каждый 12-й убитый враг',.86],
 ['shot','Залп','Каждый 6-й автозалп',.79],
 ['beat','В ритм','Залп в бит ×10',.62],
 ['close','В упор','Враг ближе 55 шагов',2.9],
 ['swarm','Окружение','8 врагов в радиусе 160',2.95],
 ['alone','Дистанция','Нет врагов ближе 145',3.25],
 ['stand','Засада','Стоишь 1,5 с',2.85],
 ['run','Марафон','Каждые 280 шагов',1.42],
 ['milk','Молоко','Подбираешь молоко',1.94],
 ['low','На грани','Осталось 1–2 сердца',3.1],
 ['full','Здоровяк','5 сердец или больше',3.4],
 ['boss','Дуэль','Пока жив босс',2.6],
 ['reflect','Парирование','Отражаешь пулю',1.25],
 ['rave','Дискотека','Запускаешь рейв',1.84],
 ['car','Заезд','Вызываешь №95',1.51],
 ['graze','На волоске','Пуля пролетает рядом',2.2],
 ['eye','Окулист','Убиваешь Глаз',1.26],
];
const effects=[
 // key, short label, effect description, recovery floor
 ['nova','Звезда','16 пуль во все стороны',.55],
 ['fan','Веер','веер из 7 пуль в цель',.53],
 ['chain','Молния','молния поражает до 6 врагов',.87],
 ['frost','Мороз','заморозка обычных врагов рядом',1.65],
 ['pull','Воронка','воронка стягивает врагов на 2,1 с',1.42],
 ['shove','Толчок','удар отбрасывает врагов',1.06],
 ['aegis','Щит','неуязвимость на 1,45 с',3.14],
 ['regen','Регенерация','лечение или щит при полном здоровье',6.8],
 ['rapid','Скорострельность','ускоренная стрельба на 2,7 с',2.08],
 ['fury','Урон','пули наносят ×2,25 урона на 3,7 с',2.21],
 ['orbit','Орбита','молочный спутник на 5 с',3.3],
 ['purge','Зачистка','уничтожение пуль врага',1.8],
 ['mirror','Отражение','пули летят обратно во врагов',1.81],
 ['mine','Мина','мина взрывается через 0,95 с',1.35],
 ['drain','Вампиризм','крадёшь жизнь у группы врагов',5.9],
 ['rail','Луч','луч пробивает линию врагов',.91],
 ['execute','Казнь','добивание слабых или удар по боссу',1.4],
 ['turret','Турель','ставишь турель на 4,3 с',2.8],
 ['comet','Метеор','на цель падает метеор',1.37],
 ['drift','Разгон','сброс рывка и ускорение на 1,6 с',2.21],
 ['venom','Яд','отравляешь до 14 врагов рядом',1.8],
 ['lure','Приманка','взрывная приманка на 3,35 с',2.65],
 ['shotgun','Картечь','4 дополнительные дробины на 3,8 с',2.25],
 ['loot','Магнит','притягиваешь или создаёшь молоко',7.2]
];
// Four six-cell lines per trigger: attack, sustain, interception, chaos.
const names={
 pulse:[
  'Часы Судного дня','Метроном из пуль','Провод под током','Вечная мерзлота','Заводная бездна','Поршень времени',
  'Часовой купол','Пульс покойника','Шестерёнки ада','Тик ведёт огонь','Спутник по часам','Плановая уборка',
  'Сбой маятника','Будильник в аду','Донор по графику','Лазерный циферблат','Время вышло','Часовой механизм',
  'Хвостатый гость','Кварцевый мотор','Яд по рецепту','Пугало с кукушкой','Картечный такт','Молоковоз'
 ],
 dash:[
  'Спицы рывка','Стартовый пистолет','Шаговое напряжение','Взлётный иней','Пылесос форсажа','Отвали от старта',
  'Бронелоб','Аптечка на колёсах','Газ до упора','Зубы сцепления','Молочный спутник','Швабра гонщика',
  'Зеркальный старт','Прощальный сувенир','Укус на бегу','Прямая сквозь строй','Фальстарт палача','Огневая стартовая',
  'Разбег астероида','На второй круг','Ядовитая пятка','Ложный старт','Свинцовый разгон','Пит-стоп с собой'
 ],
 dashEnd:[
  'Искры юза','Финишный веер','Пробой тормозов','Занос на льду','Тормозная яма','Удар об отбойник',
  'Воздушная подушка','Скорая на финише','Холостой ход','Инерция ярости','Хвост болида','Чистый финиш',
  'Встречная полоса','Ручник с сюрпризом','Дань за парковку','Чертёж тормозов','Финишная казнь','Блокпост',
  'Посадка метеора','Рывок с отдачей','Токсичный выхлоп','Манекен на трассе','Дробь накатом','Заезд за молоком'
 ],
 hit:[
  'Рёбра врассыпную','Сдача мелочью','Нервный импульс','Холодный пот','Коллапс грудины','Дай сдачи',
  'Кокон из гипса','Сшить по живому','Дрожь курка','Адреналин','Круговая порука','Санитарная зона',
  'Сам такой','Болевая точка','Группа крови','Пробитая аура','Око за око','Телохранитель',
  'Звёзды из глаз','Первая помощь','Сын гадюки','Оставить шкуру','Осколочная рана','Льготы по травме'
 ],
 kill:[
  'Крест из свинца','Закрытый квартет','Вилка с током','Мёртвая изморозь','Гробовая масса','Удар надгробием',
  'Страховой полис','Донор №4','Быстрый морг','Охотничий азарт','Четвёртое кольцо','Уборщик останков',
  'Четверной рикошет','Кладоискатель','Вампир-стажёр','Четыре в ряд','Двойная могила','Дежурный могильщик',
  'Каменное небо','Перекатиполе','Трупный яд','Липовый труп','Лицензия на дробь','Молочный трофей'
 ],
 streak:[
  'Дюжина звёзд','Веер триумфа','Высокий разряд','Снегопад побед','Коллектор душ','Королевский пинок',
  'Латы чемпионов','Сердце рекорда','Нескончаемый залп','Режим мясника','Луна над ареной','После бойни',
  'Обратный отсчёт','Золотой фугас','Банкет пиявок','Луч славы','Тринадцатый лишний','Бастион чемпиона',
  'Приговор небес','Без остановок','Моровое поветрие','Дублёр чемпиона','Дробь фанфар','Ящик победителя'
 ],
 shot:[
  'Залп салютов','Вторая обойма','Замыкание ствола','Иней на затворе','Кучность бездны','Реактивная отдача',
  'Бронегильза','Перевязь стрелка','Двойной спуск','Красный патрон','Патронная луна','Веник стрелка',
  'Курс на возврат','Гильза с чекой','Клыки в обойме','Выстрел насквозь','Палач с магазином','Запасная пушка',
  'Падающий калибр','Рывок затвора','Свинцовая хворь','Соломенный снайпер','Шестой калибр','Коробка молока'
 ],
 beat:[
  'Ударный круг','Басовый веер','Живой провод','Ледяной брейк','Басовая яма','Волна сабвуфера',
  'Ноты под бронёй','Лечебный бит','Двойной темп','Бочка в голову','Винил на орбите','Шумоподавление',
  'Обратная дорожка','Бас под ногами','Кровавый метр','Лазер в такт','Последний аккорд','Станция баса',
  'Рокот небес','Танцевальный шаг','Грязный бас','Второй солист','Барабанная дробь','Кальций в ритме'
 ],
 close:[
  'Дикобраз','В лицо','Короткое замыкание','Объятия зимы','Не отпускай','Пинок в челюсть',
  'Личные границы','Ближняя аптечка','Трясущиеся руки','Навылет в упор','Рёбра по кругу','Чистый радиус',
  'Возврат соседу','Не наступи','Зубастые объятия','Взгляд в упор','Пощады нет','Сторожевая будка',
  'Подвинься, падает','Расступись','Отравленный кулак','Подставная челюсть','Курок в упор','Лактозный барьер'
 ],
 swarm:[
  'Выход со всех сторон','Косой прорыв','Гирлянда живых','Замёрзшая толпа','Все в одну яму','Взрыв на танцполе',
  'Последний редут','Полевой хирург','Огонь по толпе','Зверь в клетке','Живое кольцо','Комендантский час',
  'Сами напросились','Сюрприз для орды','Шведский стол душ','Коридор свободы','Разрядить толпу','Дот на площади',
  'С неба на головы','Выход из кольца','Чума на площади','Очередь за двойником','В упор по орде','Бар на вынос'
 ],
 alone:[
  'Тихая сверхновая','Веер одиночки','Дальний контакт','Морозная тишина','Вакуум одиночества','Воздушный пузырь',
  'Укрытие отшельника','Время передохнуть','Тихий автомат','Терпение охотника','Свой собственный мир','Чистая поляна',
  'Эхо одиночества','Заброшенная мина','Тихий голод','Горизонт прицела','Одинокий жнец','Смотритель маяка',
  'Звезда пустоши','Вольный бег','Шёпот отравителя','Невидимый приятель','Запас картечи','Личная ферма'
 ]
,
 stand:[
  'Сидячая звезда','Засевший стрелок','Шаровая молния','Ледяная статуя','Малая сингулярность','Не сдвинешь',
  'Крепость-рентген','Костная спячка','Стационарный огонь','Затаить злобу','Луна на привязи','Дворник в засаде',
  'Мой дом, мои пули','Подкоп','Кровопийца в тени','Прицел с треногой','Замри и добей','Вышка часовщика',
  'Маяк для комет','Пружина под пяткой','Вредный воздух','Чучело часового','Окопная картечь','Запас сухого молока'
 ],
 run:[
  'Шипы марафонца','Бегущий по дроби','Скоростной разряд','Морозная дорожка','Убегающая яма','Локомотив',
  'Бронекеды','Второе дыхание','Беглая очередь','Разбег титана','Эстафета Луны','Бегущая щётка',
  'Кросс с возвратом','Следопыт','Вампир на кроссе','Белая полоса','Пробежка палача','Брошенный пулемёт',
  'Хвост кометы','Спортивный допинг','Ядовитый маршрут','Подменный бегун','Картечь на бегу','Доставка в кедах'
 ],
 milk:[
  'Фонтан кефира','Брызги сливок','Белая молния','Пломбирный удар','Взбитая воронка','Взрыв пакета',
  'Молочная броня','Двойная порция','Сливочный пулемёт','Сила протеина','Млечный спутник','Пена для пуль',
  'Зеркальная глазурь','Прокисший сюрприз','Кефирный вампир','Сливочный луч','Нож сыровара','Пастеризатор',
  'Молочный камень','Сахарный разгон','Истёкший срок','Фантом йогурта','Дроблёный творог','Молочная река'
 ],
 low:[
  'Предсмертный салют','Оскал у гроба','Шок реанимации','Холодные руки','Воронка отчаяния','Антиобъятия смерти',
  'Почти бессмертный','Сердце донора','Аритмия','Сломанный берсерк','Луна над могилой','Не в этот раз',
  'Возмездие калеки','Последняя чека','Голод бессмертного','Луч надежды','Заберу тебя с собой','Последний защитник',
  'Падение с небес','Беги, скелет','Смертельная лихорадка','Ложная смерть','Последняя горсть','Молоко по скорой'
 ],
 full:[
  'Салют здоровья','Румяный веер','Заряд бодрости','Морозный румянец','Пресс титана','Плечо здоровяка',
  'Панцирь атлета','Шестое сердце','Пульс чемпиона','Богатырский удар','Сытная орбита','Утренняя уборка',
  'Ни царапины','Сюрприз силача','Кровь с молоком','Здоровый прицел','Сильный ест слабого','Вахта атлета',
  'Камень богатыря','Свежие ноги','Избыток витаминов','Здоровый двойник','Крупная кость','Питание по режиму'
 ],
 boss:[
  'Арена из пуль','Веер вызова','Коронный разряд','Замёрзший трон','Чёрная корона','Пнуть короля',
  'Доспех дуэлянта','Фельдшер на дуэли','Дуэль без пауз','Цареубийца','Орбита престола','Антиартиллерия',
  'Отмена приказа','Заминированный трон','Королевская кровь','Сквозь корону','Казнь тирана','Тронный пулемёт',
  'Каменный вызов','Ноги претендента','Отравленный кубок','Лжекороль','Дробь для короны','Сырная дань'
 ],
 reflect:[
  'Фейерверк ответа','Отбойный веер','Ток рикошета','Замёрзшее эхо','Зеркальная яма','Вторая отдача',
  'Ответный купол','Лекарь в зеркале','Ответная очередь','Ярость зеркала','Обратный спутник','Тихий ответ',
  'Зеркало зеркал','Обратный запал','Оплата кровью','Луч рикошета','Высшая мера','Батарея возмездия',
  'Звёздная сдача','Отскок пружины','Яд в ответ','Ложное отражение','Картечный ответ','Сдача молоком'
 ],
 rave:[
  'Диско-шар','Лучи танцпола','Ток по колонкам','Сухой лёд','Яма у сцены','Бас в грудь',
  'Фейсконтроль','Ритм сердца','Драм-машина','Безумный диджей','Виниловая орбита','Выключить шум',
  'Зеркальный клуб','Мина под сценой','Донорская вечеринка','Светомузыка','Танцуй до упаду','Диджейская вышка',
  'Звезда танцпола','Взбесившийся строб','Кислотный рейв','Человек в зале','Хлопушка','Барная стойка'
 ],
 car:[
  'Салют в гараже','Фары дальнего боя','Аккумулятор','Зимняя резина','Турбоворонка','Клаксон титана',
  'Каркас безопасности','Мобильная клиника','Пулемёт под капотом','Октан ярости','Запасное колесо','Дворники №95',
  'Зеркало заднего вида','Бак с сюрпризом','Бензин из вен','Дальняя фара','Последний заезд','Вооружённый гараж',
  'Авто с орбиты','Закись азота','Синий выхлоп','Фальшивый болид','Дробь из глушителя','Молочная заправка'
 ],
 graze:[
  'Искры у виска','Пуля на сдачу','Волосы дыбом','Мурашки по коже','Чёрный сквозняк','Сместить траекторию',
  'Ангел на плече','Пластырь удачи','Палец на курке','Ярость уклониста','Спутник везения','Пыль с плеча',
  'Косое зеркало','Ловушка везунчика','Кровь за промах','Касательная','Казнь за неточность','Пост уклонения',
  'Космический промах','Свист в ушах','Шальная отрава','Охотник за тенью','Дробь над ухом','Глоток удачи'
 ],
 eye:[
  'Круговой обзор','Прищур стрелка','Искры из глаз','Стеклянный взгляд','Чёрный зрачок','Взгляд вышибалы',
  'Контактная линза','Живительная слеза','Скорость моргания','Красные глаза','Глаз на орбите','Комната без пыли',
  'Зеркальный зрачок','Линза с секретом','Кровавая слеза','Лазерная коррекция','Взгляд палача','Сторожевой глаз',
  'Небесное око','С глаз долой','Едкая слеза','Обман зрения','Двойное зрение','Белок на завтрак'
 ]
};
const signatures=[
 // Unlike a normal discovery, a signature activates BOTH effects in the same proc.
 ['undertow','Договор с Луной','low','pull','comet','воронка стягивает врагов под метеор',3.9],
 ['meat','Мельница ада','swarm','frost','nova','замораживаешь толпу и палишь во все стороны',4.1],
 ['spike','Таран медузы','dash','aegis','venom','неуязвимость и ядовитая волна',3.3],
 ['leave','Письмо из морга','dashEnd','lure','mine','оставляешь приманку и мину',3.1],
 ['anchor','Пятый всадник','stand','turret','rapid','турель прикрывает твою скорострельную засаду',4.15],
 ['bounce','Перо дикобраза','graze','mirror','chain','разворачиваешь пули и бьёшь цепной молнией',3.25],
 ['feast','Минус один гость','streak','drain','execute','крадёшь жизнь и добиваешь слабых',5.94],
 ['satellite','Космобурёнка','milk','orbit','purge','новая орбита и зачистка вражеских пуль',4.5],
 ['cinema','Проектор боли','rave','rail','fury','луч сквозь толпу и усиленные пули',3.2],
 ['hospital','Скорая №95','car','regen','shove','лечение или щит и мощный толчок',6.8],
 ['duel','Дуплет на рассвете','boss','fan','shotgun','залп веером и картечь для дуэли',3.4],
 ['ticket','Билет в один конец','run','drift','loot','бонусный рывок, ускорение и молоко',7.2]
];
const triggerMap=new Map(triggers.map(t=>[t[0],t]));
const catalog=[];
for(const [trigger,,when,recovery] of triggers) {
 if(names[trigger]?.length!==effects.length)throw new Error('Mutation row: '+trigger);
 effects.forEach(([effect,,what,floor],i)=>{
  const cd=trigger==='pulse'?Math.ceil(floor/4)*4:Math.max(recovery,floor);
  const condition=trigger==='pulse'&&cd!==4?'Каждые '+String(cd).replace('.',',')+' с':when;
  const desc=condition+': '+what;
  catalog.push(Object.freeze({id:trigger+'-'+effect,name:names[trigger][i],trigger,effect,when:condition,what,desc,rare:false,cd}));
 });
}
for(const [id,name,trigger,effect,extra,what,cd] of signatures){
 const when=triggerMap.get(trigger)[2];
 catalog.push(Object.freeze({id:'legend-'+id,name,trigger,effect,extra,when,what,desc:when+': '+what,rare:true,cd}));
}
window.KostyakMutationCatalog=Object.freeze(catalog);


// The guide reads discovery state, never grants powers or currency. Only a gameplay pick
// can unlock a record. Render a small page, not all 540 cards, on narrow phones.
const byEffect=new Map(effects.map(e=>[e[0],e[1]]));
const normalize=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
const search=new Map(catalog.map(m=>[m.id,normalize([m.name,m.desc,triggerMap.get(m.trigger)[1],byEffect.get(m.effect),byEffect.get(m.extra),m.rare?'легенда редкая двойная':''].join(' '))]));
function guide(api,dialog){
 const recorded=window.KostyakSeason.data('mutations').known;
 const seen=new Set(Array.isArray(recorded)?recorded:[]);
 const active=new Set(window.KostyakMutations?.inspect?.().active||[]);
 const discovered=catalog.reduce((n,m)=>n+Number(seen.has(m.id)),0);
 const d=dialog.ownerDocument, pageSize=12;
 function add(root,tag,value,cls){
  const n=d.createElement(tag);
  if(value)n.textContent=value;
  if(cls)n.className=cls;
  root.append(n);return n;
 }
 function button(root,text,fn){
  const n=add(root,'button',text);n.type='button';n.addEventListener('click',fn);return n;
 }
 dialog.replaceChildren();dialog.scrollTop=0;
 const root=add(dialog,'section',null,'gbook');
 root.setAttribute('aria-label','Атлас мутаций');
 add(root,'style',`
 .gbook{color:#faf3ff;overflow-wrap:anywhere;min-width:0}
 .gbook>header{display:flex;align-items:flex-start;flex-wrap:wrap}
 .gbook h1{font-size:clamp(22px,4vw,32px);letter-spacing:-.025em;margin:4px 0 8px}
 .gbook .gsubtitle{color:#b7a3c9;font-size:14px;max-width:60ch}
 .gbook .gbar{display:block;height:5px;margin:4px 0 10px;border-radius:9px;background:#483356;overflow:hidden}
 .gbook .gbar span{display:block;height:100%;background:#81f7c7}
 .gbook input[type=search]{margin:10px 0 7px;min-height:42px;font-size:16px}
 .gbook .gfilters{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,136px),1fr));gap:6px}
 .gbook .gfilters select{min-width:0;width:100%;font-size:14px;min-height:42px}
 .gbook .gtools,.gbook .gpager{display:flex;align-items:center;flex-wrap:wrap;gap:7px;justify-content:space-between;margin:9px 0}
 .gbook button,.gbook .gpager{font-size:14px}.gbook button:disabled{opacity:.45;cursor:default}
 .gbook .gsummary{font-size:14px;color:#dac1f4}
 .gbook .glist{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,204px),1fr));gap:8px}
 .gbook article{display:flex;flex-direction:column;gap:6px;border-radius:12px;padding:12px 13px;background:#180d28;border:1px solid #4b325f}
 .gbook article.rare{background:linear-gradient(155deg,#39212a,#1d1126);border-color:#b5894f}
 .gbook article h2{font-size:17px;line-height:1.18;margin:0;color:#ffeffa}
 .gbook article p{font-size:15px;line-height:1.35;flex:1;margin:0;color:#f6e9fc}
 .gbook article em{font-style:normal;color:#92ede9}
 .gbook .rare em,.gbook .rare h2{color:#ffda87}
 .gbook small{font-size:13px;color:#cbb2d9}.gbook .found{color:#8debc4}
 .gbook .gstatus{font-size:14px;color:#93f3dd}
 .gbook button,.gbook select{touch-action:manipulation}
 @media(max-width:430px){
 .gbook>header{gap:4px}.gbook>header button{min-height:38px;padding:6px 8px}
 .gbook .gfilters{grid-template-columns:1fr 1fr}.gbook .gfilters select:last-child{grid-column:1/-1}
 }
 `);
 const top=add(root,'header'),j=add(top,'div');
 add(j,'span','ИЗУЧЕНО '+discovered+' / '+catalog.length,'gstatus');
 add(j,'h1','Атлас мутаций');
 const back=button(top,'Назад',()=>{api.open();dialog.scrollTop=0});
 back.setAttribute('aria-label','Назад к разломам');
 const bar=add(root,'span',null,'gbar');
 bar.setAttribute('aria-hidden','true');
 add(bar,'span').style.width=100*discovered/catalog.length+'%';
 add(root,'p','Выбери одну из трёх мутаций в бою, чтобы открыть её в атласе. Легендарные запускают сразу два эффекта.','gsubtitle');
 const query=add(root,'input');query.type='search';query.autocomplete='off';query.placeholder='Поиск: метеор, рывок, молоко';
 query.setAttribute('aria-label','Поиск по мутациям');
 const controls=add(root,'div',null,'gfilters');
 function select(label, options){
  const node=add(controls,'select');node.setAttribute('aria-label',label);
  for(const [id,text] of options)add(node,'option',text).value=id;
  node.onchange=resetPage;return node;
 }
 const kinds=select('Условие активации',[['','Все условия'],...triggers]);
 const fx=select('Эффект мутации',[['','Все эффекты'],...effects]);
 const group=select('Статус мутации',[['','Все мутации'],['special','Легендарные'],['found','Изученные'],['hidden','Неизученные'],['active','Последняя сборка']]);
 const info=add(root,'div',null,'gtools'),status=add(info,'span',null,'gsummary');status.setAttribute('role','status');
 button(info,'Сбросить',()=>{query.value=kinds.value=fx.value=group.value='';resetPage()});
 const list=add(root,'div',null,'glist');
 const foot=add(root,'nav',null,'gpager');foot.setAttribute('aria-label','Страницы атласа');
 const prev=button(foot,'Раньше',()=>go(-1)),num=add(foot,'span'),next=button(foot,'Дальше',()=>go(1));
 let page=0;
 function go(delta){page=Math.max(0,page+delta);draw();status.scrollIntoView?.({block:'start'});status.tabIndex=-1;status.focus({preventScroll:true})}
 function resetPage(){page=0;draw()}
 function eligible(m){
  if(kinds.value&&kinds.value!==m.trigger)return false;
  if(fx.value&&fx.value!==m.effect&&fx.value!==m.extra)return false;
  if(group.value==='special'&&!m.rare)return false;
  if(group.value==='found'&&!seen.has(m.id))return false;
  if(group.value==='hidden'&&seen.has(m.id))return false;
  if(group.value==='active'&&!active.has(m.id))return false;
  return true;
 }
 function draw(){
  const words=normalize(query.value).split(/\s+/).filter(Boolean);
  const items=catalog.filter(m=>eligible(m)&&words.every(v=>search.get(m.id).includes(v)));
  const total=items.length;
  const pages=Math.max(1,Math.ceil(total/pageSize));
  page=Math.min(page,pages-1);
  list.replaceChildren();foot.style.display=pages>1?'flex':'none';num.textContent=(page+1)+' / '+pages;
  prev.disabled=page<=0;next.disabled=page>=pages-1;
  const start=page*pageSize,end=Math.min(start+pageSize,total);
  status.textContent=total?(start+1)+'–'+end+' из '+total:'Совпадений нет';
  if(!total){
   add(list,'p',group.value==='active'&&!active.size?'Сначала выбери мутацию в бою.':'Сбрось фильтры или измени запрос.','gsubtitle');return;
  }
  for(const m of items.slice(start,end)){
   const card=add(list,'article',null,m.rare?'rare':'');
   const found=seen.has(m.id);
   add(card,'small',(m.rare?'Легенда · ':'')+(found?'Изучена':'Не изучена')+(active.has(m.id)?' · В сборке':''),found?'found':'');
   add(card,'h2',m.name);
   const desc=add(card,'p');add(desc,'em',m.when+': ');desc.append(m.what+'.');
   add(card,'small','Перезарядка: '+String(m.cd).replace('.',',')+' с');
  }
 }
 query.addEventListener('input',resetPage);draw();
}
window.KostyakMutationGuide=Object.freeze({open:guide});
window.KostyakSeason?.register?.({
 id:'mutations',title:'Мутации',entries:[{
  id:'mutations',name:'Атлас мутаций',button:'Изучить атлас',
  desc:catalog.length+' мутаций. Подбирай сборку по эффекту и условию срабатывания. Смотри, что уже нашёл в боях.',action:guide
 }]
});
})();
