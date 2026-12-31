/* Do‘kon ro‘yxati: o‘yin ham, bot ham (bot/worker.js) shu fayldan oladi. Narxlar Telegram yulduzida.
   k: m soqqa, f maydon, i iz, e urish effekti. n: nomi (uz, ru, en). x: izohi. till: faqat shu vaqtgacha sotiladi (Toshkent vaqti bilan).
   Hammasi faqat ko‘rinish: o‘yinda kuch yoki ustunlik bermaydi. */
const NY=Date.UTC(2027,0,14,19); /* 14-yanvar oxiri, Toshkent */
const GOODS={
  kahkashon:{k:'m',p:100,n:['Kahkashon','Галактика','Galaxy'],x:['Shisha ichida butun galaktika. Ortidan yulduzlar uchadi.','Целая галактика в стекле. За ней летят звёзды.','A whole galaxy in glass. Stars fly behind it.']},
  paxta:{k:'m',p:50,n:['Paxta','Хлопок','Cotton'],x:['Choynakdagi paxtagul naqshi. Dumalaganda oq momiq iz qoldiradi.','Узор пахтагуль, как на чайнике. Катится и оставляет белый пух.','The cotton-flower teapot pattern. Leaves white fluff as it rolls.']},
  suzani:{k:'m',p:50,n:['So‘zana','Сюзане','Suzani'],x:['Buvining so‘zanasidagi gullar. Ortidan gulbarglar to‘kiladi.','Цветы с бабушкиного сюзане. За ним сыплются лепестки.','Flowers from grandma’s suzani. Petals fall behind it.']},
  oltin:{k:'m',p:75,n:['Oltin','Золото','Gold'],x:['Oynadek yaltiragan oltin soqqa.','Золотой шарик, блестит как зеркало.','A gold marble with a mirror shine.']},
  futbol:{k:'m',p:35,n:['Futbol','Футбол','Football'],x:['Kichkina futbol to‘pi. Maydonga chiqing!','Маленький футбольный мяч. Пора на поле!','A tiny football. Take the field!']},
  kozmunchoq:{k:'m',p:35,n:['Ko‘zmunchoq','Глаз-бусина','Lucky eye'],x:['Hammaga tanish ko‘k ko‘zmunchoq, endi soqqada.','Та самая синяя бусина от сглаза, теперь в шарике.','The familiar blue eye bead, now a marble.']},
  registon:{k:'m',p:35,n:['Registon','Регистан','Registan'],x:['Peshtoqdagi yulduz naqshi va moviy koshin.','Звёздный узор и бирюзовая плитка.','A star pattern on turquoise tile.']},
  kamalak:{k:'m',p:35,n:['Kamalak','Радуга','Rainbow'],x:['Dumalaganda ranglari aylanib ketadi.','Катится, и цвета бегут по кругу.','Its colours spin as it rolls.']},
  olov:{k:'m',p:35,n:['Olov','Огонь','Fire'],x:['Ichida alanga yonib turgan soqqa.','Шарик с пламенем внутри.','A marble with a flame inside.']},
  muz:{k:'m',p:35,n:['Muz','Лёд','Ice'],x:['Tiniq muz bo‘lagi. Erimaydi.','Прозрачный лёд. Не тает.','Clear ice that never melts.']},
  doppi:{k:'m',p:35,n:['Do‘ppi','Тюбетейка','Doppi'],x:['Chust do‘ppisidagi qalampir nusxa.','Узор перца с чустской тюбетейки.','The pepper motif from a Chust doppi.']},
  atlas:{k:'m',p:25,n:['Atlas','Атлас','Atlas silk'],x:['Xonatlasning yorqin yo‘llari.','Яркие полосы хан-атласа.','The bright stripes of khan-atlas silk.']},
  tun:{k:'m',p:25,n:['Tun','Ночь','Night'],x:['Tomda yotib ko‘rilgan yulduzli osmon.','Звёздное небо, как с крыши летом.','The starry sky you see from a summer roof.']},
  tarvuz:{k:'m',p:25,n:['Tarvuz','Арбуз','Watermelon'],x:['Mirzacho‘l tarvuzidek yo‘l-yo‘l.','Полосатый, как мирзачульский арбуз.','Striped like a Mirzachul watermelon.']},
  archa:{k:'m',p:50,till:NY,n:['Archa o‘yinchog‘i','Ёлочный шар','Tree bauble'],x:['Archadagi qizil shar, qor parchasi bilan. Faqat bayram kunlari sotiladi.','Красный ёлочный шар со снежинкой. Продаётся только в праздники.','A red bauble with a snowflake. On sale only for the holidays.']},
  'f-koshin':{k:'f',p:100,n:['Moviy koshin','Голубая плитка','Blue tiles'],x:['Maydon Samarqand koshinlariga aylanadi.','Поле превращается в самаркандскую плитку.','Your field turns into Samarkand tiles.']},
  'f-gilam':{k:'f',p:75,n:['Gilam ustida','На ковре','On the carpet'],x:['Uydagi qizil gilamda o‘ynagandek.','Как дома, на красном ковре.','Just like playing on the red carpet at home.']},
  'f-maysa':{k:'f',p:75,n:['Yashil maydon','Футбольное поле','Football pitch'],x:['Yo‘l-yo‘l maysa va oq chiziqlar.','Полосатый газон и белая разметка.','Striped grass and white lines.']},
  'f-qor':{k:'f',p:75,till:NY,n:['Qorli hovli','Снежный двор','Snowy yard'],x:['Hovliga qor yog‘di. Faqat bayram kunlari sotiladi.','Во дворе выпал снег. Продаётся только в праздники.','Snow has fallen in the yard. On sale only for the holidays.']},
  'i-alanga':{k:'i',p:40,n:['Alanga','Пламя','Flames'],x:['Soqqangiz ortidan olov qoladi. Istalgan soqqa bilan ishlaydi.','За шариком тянется огонь. Работает с любым шариком.','Your marble leaves fire behind. Works with any marble.']},
  'i-kamalak':{k:'i',p:40,n:['Kamalak yo‘li','Радужный след','Rainbow trail'],x:['Soqqa yurgan joyida kamalak chiziladi. Istalgan soqqa bilan ishlaydi.','Шарик рисует радугу. Работает с любым шариком.','Your marble paints a rainbow. Works with any marble.']},
  'i-qor':{k:'i',p:40,till:NY,n:['Qor parchalari','Снежинки','Snowflakes'],x:['Ortidan qor uchqunlaydi. Faqat bayram kunlari sotiladi.','За шариком летят снежинки. Продаётся только в праздники.','Snowflakes fly behind your marble. On sale only for the holidays.']},
  'e-salyut':{k:'e',p:40,n:['Mushakbozlik','Салют','Fireworks'],x:['Har urib chiqarganingizda mushak otiladi.','За каждый выбитый шарик залп салюта.','Fireworks for every marble you knock out.']},
  'e-gul':{k:'e',p:40,n:['Gul yomg‘iri','Дождь из цветов','Flower shower'],x:['Har urib chiqarganingizda gullar sochiladi.','За каждый выбитый шарик сыплются цветы.','Flowers scatter for every marble you knock out.']},
  'e-chaqmoq':{k:'e',p:40,n:['Chaqmoq','Молния','Lightning'],x:['Har urib chiqarganingizda chaqmoq chaqadi.','За каждый выбитый шарик бьёт молния.','Lightning strikes for every marble you knock out.']}};
/* to‘plam: ichidagilar alohida olinganidan 30% arzon. Odamda bori hisobdan chiqadi */
const SETS={
  't-yangiyil':{till:NY,it:['archa','f-qor','i-qor'],n:['Yangi yil to‘plami','Новогодний набор','New Year set'],x:['Bayram uchun hammasi: shar, qorli hovli va qor parchalari.','Всё для праздника: шар, снежный двор и снежинки.','Everything for the holidays: bauble, snowy yard and snowflakes.']},
  't-samarqand':{it:['registon','suzani','f-koshin','e-gul'],n:['Samarqand to‘plami','Набор «Самарканд»','Samarkand set'],x:['Registon va So‘zana soqqalari, moviy koshin va gul yomg‘iri.','Шарики Регистан и Сюзане, голубая плитка и дождь из цветов.','Registan and Suzani marbles, blue tiles and a flower shower.']},
  't-futbol':{it:['futbol','f-maysa','e-salyut'],n:['Futbol to‘plami','Набор «Футбол»','Football set'],x:['To‘p, yashil maydon va gol salyuti.','Мяч, зелёное поле и салют за гол.','A ball, a green pitch and goal fireworks.']},
  't-olov':{it:['olov','i-alanga','e-chaqmoq'],n:['Olov to‘plami','Набор «Огонь»','Fire set'],x:['Olovli soqqa, alanga izi va chaqmoq.','Огненный шарик, след пламени и молния.','A fire marble, a flame trail and lightning.']}};
const OFF=.7,five=x=>Math.max(5,Math.round(x/5)*5),itemOf=id=>Object.hasOwn(GOODS,id)?GOODS[id]:Object.hasOwn(SETS,id)?SETS[id]:undefined,partsOf=id=>SETS[id]?SETS[id].it:[id];
const onSale=(id,now)=>!!itemOf(id)&&(!itemOf(id).till||now<itemOf(id).till);
/* kun narxi: har kuni Toshkent yarim tunida almashadi, hamma uchun bir xil navbat. Odamda bor narsa o‘tkazib yuboriladi */
const DEALS=['e-salyut','olov','f-gilam','futbol','i-alanga','paxta','e-gul','kozmunchoq','f-maysa','registon','i-kamalak','oltin','e-chaqmoq','atlas','f-koshin','kamalak','suzani','muz','kahkashon','doppi','tarvuz','tun'];
function dealOf(own,now){const d=Math.floor((now+18e6)/864e5);for(let i=0;i<DEALS.length;i++){const x=DEALS[(d+i)%DEALS.length];if(!own.includes(x))return x}return''}
/* odam uchun hozirgi narx. null = sotilmaydi (muddati o‘tgan yoki to‘plamdan kamida ikkitasi qolmagan) */
function priceOf(id,own,now){if(!onSale(id,now))return null;if(!SETS[id])return dealOf(own,now)===id?five(GOODS[id].p*OFF):GOODS[id].p;
  const l=SETS[id].it.filter(x=>!own.includes(x));return l.length<2?null:five(l.reduce((a,x)=>a+GOODS[x].p,0)*OFF)}
const baseOf=(id,own)=>SETS[id]?SETS[id].it.filter(x=>!own.includes(x)).reduce((a,x)=>a+GOODS[x].p,0):GOODS[id].p;
if(typeof module!=='undefined')module.exports={GOODS,SETS,itemOf,partsOf,onSale,dealOf,priceOf,baseOf};
