/* Approximate public-place coordinates. Connections show trip order, not navigation geometry. */
(() => {
  const places = {
    pvg: { name:'上海浦东机场', ll:[31.1443,121.8083], mark:'沪', note:'1.30 从 T1 出发，MU271 17:10。' },
    nrt: { name:'成田机场 / MYSTAYS 酒店', ll:[35.7730,140.3875], mark:'成', note:'1.30 MU271 抵 T2；2.7 乐桃 MM574 13:00 抵 T1 并入住 MYSTAYS 成田精品（免费摆渡车约 10 分钟，另含 JR 成田站/AEON 免费班车）；2.8 HX607 09:05 从 T1 返港。' },
    hkg: { name:'香港机场', ll:[22.3080,113.9185], mark:'港', note:'2.8 HX607 抵达 T1，13:40。' },
    tokyo: { name:'remm 京桥酒店 / 东京站', ll:[35.6766,139.7703], mark:'住', labelDir:'right', labelOffset:[14,-10], note:'已订 1.30—2.3（4 晚）remm Tokyo Kyobashi（14:00 入住 / 12:00 退房）。出门 42 米京桥站，步行约 7 分钟到东京站八重洲口。' },
    asakusa: { name:'浅草寺 / 雷门', ll:[35.7110,139.7964], mark:'1', note:'1.31 上午。以浅草寺为标点，雷门在寺院南侧。' },
    ginza: { name:'银座', ll:[35.6717,139.7649], mark:'2', labelDir:'right', labelOffset:[14,12], note:'1.31 午后。标记为银座四丁目一带。' },
    tower: { name:'东京塔 / 芝公园', ll:[35.6586,139.7454], mark:'3', labelDir:'bottom', note:'1.31 傍晚。芝公园散步、东京塔合照，登塔可选。' },
    shibuya: { name:'涩谷 / 八公像', ll:[35.6591,139.7006], mark:'4', labelDir:'bottom', pending:true, note:'1.31 晚上有体力再去，为可选路段。' },
    sea: { name:'DisneySea', ll:[35.6267,139.8881], mark:'海', note:'2.2 全天。标记靠近海洋乐园入口，入园后以园区地图为准。' },
    shinjuku: { name:'新宿站', ll:[35.6896,139.7006], mark:'新', note:'2.1 前往上诹访的特急出发站，具体车次待查。' },
    kamisuwa: { name:'上诹访站', ll:[36.0465,138.1168], mark:'诹', note:'2.1 到达后乘预约接驳车上山；晚上从这里乘特急返回东京。' },
    park: { name:'立石公园', ll:[36.05332,138.12261], mark:'湖', note:'2.1 晴天候选。看诹访湖夕景；去程预约接驳车到立石町再走约 10 分钟，回程出租车。' },
    cts: { name:'新千岁机场', ll:[42.7870,141.6800], mark:'空', note:'2.3 AirDo HD019 11:45 抵达；2.7 乐桃 MM574 11:10 飞成田 T1。' },
    sapporo: { name:'华盛顿 R&B 札幌 / 札幌站', ll:[43.0644,141.3519], mark:'住', note:'已订 2.4—2.7（3 晚连住）华盛顿 R&B 酒店札幌北 3 西 2（15:00 入住 / 10:00 退房，1.26 前免费取消）。距地下步行街 170 米，步行至 JR 札幌站约 6—7 分钟。' },
    jozankei: { name:'Grand Blissen 定山溪', ll:[42.9693,141.1695], mark:'汤', note:'已订 2.3—2.4（1 晚）Grand Blissen Hotel Jozankei（42㎡ 河景带房内温泉私汤，14:00 入 / 11:00 退）。JR 札幌北口免费班车 13:00 去 / 10:30 回，需提前官网预约。' },
    odori: { name:'大通公园', ll:[43.0600,141.3500], mark:'雪', note:'2.4 札幌雪祭开幕。标记为大通公园东部参考点，雪祭会场沿公园展开。' },
    susukino: { name:'薄野', ll:[43.0553,141.3533], mark:'夜', note:'2.4 晚上冰雕与晚餐，具体活动范围待官方更新。' },
    otaru: { name:'小樽站', ll:[43.1973,140.9937], mark:'樽', note:'2.6 春节从札幌轻装往返小樽，看完雪灯之路开幕首夜回札幌。' },
    sakaimachi: { name:'堺町通', ll:[43.1926,141.0071], mark:'街', note:'2.6 午后街区散步、玻璃和音乐盒商店，标记为街区南段参考点。' },
    canal: { name:'小樽运河', ll:[43.1995,141.0006], mark:'河', note:'2.6 傍晚至晚间看运河日落 + 2027 小樽雪灯之路开幕首夜（17:00—21:00 点灯）。' }
  };
  const sources = {
    jr:'https://www.jrhokkaido.co.jp/airport/',
    joz:'https://jozankei.jp/access/',
    suwa:'https://www.city.suwa.lg.jp/site/tateishipark/74822.html',
    shuttle:'https://www.city.suwa.lg.jp/site/bus/66256.html',
    azusa:'https://www.suwako-onsen.com/pages/access',
    sea:'https://www.tokyodisneyresort.jp/tds/access/railway_bus/',
    nex:'https://www.jreast.co.jp/multi/nex/'
  };
  // Duration estimates are for planning; official vehicle times are identified in notes.
  const routes = [
    {id:'outbound', views:['all'], from:'pvg', to:'nrt', day:'1.30 · 国际航班', mode:'MU271', time:'时刻表 2 小时 45 分', flight:true, note:'17:10 中国时间出发，20:55 日本时间抵达。机场手续另留时间。'},
    {id:'arrival', views:['all','tokyo'], from:'nrt', to:'tokyo', day:'1.30 · 机场进城交通', mode:'TYO-NRT 机场巴士', time:'约 1—1.25 小时', source:'nex', note:'1.30 晚 20:55 落 T2 赶不上 N’EX（末班约 21:44），建议 T2 乘 TYO-NRT 机场巴士到东京站八重洲口，步行约 7 分钟抵 remm 京桥。2.7 乐桃直落 T1 住 MYSTAYS 成田精品，无需进城。'},
    {id:'asakusa-ginza', views:['tokyo'], from:'asakusa', to:'ginza', day:'1.31 · 东京经典路线', mode:'地铁银座线＋步行', time:'预留 35—45 分钟', note:'浅草寺步行至浅草站，银座线直达银座，再步行到街区。含一般进出站及候车估算。'},
    {id:'ginza-tower', views:['tokyo'], from:'ginza', to:'tower', day:'1.31 · 东京经典路线', mode:'日比谷线＋步行', time:'预留 25—35 分钟', note:'可从银座到神谷町，再步行去东京塔或芝公园。实际出口按导航选择。'},
    {id:'tower-shibuya', views:['tokyo'], from:'tower', to:'shibuya', day:'1.31 · 可选晚间加站', mode:'步行＋地铁换乘', time:'预留 35—50 分钟', pending:true, note:'视体力决定。东京塔周边入口不同，需导航比较换乘方案。'},
    {id:'tokyo-sea', views:['tokyo'], from:'tokyo', to:'sea', day:'2.2 · DisneySea', mode:'JR 京叶线＋度假区线', time:'预留 40—55 分钟', source:'sea', note:'从 remm 京桥步行到东京站京叶地下口或八丁堀站，乘 JR 京叶线约 15 分钟到舞滨，转度假区线约 9 分钟到海洋站（不含安检排队）。'},
    {id:'azusa-out', views:['all','suwa'], from:'shinjuku', to:'kamisuwa', day:'2.1 · 晴天候选，可与 1.31 互换', mode:'JR 特急 Azusa', time:'乘车约 2 小时 20 分', source:'azusa', note:'单程。中午出发、15:00 前到上诹访为目标；具体班次和返程席位待查，往返乘车合计约 4 小时 40 分。'},
    {id:'suwa-up', views:['suwa'], from:'kamisuwa', to:'park', day:'2.1 · 已选去程方式', mode:'预约接驳车＋上坡步行', time:'建议预留 40—60 分钟', source:'shuttle', pending:true, note:'チョイソコかりんちゃん到立石町，再步行约 10 分钟。按预约时间接车，不能按固定公交班次理解；16:00 停运，两人单程 1,000 日元。注册预约待完成，导航只供看位置，不提供该接驳车预约。'},
    {id:'suwa-down', views:['suwa'], from:'park', to:'kamisuwa', day:'2.1 · 已选回程方式', mode:'预约出租车', time:'车程约 10—15 分钟', source:'suwa', travelmode:'driving', pending:true, note:'暂按约 18:00 接车；下山道路绕行，不能按直线距离估价。车资、接车位置及预约待落实，冬季另留余量。'},
    {id:'fly-north', views:['all'], from:'tokyo', to:'cts', day:'2.3 HD019 去 / 2.7 MM574 回 · 已订', mode:'羽田 T2 → 新千岁 / 新千岁 → 成田 T1', time:'去程 1.5h / 回程 1h50m', flight:true, note:'2.3 AirDo HD019（10:15 羽田 T2 → 11:45 新千岁，含 23kg 托运）；2.7 乐桃 MM574（11:10 新千岁 → 13:00 成田 T1，含 20kg 托运）。'},
    {id:'cts-sapporo', views:['all','hokkaido'], from:'cts', to:'sapporo', day:'2.3 / 2.7 · 北海道机场交通', mode:'JR 机场快速等', time:'乘车约 36—43 分钟', km:46.6, source:'jr', note:'铁路营业里程约 46.6 km。2.7 约 08:30 从华盛顿 R&B 退房，步行约 7 分钟到 JR 札幌站乘机场快速赴新千岁搭 11:10 MM574。'},
    {id:'sapporo-jozankei', views:['all','hokkaido'], from:'sapporo', to:'jozankei', day:'2.3 河童 Liner 去 / 2.4 酒店免费车回', mode:'河童 Liner / Grand Blissen 免费班车', time:'巴士约 60 分钟', source:'joz', note:'2.3 去程乘 14:00 或 14:30 河童 Liner（札幌站 27 号站台，1 月 3 日起官网预约，抵「定山溪车库前」步行 1—2 分钟）；2.4 回程预约 Grand Blissen 10:30 免费接驳车（约 11:45 抵 JR 札幌北口）。'},
    {id:'sapporo-odori', views:['hokkaido'], from:'sapporo', to:'odori', day:'2.4 · 雪祭市内散步', mode:'地下步行空间（距酒店 170 米）', time:'预留 10—15 分钟', travelmode:'walking', note:'从华盛顿 R&B 札幌北 3 西 2 走地下步行空间直达大通公园雪祭会场，几乎不踩雪。'},
    {id:'odori-susukino', views:['hokkaido'], from:'odori', to:'susukino', day:'2.4 · 雪祭夜景', mode:'步行', time:'约 10—15 分钟', travelmode:'walking', note:'大通东部到薄野参考。遇到结冰和人流需放慢步速。'},
    {id:'sapporo-otaru', views:['all','hokkaido'], from:'sapporo', to:'otaru', day:'2.6 春节 · 小樽一日 + 雪灯开幕', mode:'JR 快速', time:'乘车约 35—50 分钟', km:33.8, note:'铁路营业里程约 33.8 km。2.6 中午从札幌轻装赴小樽，17:00 看完小樽雪灯之路开幕首夜后约 20:00 乘 JR 回华盛顿 R&B。'},
    {id:'otaru-sakaimachi', views:['hokkaido'], from:'otaru', to:'sakaimachi', day:'2.6 · 小樽街区', mode:'步行', time:'约 20—30 分钟', travelmode:'walking', note:'小樽站到堺町通南段，途中可逛街休息。雪地步行按较慢速度规划。'},
    {id:'sakaimachi-canal', views:['hokkaido'], from:'sakaimachi', to:'canal', day:'2.6 · 午后到雪灯点灯', mode:'步行', time:'约 15—20 分钟', travelmode:'walking', note:'从堺町通走回运河浅草桥方向喝咖啡休息，16:30 看日落，17:00 打卡雪灯之路开幕点灯。'},
    {id:'canal-otaru', views:['hokkaido'], from:'canal', to:'otaru', day:'2.6 · 雪灯后回札幌', mode:'步行', time:'约 10—15 分钟', travelmode:'walking', note:'从运河与旧国铁手宫线会场返回小樽站，约 20:00 乘 JR 回札幌。'},
    {id:'return', views:['all'], from:'nrt', to:'hkg', day:'2.8 · 国际航班', mode:'HX607', time:'时刻表 5 小时 35 分', flight:true, note:'09:05 日本时间出发，13:40 中国时间抵达；T1 出发、T1 抵达。机场手续另留时间。'}
  ];
  const views = {
    all: { title:'全程 · 上海—日本—香港', points:['pvg','nrt','hkg','tokyo','shinjuku','kamisuwa','park','cts','sapporo','jozankei','otaru'], labels:['pvg','nrt','hkg','kamisuwa','cts','sapporo','jozankei','otaru'] },
    tokyo: { title:'东京 · 地标与 Sea', points:['nrt','tokyo','asakusa','ginza','tower','shibuya','sea','shinjuku'], focus:['tokyo','asakusa','ginza','tower','shibuya','sea','shinjuku'], labels:['nrt','tokyo','asakusa','ginza','tower','shibuya','sea','shinjuku'] },
    suwa: { title:'诹访湖 · 特急与上山接驳', points:['shinjuku','kamisuwa','park'], focus:['kamisuwa','park'], labels:['shinjuku','kamisuwa','park'] },
    hokkaido: { title:'北海道 · 温泉、雪祭与小樽', points:['cts','sapporo','jozankei','odori','susukino','otaru','sakaimachi','canal'], labels:['cts','sapporo','jozankei','otaru'] }
  };
  const list = document.getElementById('commute-list');
  const container = document.getElementById('trip-map');
  const status = document.getElementById('map-status');
  let current = 'tokyo';
  let map, layer, selectedLine;
  const markers = new Map();
  const lines = new Map();
  const rad = n => n * Math.PI / 180;
  function distance(a, b) {
    const [x,y] = places[a].ll, [u,v] = places[b].ll;
    const h = Math.sin(rad(u-x)/2)**2 + Math.cos(rad(x))*Math.cos(rad(u))*Math.sin(rad(v-y)/2)**2;
    const km = 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1-h));
    return km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString('zh-CN');
  }
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function link(text, href) {
    const a = el('a', text); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
  }
  function directions(route) {
    const params = new URLSearchParams({api:'1', origin:places[route.from].ll.join(','), destination:places[route.to].ll.join(','), travelmode:route.travelmode || 'transit'});
    return 'https://www.google.com/maps/dir/?' + params;
  }
  function focusRoute(route) {
    list.querySelectorAll('.commute-card').forEach(card => card.dataset.active = String(card.dataset.route === route.id));
    list.querySelectorAll('.commute-select').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.route === route.id)));
    if (!map) return;
    if (selectedLine) selectedLine.setStyle({weight:3, opacity:0.55});
    selectedLine = lines.get(route.id);
    selectedLine.setStyle({weight:6, opacity:1}).bringToFront();
    map.closePopup();
    map.fitBounds([places[route.from].ll, places[route.to].ll], {padding:[48,48], maxZoom:15, animate:false});
    const popup = el('div', undefined, 'map-popup');
    popup.append(el('strong', `${places[route.from].name} → ${places[route.to].name}`), el('p', `${route.mode} · ${route.time}`), el('p', route.km ? `铁路约 ${route.km} km` : `直线参考 ${distance(route.from,route.to)} km，实际路线更长`));
    selectedLine.bindPopup(popup).openPopup();
    if (window.matchMedia('(max-width:800px)').matches) container.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  }
  function renderCards() {
    const visible = routes.filter(route => route.views.includes(current));
    document.getElementById('commute-count').textContent = `${visible.length} 段 · 点击定位`;
    list.replaceChildren(...visible.map(route => {
      const card = el('article', undefined, 'commute-card'); card.dataset.route = route.id;
      const select = el('button', undefined, 'commute-select'); select.type = 'button'; select.dataset.route = route.id; select.setAttribute('aria-pressed','false');
      select.append(el('span',route.day,'commute-day'), el('span', `${places[route.from].name} → ${places[route.to].name}`));
      select.addEventListener('click', () => focusRoute(route));
      const facts = el('div', undefined, 'commute-facts'); facts.append(el('strong',route.time), el('span',route.km ? `铁路约 ${route.km} km` : `直线参考 ${distance(route.from,route.to)} km`));
      card.append(select, facts, el('p',route.mode), el('p',route.note));
      const links = el('div', undefined, 'commute-links');
      if (!route.flight) links.append(link('查导航 ↗', directions(route)));
      if (route.source) links.append(link('官方交通说明 ↗', sources[route.source]));
      if (links.childNodes.length) card.append(links);
      return card;
    }));
  }
  function fitRegion() {
    if (!map) return;
    map.closePopup();
    map.fitBounds((views[current].focus || views[current].points).map(id => places[id].ll), {padding:[42,42], maxZoom:15, animate:false});
  }
  function renderMap() {
    if (!map) return;
    layer.clearLayers(); markers.clear(); lines.clear(); selectedLine = null;
    routes.filter(route => route.views.includes(current)).forEach(route => {
      const color = route.pending ? '#a57534' : '#234d70';
      const line = L.polyline([places[route.from].ll, places[route.to].ll], {color,weight:3,opacity:.55,dashArray:route.pending || route.flight ? '7 7' : undefined}).addTo(layer);
      line.on('click', () => focusRoute(route)); lines.set(route.id,line);
    });
    views[current].points.forEach(id => {
      const place = places[id];
      const marker = L.marker(place.ll, {title:place.name, alt:place.name, zIndexOffset:views[current].labels.includes(id) ? 1000 : 0, icon:L.divIcon({className:`trip-pin${place.pending ? ' pending' : ''}`, html:`<span>${place.mark}</span>`,iconSize:[29,29],iconAnchor:[14,14]})});
      marker.on('add', () => marker.getElement().setAttribute('aria-label',place.name));
      marker.addTo(layer);
      const popup = el('div', undefined, 'map-popup');
      popup.append(el('strong',place.name), el('p',place.note), link('在地图中查看 ↗', 'https://www.google.com/maps/search/?' + new URLSearchParams({api:'1',query:place.ll.join(',')})));
      marker.bindPopup(popup);
      const dir = place.labelDir || 'top';
      const offset = place.labelOffset || (dir === 'right' ? [14,0] : dir === 'left' ? [-14,0] : dir === 'bottom' ? [0,14] : [0,-14]);
      marker.bindTooltip(place.name, {permanent:views[current].labels.includes(id),direction:dir,offset,className:'trip-place-label'});
      markers.set(id,marker);
    });
    fitRegion();
  }
  document.querySelectorAll('[data-map-view]').forEach(button => button.addEventListener('click', () => {
    current = button.dataset.mapView;
    document.querySelectorAll('[data-map-view]').forEach(item => item.setAttribute('aria-pressed',String(item === button)));
    document.getElementById('map-view-title').textContent = views[current].title;
    renderCards(); renderMap();
  }));
  document.getElementById('map-reset').addEventListener('click', fitRegion);
  renderCards();
  if (!window.L) {
    container.replaceChildren(el('p','互动地图暂不可用，请使用通勤卡片中的导航链接。','map-help'));
    status.textContent = '地点与通勤数据已保留，查导航可打开路线。';
    return;
  }
  container.replaceChildren();
  map = L.map(container,{scrollWheelZoom:false,attributionControl:true});
  const worldTiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom:18,
    attribution:'Tiles &copy; Esri'
  }).addTo(map);
  const gsiTiles = L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png', {
    minZoom:7,
    maxZoom:18,
    bounds:[[24,122],[46,149]],
    attribution:'<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener noreferrer">地理院タイル</a>'
  }).addTo(map);
  let tileLoaded = false;
  const onLoad = () => { tileLoaded = true; status.textContent = '点击标记看地点，点击路线卡片定位两端；使用 + / − 缩放。'; };
  const onError = () => { if (!tileLoaded) status.textContent = '底图暂未加载；标点与通勤信息仍可用，也可点击「查导航」。'; };
  worldTiles.on('tileload', onLoad); gsiTiles.on('tileload', onLoad);
  worldTiles.on('tileerror', onError); gsiTiles.on('tileerror', onError);
  layer = L.layerGroup().addTo(map);
  L.control.scale({imperial:false,position:'bottomleft'}).addTo(map);
  renderMap();
  if (window.ResizeObserver) new ResizeObserver(() => map.invalidateSize({pan:false})).observe(container);
})();
