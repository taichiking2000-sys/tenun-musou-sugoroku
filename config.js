/* 天運無双／スゴロク：差し替え・調整用データはすべてここにまとめる */
const NORMAL_DICE=[1,2,3,4,5,6];

/* 案内役。昼と夜で交代する。name を書き換えれば全画面に反映される。full は昼夜の切り替わりで出す正式な名前（絵は img/guide-day.webp, guide-night.webp） */
const GUIDES=[
 {id:'day',name:'ルーチェ',full:'ルーチェ',role:'昼の案内人',title:'ステラの妹',img:'guide-day',lines:{
  turn:'朝だよー！ 虹の橋がかかったよ。元気にいこうね！',gift:'ビリでもだいじょうぶ！ コインをどうぞ！',start:'昼の案内人、ルーチェだよ！ 日が暮れたら小夜ちゃんと交代するね！',
  chest:'宝箱だー！ 3つのうち1つを選んでね。どれもいいものだよ！',other:'どれを選ぶのかな？ ドキドキ！',boost:'ラストスパートだよ！ まだまだ逆転できるからね！',bonus:'ボーナススターの発表だよ！',
  story:'ボスより上の順位でゴールすると、次のマップが開くよ！',party:'ストーリーで開いたマップなら、どこでも遊べるよ！'},
  ex:{start:'うわあ…神さまの気配だよ。こわいけど、応援してるからね！',turn:'朝だよ！ 神さま相手でも、虹の橋は味方だからね！'},
  special:{hero:'stella',start:'お姉ちゃん、がんばって！ でも案内役だから、ひいきはしないよ？',turn:'朝だよー！ 虹の橋がかかったよ。お姉ちゃん、いっけー！'}},
 {id:'night',name:'小夜',full:'天運小夜（てんうん さよ）',role:'夜の案内人',title:'天運無双の妹',img:'guide-night',lines:{
  turn:'ここからは小夜がご案内します。虹の橋は、朝まで渡れません。',gift:'最下位のあなたへ。夜の贈り物です。',start:'小夜と申します。夜の盤上は、わたくしがご案内します。',
  chest:'宝箱です。3つのうち1つをお選びください。',other:'さて、何を引き当てるでしょう。',boost:'残りわずかです。運命は、まだ決まっていません。',bonus:'ボーナススターを発表いたします。',
  story:'ボスより上の順位でゴールすれば、次のマップが解放されます。',party:'ストーリーで解放したマップを、ご自由にどうぞ。'},
  ex:{turn:'神々の夜です。…どうか、最後まで盤上に立っていてください。'},
  special:{map:4,turn:'兄さまの時間が参りました。…案内役ですので、手加減はお願いしません。'}}];

/* プレイアブル（名前は仮名。ここを書き換えれば全画面に反映） */
const HEROES=[
 {id:'sora',name:'ソラ',title:'赤帽子の勇者',color:'#e0392f',dice:[2,3,3,4,4,5],diceName:'ソラ専用サイコロ',note:'赤い帽子とマントの勇者。安定した目で着実に進むバランス型。'},
 {id:'stella',name:'ステラ',title:'星の魔法使い',color:'#8a5be0',dice:[0,1,2,3,5,10],diceName:'ステラ専用サイコロ',note:'星の杖を持つピンク髪の魔法使い。まれに10マス進む大逆転型。'},
 {id:'nyaito',name:'ニャイト',title:'猫の騎士',color:'#2f7fc9',dice:[0,0,4,5,6,6],diceName:'ニャイト専用サイコロ',note:'盾を構えた猫の騎士。0か大出目かの豪快ギャンブル型。'},
 {id:'kerota',name:'ケロタ',title:'カエル探検家',color:'#3a9a48',dice:[1,2,3,4,5,6],diceB:[3,3,0,0,0,-2],diceName:'ケロタ専用サイコロ',note:'お宝探しのカエル探検家。目にコインのオマケ付き。'}];

/* rate=発動率 uses=1試合の使用回数(99は無制限) cd=再使用までの手番数。kind が処理の種類 */
const BOSSES=[
 {id:'grandia',name:'グランディア',title:'盤上王',color:'#c08a1e',dice:[2,2,3,4,5,6],diceName:'王家のサイコロ',iq:.55,mini:.44,
  skills:[{key:'fate',kind:'fate',name:'王の出目',desc:'サイコロの出目を最適な値に選ぶ',rate:.12,uses:3,cd:4},
          {key:'guard',kind:'guard',name:'王の盾',desc:'赤マスの効果を無効化',rate:.25,uses:99,cd:1},
          {key:'foresight',kind:'foresight',name:'王の先読み',desc:'先の展開を読んで行動を選ぶ',rate:.20,uses:99,cd:1}],
  ult:{key:'ult',kind:'march',name:'王の号令',desc:'コイン＋8、この手番の移動＋3',rate:.6,uses:1,cd:0,coins:8,add:3},
  lines:{enter:'ようこそ、お城の浮島へ！ サイコロの王が相手だよ。',dice:'王家のサイコロよ、道を示して！',hinder:'ごめんね、これも王の務めなんだ。',ult:'王の号令である。全軍、前進せよ！',win:'王座はまだ譲れないな。',lose:'見事だよ。きみに道を開けよう。'}},
 {id:'volga',name:'ヴォルガ',title:'炎獄竜',color:'#e0521c',dice:[1,1,4,5,6,6],diceName:'炎獄のサイコロ',iq:.65,mini:.48,
  skills:[{key:'burn',kind:'burn',name:'灼熱の息',desc:'先頭の相手の前方2マスを赤マスに変える',rate:.25,uses:3,cd:3,n:2},
          {key:'haste',kind:'haste',name:'炎の翼',desc:'3位以下のとき移動を最大1.5倍',rate:.40,uses:99,cd:2,mult:1.5,minRank:3}],
  ult:{key:'ult',kind:'erupt',name:'獄炎大噴火',desc:'相手全員のコインを5枚燃やす',rate:.6,uses:1,cd:0,coins:5},
  lines:{enter:'グオオ！灰になりたい奴はどいつだ！',dice:'燃えろ、我が賽！',hinder:'その道、焼き払ってやる！',ult:'大地よ吼えろ！獄炎大噴火！',win:'骨まで灰だ！グハハ！',lose:'ぬう…俺の炎が、消えただと。'}},
 {id:'frostia',name:'フロスティア',title:'氷結女王',color:'#3aa7cf',dice:[3,3,3,4,4,5],diceName:'氷晶のサイコロ',iq:.75,mini:.52,
  skills:[{key:'freeze',kind:'freeze',name:'氷結の口づけ',desc:'上位の相手1人の次の移動を半分にする',rate:.30,uses:4,cd:3},
          {key:'guard',kind:'guard',name:'氷の鏡',desc:'赤マスの効果を無効化',rate:.35,uses:99,cd:0}],
  ult:{key:'ult',kind:'zero',name:'絶対零度',desc:'相手全員の次の移動を半分にし、コイン＋6',rate:.65,uses:1,cd:0,coins:6},
  lines:{enter:'静かに。この雪原では、吐息さえ凍るの。',dice:'凍てつく賽よ、舞いなさい。',hinder:'少し、眠っていて。',ult:'時よ凍れ。絶対零度。',win:'美しい結末ね。',lose:'溶かされてしまったわ…温かいのね、あなた。'}},
 {id:'zelgadia',name:'ゼルガディア',title:'闇盤魔王',color:'#7a35b0',dice:[2,3,3,4,5,6],diceName:'魔王のサイコロ',iq:.85,mini:.57,
  skills:[{key:'drain',kind:'drain',name:'闇の簒奪',desc:'最上位の相手からコインを5枚奪う',rate:.25,uses:4,cd:3,n:5},
          {key:'fate',kind:'fate',name:'魔王の凶眼',desc:'サイコロの出目を最適な値に選ぶ',rate:.20,uses:99,cd:4},
          {key:'reshape',kind:'reshape',name:'闇の刻印',desc:'マスを1つ書き換える',rate:.30,uses:4,cd:3,n:1}],
  ult:{key:'ult',kind:'dark',name:'暗黒盤面',desc:'相手全員からコインを4枚奪い、3マスを赤に染める',rate:.7,uses:1,cd:0,coins:4,n:3},
  lines:{enter:'来たか、光の者ども。この盤は闇のものだ。',dice:'闇よ、数を示せ。',hinder:'絶望の味はどうだ？',ult:'世界よ、黒に沈め。暗黒盤面！',win:'光など、はじめから無かったのだ。',lose:'馬鹿な…だが真の支配者は、我ではない…。'}},
 {id:'tenun',name:'天運無双',title:'万象を支配するゲームマスター',rarity:'GOD',level:'測定不能',color:'#a3121f',dice:[2,3,4,4,5,7],diceName:'天運のサイコロ',iq:.90,mini:.62,
  skills:[{key:'fate',kind:'fate',name:'天運支配',desc:'サイコロの出目を最適な値に選ぶ',rate:.30,uses:99,cd:4},
          {key:'guard',kind:'guard',name:'絶対防御',desc:'マイナスマスの効果を無効化',rate:.55,uses:99,cd:0},
          {key:'haste',kind:'haste',name:'神速進軍',desc:'3位以下のとき移動を最大2倍',rate:.60,uses:99,cd:3,mult:2,minRank:3},
          {key:'snatch',kind:'snatch',name:'運命強奪',desc:'自分より上位の相手の幸運イベントから少量のコインを奪う',rate:.50,uses:99,cd:2,n:5},
          {key:'foresight',kind:'foresight',name:'未来視',desc:'先の展開を読んで最適行動を選ぶ',rate:.50,uses:99,cd:0},
          {key:'reshape',kind:'reshape',name:'盤上創造',desc:'マスの効果を最大2マス変更する',rate:.35,uses:99,cd:4,n:2}],
  ult:{key:'ult',kind:'saihai',name:'神の采配',desc:'スターで負けているときだけ発動。コイン＋12、スターを前方へ配置する（交換にはコインが必要）',rate:.8,uses:1,cd:0,coins:12,ahead:6},
  lines:{enter:'この盤上に、偶然など存在しない。',dice:'運命よ、我に従え。',hinder:'その程度で我を止められると思ったか？',ult:'世界の理を書き換えよう。神の采配！',win:'勝利ではない。必然だ。',lose:'面白い……我の運命を超える者がいたとはな。'}},
 /* ---- Exステージの三柱（ex:1）。天運無双を倒すと3人同時に解放 ---- */
 {id:'shiva',ex:1,name:'シヴァ',title:'破壊と再生の神',rarity:'EX',level:'破壊級',color:'#4f7fae',dice:[3,3,3,6,6,9],diceName:'三叉のサイコロ',iq:.97,mini:.72,startStars:0,startCoins:10,
  skills:[{key:'fate',kind:'fate',name:'第三の目',desc:'額の目で運命を見抜き、出目を最適な値に選ぶ',rate:.35,uses:99,cd:3},
          {key:'tax',kind:'tax',name:'三叉戟の一閃',desc:'相手3人から同時にコインを3枚ずつ奪う',rate:.35,uses:99,cd:2,n:3},
          {key:'poison',kind:'poison',name:'コブラの毒',desc:'先頭の相手を毒にする。3手番のあいだ毎回コイン−3',rate:.40,uses:99,cd:3,n:3},
          {key:'freeze',kind:'freeze',name:'ダマルの鼓動',desc:'太鼓の響きで上位の相手1人の次の移動を半分にする',rate:.35,uses:99,cd:3},
          {key:'guard',kind:'guard',name:'虎皮の守り',desc:'赤マスの効果を無効化',rate:.75,uses:99,cd:0},
          {key:'foresight',kind:'foresight',name:'瞑想',desc:'先の展開を読んで最適行動を選ぶ',rate:.80,uses:99,cd:0}],
  ult:{key:'ult',kind:'tandava',always:1,name:'ターンダヴァ',desc:'破壊の舞。相手全員のアイテムをすべて破壊し、前方6マスを赤に変える。コイン＋15、スターを前方に生まれ変わらせる',rate:.8,uses:1,cd:0,coins:15,n:6,ahead:6},
  lines:{enter:'壊れるから、また生まれる。さあ、始めよう。',dice:'第三の目が、開く。',hinder:'それもまた、巡りの一つ。',ult:'世界よ、一度終われ。ターンダヴァ。',win:'破壊は終わった。次の世で、また会おう。',lose:'見事。そなたは破壊のあとに芽吹く、新しい光だ。'}},
 {id:'surt',ex:1,name:'スルト',title:'終焉の炎の巨人',rarity:'EX',level:'破壊級',color:'#e0480c',dice:[1,1,4,7,8,8],diceName:'終焉のサイコロ',iq:.95,mini:.72,startStars:0,startCoins:10,
  skills:[{key:'slash',kind:'slash',name:'炎の大剣',desc:'先頭の相手のコインを6枚焼く。守りの札も貫く',rate:.30,uses:99,cd:2,n:6},
          {key:'burn',kind:'burn',name:'溶岩の亀裂',desc:'先頭の相手の前方3マスを赤マスに変える',rate:.35,uses:99,cd:2,n:3},
          {key:'haste',kind:'haste',name:'猛進する業火',desc:'順位に関係なく移動を最大1.5倍',rate:.25,uses:99,cd:3,mult:1.5,minRank:1},
          {key:'guard',kind:'guard',name:'黒曜石の体',desc:'赤マスの効果を無効化',rate:.90,uses:99,cd:0},
          {key:'foresight',kind:'foresight',name:'終焉の予見',desc:'先の展開を読んで最適行動を選ぶ',rate:.60,uses:99,cd:0}],
  ult:{key:'ult',kind:'ragnarok',always:1,name:'ラグナロク',desc:'相手全員のコインを半分焼き払い、自分はコイン＋20',rate:.8,uses:1,cd:0,coins:20},
  lines:{enter:'ガハハ！ 盤も、星も、神も、ぜんぶ燃やす！',dice:'転がれ、終わりの火種！',hinder:'小細工ごと灰になれ！',ult:'九つの世界よ、燃え尽きろ！ ラグナロク！',win:'終わりだ！ 灰すら残らん！',lose:'オレの炎より…熱いやつが、いたのか…！'}},
 {id:'susanoo',ex:1,name:'スサノオ',title:'荒ぶる嵐の神',rarity:'EX',level:'破壊級',color:'#2b4fd0',dice:[1,1,4,8,8,8],diceName:'八雲のサイコロ',iq:.96,mini:.70,startStars:0,startCoins:10,
  skills:[{key:'sweep',kind:'sweep',name:'草薙の剣',desc:'アイテムを持つ相手から1つ刈り取る。守りの札も奪う',rate:.35,uses:99,cd:2},
          {key:'push',kind:'push',name:'荒波返し',desc:'先頭の相手を3マス押しもどす',rate:.30,uses:99,cd:2,n:3},
          {key:'drain',kind:'drain',name:'稲妻落とし',desc:'最上位の相手からコインを5枚奪う',rate:.35,uses:99,cd:2,n:5},
          {key:'fate',kind:'fate',name:'勾玉の導き',desc:'サイコロの出目を最適な値に選ぶ',rate:.20,uses:99,cd:4},
          {key:'guard',kind:'guard',name:'八重垣',desc:'赤マスの効果を無効化',rate:.70,uses:99,cd:0},
          {key:'foresight',kind:'foresight',name:'風読み',desc:'先の展開を読んで最適行動を選ぶ',rate:.70,uses:99,cd:0}],
  ult:{key:'ult',kind:'yakumo',always:1,name:'八雲大嵐',desc:'相手全員を8マス吹きもどす。コイン＋15、スターを前方へ引き寄せる',rate:.8,uses:1,cd:0,coins:15,n:8,ahead:6},
  lines:{enter:'よう！ おれの嵐に、ついて来られるか？',dice:'八雲立つ！ 行けぇっ！',hinder:'ははっ、甘い甘い！',ult:'吹き荒れろ！ 天も地もひっくり返せ！ 八雲大嵐！',win:'はーっはっは！ 大蛇のほうが手ごわかったぜ！',lose:'やるじゃねえか！ この剣にかけて、おまえを認めるぜ！'}}];

const BALANCE={
 starPrice:20,ghostPrice:50,startCoins:10,maxItems:3,boostTurns:5,
 blue:3,red:3,boostMul:2,vsStake:10,vsStakeBoost:15,startBonus:5,
 phaseTurns:3,skyTiles:3,sunCoins:5,moonSteal:5,dayGift:5,
 rebirth:{destroy:2,revive:1,bloom:1},blaze:{len:5,dmg:5},storm:{winds:[2,-1,-2],bolt:4},   // Exマップの特別ルール
   // 昼夜：何ターンごとに交代するか／変化するマスの数／効果／昼の贈り物
 rankMul:[.75,1,1.15,1.3],           // 1位(リード時)〜4位(最下位)のスキル発動率補正
 ultFrom:.5,                         // 奥義は全ターンのこの割合を過ぎてから
 miniFFA:[8,6,4,2],mini2v2:[7,3],mini1v3:{solo:10,trio:5,lose:2},
 comMini:[.30,.46,.62],comIq:[.35,.65,.9],bossMiniShift:[-.12,0,.08],bossMiniCap:.62,exMiniShift:[-.08,0,.04],exAwake:{tenun:.10,zelgadia:.05}, // 強い元ボスを自分で操作すると、神のミニゲームの腕前が上がる
 bossIqShift:[-.2,0,.05]};

const DEFAULTS={turns:15,diff:1,speed:1,bgm:true,se:true,voice:false,view:'auto',skills:{}};
const DIFFS=['やさしい','ふつう','つよい'],TURNS=[10,15,20],SPEEDS=[[1,'ふつう'],[1.7,'はやい'],[3,'最速']];

const SPACES={
 S:{n:'スタート',c:'#ffffff',t:'始',d:'通るとコイン＋5',side:'B'},
 b:{n:'青マス',c:'#2478e6',t:'＋',d:'コインがふえる',side:'B'},
 r:{n:'赤マス',c:'#e3342b',t:'−',d:'コインがへる',side:'R'},
 g:{n:'幸運マス',c:'#22a84a',t:'運',d:'宝箱3択の大チャンス',side:'B'},
 y:{n:'アイテムマス',c:'#f5b301',t:'具',d:'アイテムを入手',side:'B'},
 d:{n:'太陽マス',c:'#ff7a1a',t:'日',d:'昼だけ現れる。コイン＋5（ラストスパート中は2倍）',side:'B'},
 n:{n:'月マス',c:'#3a4bb0',t:'月',d:'夜だけ現れる。いちばんコインの多い相手から5枚もらう',side:'R'},
 v:{n:'VSマス',c:'#8b3fd1',t:'VS',d:'対決。勝者がコインを奪う',side:'R'},
 e:{n:'イベントマス',c:'#f0559b',t:'！',d:'そのマップの出来事が起こる',side:'R'}};

const ITEMS={
 glove:{n:'強奪グローブ',d:'相手1人からコインを最大10枚奪う',c:'#e3342b',t:'奪',w:3},
 warp:{n:'スターワープ',d:'スターの位置へワープ。20枚あればその場で交換',c:'#e0a100',t:'転',w:1},
 chain:{n:'鉛のくさり',d:'相手1人の次の移動を−3',c:'#5b6472',t:'鎖',w:3},
 dbl:{n:'ダブルダイス',d:'サイコロを2個ふる',c:'#2478e6',t:'倍',w:3},
 boots:{n:'韋駄天ブーツ',d:'この手番の移動＋3',c:'#22a84a',t:'走',w:3},
 shield:{n:'守りの札',d:'次に受ける妨害・赤マスを1回防ぐ',c:'#8b3fd1',t:'守',w:2},
 wbox:{n:'ワープボックス',d:'相手1人を選び、その人のいるマスへ移動',d2:'味方のいるマスへ移動',c:'#0f8f9c',t:'箱',w:2},
 bell:{n:'ゴーストベル',d:'相手のコインを半分奪う。50枚払うとスターを1つ奪う',c:'#5a3fa8',t:'霊',w:1},
 x2:{n:'2倍カード',d:'この手番、スターを一度に2個交換できる（コイン40枚）',c:'#d0386f',t:'２',w:2}};
/* 2on2対戦のチーム */
const TEAMS=[{n:'蒼チーム',s:'蒼',c:'#2f86ea'},{n:'紅チーム',s:'紅',c:'#e6402f'}];

const MAPS=[
 {name:'お城の浮島',boss:0,sky:['#2f8fe8','#d6f3ff'],fog:'#c9ecff',ground:'#79c84f',rock:'#b98a5a',river:'#3fb8f0',deco:'tree',part:'#ffffff',light:'#fff3d6',amb:.75,
  k:3,a:.07,ph:.4,h:.7,types:'SbybrgbebyvbrbgbybervybbgbS'.slice(0,26),desc:'お城と川と滝のある浮島。サイコロの王グランディアが治める、冒険の始まりのマップ。',short:'rgrvry',tempo:118,tune:[0,4,7,4,9,7,4,2,0,4,7,12,11,7,9,7],root:60},
 {name:'ほのお火山',boss:1,sky:['#5a1420','#ff8a3c'],fog:'#e0683a',ground:'#7d4a3c',rock:'#4a2a2a',river:'#ff6a14',deco:'rock',part:'#ffb347',light:'#ffd0a0',amb:.72,
  k:2,a:.10,ph:1.2,h:1.1,desc:'溶岩が流れる火山の島。赤マスが多く、コインを失いやすい。',types:'Sbryrbgerbvyrbrgbrebvrbyrb',short:'rgrvrr',tempo:132,tune:[0,0,3,5,7,5,3,0,8,7,5,3,5,3,2,-1],root:57},
 {name:'こおり雪原',boss:2,sky:['#3b6fc4','#eaf7ff'],fog:'#dff2ff',ground:'#f3faff',rock:'#7fa6c9',river:'#8fe0ff',deco:'pine',part:'#ffffff',light:'#ffffff',amb:.78,
  k:5,a:.07,ph:0,h:.8,desc:'氷の結晶と雪だるまの雪原。幸運マスが多く、宝箱のチャンスが増える。',types:'Sbgyvbrgbeygrbvgbybregybrgb',short:'rgrvgr',tempo:98,tune:[0,7,12,11,7,4,2,4,-3,4,9,7,4,2,0,2],root:62},
 {name:'闇の魔王城',boss:3,sky:['#0d0a24','#6b2f86'],fog:'#4a2566',ground:'#4b4168',rock:'#2a2140',river:'#a63fe0',deco:'thorn',part:'#c98bff',light:'#d9c4ff',amb:.68,
  k:4,a:.09,ph:.8,h:1.2,types:'Sbrvybrgbrebyrbvrgbyrbervbyb',desc:'月が照らす闇の城。赤マスとイベントマスが行く手をはばむ。',short:'rvgerr',tempo:108,tune:[0,3,6,3,0,-1,0,5,8,7,3,0,-4,-1,2,5],root:55},
 {name:'天運帝国',boss:4,sky:['#1a0508','#c2242e'],fog:'#8f1a22',ground:'#b98524',rock:'#3a1216',river:'#ffe48a',deco:'pillar',part:'#ffd75a',light:'#ffe9b8',amb:.72,
  k:6,a:.06,ph:.5,h:1.3,types:'Sbyrbgbvrbeybrbgvbyrbebrgybvrb',desc:'黄金の宮殿がそびえる帝国。すべてのマップの力が集まる最後の盤上。',short:'rgrvre',tempo:124,tune:[0,7,8,7,3,2,0,-4,0,5,8,12,11,8,7,2],root:57},
 {name:'霊峰カイラス',boss:5,ex:1,gim:'rebirth',rule:'破壊と再生',ruleText:'毎ターン、2マスが壊れて赤マスになり、別の赤マスが緑や青に生まれ変わる。',desc:'三日月がかかる聖なる雪山。第三の目が盤上を見つめ、マスが壊れては生まれ変わる。',sky:['#0b1030','#7d97d6'],fog:'#6f86c0',ground:'#a9bdd8',rock:'#566684',river:'#4fc8ff',deco:'lotus',part:'#ffffff',light:'#fff0d8',amb:.74,
  k:3,a:.08,ph:1.9,h:1.4,types:'Sbryvrbgberybrevbgrbyrvbyrb',short:'rgrvrr',tempo:104,tune:[0,1,4,5,7,5,4,1,0,7,8,7,4,5,1,0],root:57},
 {name:'炎獄ムスペル',boss:6,ex:1,gim:'blaze',rule:'炎の波',ruleText:'毎ターン、続いた5マスが燃え上がる。ターンの終わりにその上にいるとコイン−5（スルトは平気）。',desc:'世界の終わりを待つ炎の国。黒曜石の大地を溶岩が裂き、燃えるマスが襲いかかる。',sky:['#120204','#d8380c'],fog:'#8a2408',ground:'#33211f',rock:'#170d0f',river:'#ff5a0a',deco:'obsidian',part:'#ffa030',light:'#ffc490',amb:.80,
  k:2,a:.11,ph:.3,h:1.5,types:'Srbyrvrbgrbyrerbrvyrbrgbryrb',short:'rrgrvr',tempo:142,tune:[0,0,-2,0,3,3,1,0,0,0,6,5,3,1,0,-2],root:52},
 {name:'八雲の大海原',boss:7,ex:1,gim:'storm',rule:'嵐の風',ruleText:'毎ターン風向きが変わる。追い風は全員の移動＋2、向かい風はスサノオ以外の移動が1〜2減る。ターンの終わりに稲妻が1人に落ち、コイン−4。',desc:'八岐大蛇がうねる嵐の海。風が駒を押し、稲妻が落ちる。',sky:['#0a1436','#5f86b8'],fog:'#4a6a9c',ground:'#3d8f86',rock:'#2c3b5a',river:'#a8e6ff',deco:'wave',part:'#cfe6ff',light:'#e4efff',amb:.74,
  k:4,a:.09,ph:2.2,h:1.2,types:'Sbrvybrgberybvrbygrebvbrybvr',short:'rvrgrr',tempo:136,tune:[0,2,5,7,9,7,5,2,0,-3,0,2,7,5,2,-3],root:59}];

/* 自分で操作できる全キャラ（0〜3=主人公、4〜8=仲間になった元ボス。能力はボスのときの値をそのまま使う） */
const ROSTER=[...HEROES,...BOSSES.filter(b=>!b.ex)],bossOf=h=>BOSSES.indexOf(ROSTER[h]);
if(typeof module!=='undefined')module.exports={ROSTER,bossOf,NORMAL_DICE,GUIDES,HEROES,BOSSES,BALANCE,DEFAULTS,DIFFS,TURNS,SPEEDS,SPACES,ITEMS,TEAMS,MAPS};
