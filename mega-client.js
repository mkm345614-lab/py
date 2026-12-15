// 🚀 واجهة الميغا: ٣٠ ميزة + صانع GIF + سبورة جماعية + ثيمات. يتحمّل بعد mega-gif.js.
(() => {
  if (!document.getElementById('bar')) return;
  const css = document.createElement('style');
  css.textContent = `
    #megaBox { width: min(720px, 96vw); max-height: 92vh; text-align: right; padding: 14px 16px; }
    #megaBox .mtabs { display: flex; gap: 6px; flex-wrap: wrap; margin: 8px 0; }
    #megaBox .mtabs button.sel { background: #7f56d9; color: #fff; }
    #megaBox .msec { border-top: 1px solid #344054; padding: 12px 0; }
    #megaBox h4 { margin: 2px 0 8px; }
    #megaBox input, #megaBox select, #megaBox textarea { width: 100%; margin: 3px 0; box-sizing: border-box; }
    #megaBox .mrow { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    #megaBox .mrow > * { flex: 1 1 auto; }
    #megaBox .mrow input { flex: 2 1 120px; }
    #megaMsg { color: #fdb022; min-height: 1.3em; margin: 4px 0; }
    .mgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(138px, 1fr)); gap: 8px; }
    .mtile { display: flex; flex-direction: column; gap: 3px; align-items: center; padding: 12px 8px; border-radius: 14px; cursor: pointer; transition: transform .15s; }
    .mtile:hover { transform: translateY(-3px) scale(1.03); }
    .mtile .mi { font-size: 26px; }
    .mtile small { color: #d0d5dd; font-size: 11px; text-align: center; }
    .optBtn { display: block; width: 100%; margin: 4px 0; text-align: right; }
    .optBtn.right { background: #067647 !important; }
    .optBtn.wrong { background: #b42318 !important; }
    #mgWheelWrap { position: relative; width: 240px; margin: 6px auto; }
    #mgWheelWrap::after { content: '▼'; position: absolute; top: -8px; left: 50%; transform: translateX(-50%); color: #fdb022; font-size: 22px; text-shadow: 0 2px 6px #000; }
    #mgScratchWrap { position: relative; width: min(340px, 100%); height: 150px; margin: 6px auto; border-radius: 14px; overflow: hidden; background: linear-gradient(135deg,#312e81,#831843); }
    #mgScratchUnder { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
    #mgScratchUnder .sym { font-size: 52px; }
    #mgScratchCv { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; cursor: crosshair; }
    #mgReactPad { border-radius: 16px; padding: 26px 10px; text-align: center; font-size: 20px; font-weight: 700; background: #1d2939; cursor: pointer; user-select: none; transition: background .1s; }
    #mgReactPad.wait { background: #b42318; }
    #mgReactPad.go { background: #067647; }
    #mgGifStage { position: relative; width: 100%; aspect-ratio: 3/2; border-radius: 14px; overflow: hidden; background: #000; }
    #mgGifCv, #mgGifDrawCv { position: absolute; inset: 0; width: 100%; height: 100%; }
    #mgGifDrawCv { touch-action: none; }
    #mgBoard { width: 100%; aspect-ratio: 16/9; border-radius: 14px; background: #0b1220; touch-action: none; cursor: crosshair; direction: ltr; }
    .mgSharedPic { display: block; max-width: 320px; width: 100%; border-radius: 12px; margin-top: 4px; }
    .mgChip { display: inline-block; font-size: 11px; border-radius: 999px; padding: 1px 7px; margin-inline-start: 6px; color: #fff; vertical-align: middle; }
    .mgTimerBar { height: 8px; background: #344054; border-radius: 99px; overflow: hidden; margin: 4px 0; }
    .mgTimerBar > div { height: 100%; background: linear-gradient(90deg,#f59e0b,#ef4444); transition: width .2s linear; }
    .mgBadge { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; width: 86px; padding: 8px 4px; border-radius: 12px; background: #1d2939; font-size: 11px; }
    .mgBadge.locked { opacity: .38; filter: grayscale(1); }
    .mgBadge .bi { font-size: 22px; }
    .mgXpWrap { height: 14px; background: #1d2939; border-radius: 99px; overflow: hidden; margin: 6px 0; }
    .mgXpBar { height: 100%; background: linear-gradient(90deg,#7f56d9,#f472b6,#fdb022); transition: width .5s; }
    .mgPad { width: 58px; height: 58px; font-size: 22px; border-radius: 14px; }
    .mgStep { width: 30px; height: 30px; padding: 0; font-size: 12px; }
    .mgStep.on { background: #f59e0b !important; color: #000; }
    .mgSw { width: 26px; height: 26px !important; border-radius: 50%; padding: 0; flex: none !important; }
    .mgSw.sel { outline: 3px solid #fff; }
    .mgStory { display: inline-block; border: 2px solid; border-radius: 999px; padding: 3px 10px; margin: 3px; font-size: 13px; }
    .mgListItem { display: flex; gap: 8px; align-items: center; padding: 7px 10px; border: 1px solid #344054; border-radius: 12px; margin: 5px 0; }
    .mgListItem .grow { flex: 1; overflow-wrap: anywhere; }
    #megaBox canvas { max-width: 100%; }
    @keyframes mgSpinSlow { to { transform: rotate(360deg); } }
    html[data-mgt='sunset'] #megaBox { border-color: #fb923c; box-shadow: 0 0 34px #fb923c44; }
    html[data-mgt='forest'] #megaBox { border-color: #4ade80; box-shadow: 0 0 34px #22c55e44; }
    html[data-mgt='candy'] #megaBox { border-color: #f472b6; box-shadow: 0 0 34px #ec489944; }
    html[data-mgt='sunset'] #bonusBtn, html[data-mgt='sunset'] #megaBtn { background: #9a3412; }
    #room.mgBgOcean { background: linear-gradient(160deg,#082f49,#0e7490 55%,#155e75) !important; background-size: 200% 200% !important; animation: mgBgMove 14s ease infinite !important; }
    #room.mgBgSunset { background: linear-gradient(160deg,#312e81,#9a3412 55%,#be185d) !important; background-size: 200% 200% !important; animation: mgBgMove 16s ease infinite !important; }
    #room.mgBgStars { background: radial-gradient(circle at 20% 30%, #312e81 0, #020617 45%), radial-gradient(circle at 80% 70%, #4a044e 0, #020617 50%), #020617 !important; background-size: 160% 160% !important; animation: mgBgMove 20s ease infinite !important; }
    #room.mgBgCandy { background: linear-gradient(135deg,#831843,#7f1d1d 50%,#713f12) !important; background-size: 200% 200% !important; animation: mgBgMove 12s ease infinite !important; }
    @keyframes mgBgMove { 0%,100% { background-position: 0% 0%; } 50% { background-position: 100% 100%; } }
    .log .pic { border-radius: 12px; }`;
  document.head.append(css);

  const $g = id => document.getElementById(id);
  const say = t => { const m = $g('mgMsg'); if (m) m.textContent = t; };
  const call = async (path, body) => { try { return await api('/api/mega/' + path, body || {}); } catch (e) { say(e.message); toast(e.message); return null; } };
  const fmtLeft = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  // ----- زر + صندوق -----
  const barBtn = el('button', '🚀 ميزات+', $('bar'), 'alt');
  barBtn.id = 'megaBtn';
  el('h4', '🚀 ميزات الميغا', $('settings'));
  el('button', 'افتح ميزات الميغا', $('settings'), 'alt');
  $('settings').lastElementChild.onclick = () => openBox();

  const box = el('dialog', '', document.body); box.id = 'megaBox';
  box.innerHTML = `
    <div class="row"><h3>🚀 ميزات الميغا</h3><button type="button" id="mgClose" class="fit alt">✖</button></div>
    <p id="mgMsg"></p>
    <div class="mtabs" id="mgTabs">
      <button type="button" data-tab="home" class="sel">🏠 الكل</button>
      <button type="button" data-tab="games">🎮 ألعاب وحظ</button>
      <button type="button" data-tab="gif">🎬 صانع GIF</button>
      <button type="button" data-tab="draw">🎨 رسم وتصميم</button>
      <button type="button" data-tab="me">🏆 حسابي</button>
      <button type="button" data-tab="tools">🧰 أدوات</button>
    </div>

    <div data-pane="home">
      <div class="msec"><h4>👋 أهلاً <span id="mgHello"></span> — اختار ميزة</h4>
        <p id="mgHomeStats"></p>
        <div id="mgStoriesRow"></div>
        <div class="mgrid" id="mgTiles"></div>
      </div>
    </div>

    <div data-pane="games" hidden>
      <div class="msec"><h4>🎡 عجلة الحظ (10 🪙)</h4>
        <div id="mgWheelWrap"><canvas id="mgWheel" width="240" height="240"></canvas></div>
        <div class="mrow"><button type="button" id="mgSpinBtn">لف العجلة 🎡</button><span id="mgSpinOut"></span></div>
      </div>
      <div class="msec"><h4>🎫 بطاقة الخدش (15 🪙)</h4>
        <div id="mgScratchWrap"><div id="mgScratchUnder"><span class="sym" id="mgScrSym">❓</span><span id="mgScrPrize"></span></div><canvas id="mgScratchCv" width="340" height="150"></canvas></div>
        <div class="mrow"><button type="button" id="mgScratchBtn">اشترِ بطاقة (15 🪙)</button><span id="mgScratchOut"></span></div>
      </div>
      <div class="msec"><h4>⚔️ نزالات: نرد وحجر ورقة مقص</h4>
        <div class="mrow"><select id="mgDuelTo"></select><input id="mgDuelAmt" type="number" value="20" min="5" max="500"></div>
        <div class="mrow" id="mgDuelKinds">
          <button type="button" id="mgDuelKindDice" class="sel">🎲 نرد</button>
          <button type="button" id="mgDuelKindRps">✊✋✌️ حجر ورقة مقص</button>
        </div>
        <div class="mrow" id="mgDuelMoves" hidden>
          <button type="button" data-move="rock">✊ حجر</button><button type="button" data-move="paper">✋ ورقة</button><button type="button" data-move="scissors">✌️ مقص</button>
        </div>
        <div class="mrow"><button type="button" id="mgDuelSend">تحدَّى!</button><span id="mgDuelState"></span></div>
        <div id="mgDuelIn"></div>
      </div>
      <div class="msec"><h4>🧠 مسابقات الغرفة (25 🪙 لأول صح)</h4>
        <div class="mrow"><button type="button" id="mgQuizStart">بدء مسابقة ❓</button><button type="button" id="mgQuizProverb">أكمل المثل 💭</button></div>
        <div id="mgQuizBox" hidden>
          <p id="mgQuizQ"></p>
          <div class="mgTimerBar"><div id="mgQuizTimer"></div></div>
          <div id="mgQuizOpts"></div>
        </div>
        <p id="mgQuizCd"></p>
      </div>
      <div class="msec"><h4>🔤 سلسلة الكلمات</h4>
        <p id="mgChainLine">ما في سلسلة جارية — ابدأ وحدة بكلمة عربية</p>
        <div class="mrow"><input id="mgChainInp" maxlength="30" placeholder="كلمة عربية..."><button type="button" id="mgChainStart">ابدأ 🔤</button><button type="button" id="mgChainSend">أرسل ✅</button></div>
      </div>
      <div class="msec"><h4>🕵️ ارسم وخمن (35 🪙)</h4>
        <p id="mgDGLine">ارسم الكلمة بالسبورة (تبويب 🎨) والباقي يخمن هون</p>
        <p id="mgDGWord"></p>
        <div class="mrow"><input id="mgDGInp" maxlength="40" placeholder="تخمينك..."><button type="button" id="mgDGGuess">خمّن 🕵️</button><button type="button" id="mgDGEnd" hidden>إنهاء الجولة</button></div>
        <div class="mrow"><button type="button" id="mgDGStart">ابدأ جولة رسم 🎨</button></div>
      </div>
      <div class="msec"><h4>⚡ لعبة رد الفعل</h4>
        <div id="mgReactPad">اضغط للبدء… بلّش لما يصير أخضر!</div>
        <p id="mgReactOut"></p>
      </div>
      <div class="msec"><h4>🔨 مزاد التأثيرات</h4>
        <div id="mgAucBox"><p>ما في مزاد جاري</p></div>
        <div class="mrow"><select id="mgAucFx"></select><input id="mgAucPrice" type="number" value="100" min="10" max="5000" placeholder="سعر البداية 🪙"><button type="button" id="mgAucStart">اعرض بالمزاد 🔨</button></div>
      </div>
    </div>

    <div data-pane="gif" hidden>
      <div class="msec"><h4>🎬 استوديو صناعة GIF</h4>
        <div class="mrow"><select id="mgGifTpl"></select>
          <select id="mgGifFps"><option value="6">6 إطار/ث</option><option value="8" selected>8 إطار/ث</option><option value="12">12 إطار/ث</option></select>
          <select id="mgGifDur"><option value="2">ثانيتين</option><option value="3" selected>3 ثواني</option><option value="4">4 ثواني</option></select>
          <select id="mgGifW"><option value="240">عرض 240</option><option value="320" selected>عرض 320</option></select>
        </div>
        <div id="mgGifStage"><canvas id="mgGifCv" width="480" height="320"></canvas><canvas id="mgGifDrawCv" width="480" height="320"></canvas></div>
        <input id="mgGifText" maxlength="40" placeholder="نص يتحرك مع الصورة (اختياري)...">
        <div class="mrow" id="mgGifStamps"></div>
        <div class="mrow">
          <button type="button" id="mgGifDrawToggle">✏️ ارسم فوق الصورة</button>
          <button type="button" id="mgGifClearDraw">مسح الرسم</button>
          <button type="button" id="mgGifClearStamps">مسح الستيكرات</button>
        </div>
        <div class="mrow"><button type="button" id="mgGifRec">🔴 سجّل واصنع GIF</button><span id="mgGifStatus"></span></div>
        <img id="mgGifPrev" alt="GIF جاهز" style="display:none;max-width:100%;border-radius:14px">
        <div class="mrow">
          <a id="mgGifDownload" href="#" download="swalif.gif" hidden><button type="button">⬇️ تنزيل الـ GIF</button></a>
          <input id="mgGifCap" maxlength="80" placeholder="تعليق (اختياري)...">
          <button type="button" id="mgGifSend" hidden>📤 أرسل للغرفة</button>
        </div>
      </div>
    </div>

    <div data-pane="draw" hidden>
      <div class="msec"><h4>🎨 السبورة الجماعية (ارسموا مع بعض)</h4>
        <canvas id="mgBoard" width="640" height="360"></canvas>
        <div class="mrow">
          <input id="mgBdColor" type="color" value="#ffffff" style="width:52px;flex:none">
          <span id="mgBdSwatches" class="mrow" style="flex:1"></span>
          <input id="mgBdSize" type="range" min="1" max="14" value="4" style="width:120px;flex:none">
          <button type="button" id="mgBdClear">مسح 🧹</button>
          <button type="button" id="mgBdSnap">📸 صوّر وأرسل</button>
        </div>
        <p><small>🎨 جولة «ارسم وخمن» بتستعمل نفس السبورة — الكلمة بتوصلك إنت بس لما تبدأها من تبويب الألعاب.</small></p>
      </div>
      <div class="msec"><h4>🖼️ صانع الميمات</h4>
        <canvas id="mgMemeCv" width="600" height="450" style="border-radius:14px;background:#111"></canvas>
        <div class="mrow"><select id="mgMemeBg"></select><input id="mgMemeFile" type="file" accept="image/*" style="flex:1"></div>
        <input id="mgMemeTop" maxlength="40" placeholder="النص اللي فوق...">
        <input id="mgMemeBot" maxlength="40" placeholder="النص اللي تحت...">
        <div class="mrow"><input id="mgMemeFont" type="range" min="24" max="72" value="44"><button type="button" id="mgMemeDl">⬇️ تنزيل</button><button type="button" id="mgMemeSend">📤 أرسل للغرفة</button></div>
      </div>
      <div class="msec"><h4>🏷️ صانع الملصقات</h4>
        <canvas id="mgStickCv" width="256" height="256" style="border-radius:14px;background:repeating-conic-gradient(#1d2939 0 25%, #101828 0 50%) 0 0/24px 24px"></canvas>
        <input id="mgStickTxt" maxlength="12" value="🔥" placeholder="إيموجي أو كلمة قصيرة...">
        <div class="mrow"><label><input type="checkbox" id="mgStickStroke" checked style="width:auto"> إطار أبيض</label><button type="button" id="mgStickDl">⬇️ تنزيل</button><button type="button" id="mgStickSend">📤 أرسل للغرفة</button></div>
      </div>
    </div>

    <div data-pane="me" hidden>
      <div class="msec"><h4>📈 مستواي</h4>
        <p id="mgXpLine"></p>
        <div class="mgXpWrap"><div class="mgXpBar" id="mgXpBar"></div></div>
        <div class="mrow"><button type="button" id="mgClaimBtn" hidden>🎁 خذ مكافأة الترقية</button><span id="mgCdLine"></span></div>
      </div>
      <div class="msec"><h4>🏅 أوسمتي</h4><div id="mgBadges" class="mrow" style="align-items:stretch"></div><p id="mgActsLine"></p></div>
      <div class="msec"><h4>🪪 بطاقة البروفايل</h4>
        <input id="mgPfTitle" maxlength="20" placeholder="لقبك (مثال: الأسطورة)...">
        <input id="mgPfBio" maxlength="90" placeholder="نبذة قصيرة...">
        <div class="mrow" id="mgPfColors"></div>
        <div class="mrow"><button type="button" id="mgPfSave">💾 احفظ البروفايل</button><span id="mgPfPrev"></span></div>
      </div>
      <div class="msec"><h4>⏳ قصتي (24 ساعة)</h4>
        <input id="mgStoryTxt" maxlength="60" placeholder="شو قصتك اليوم؟...">
        <div class="mrow" id="mgStoryColors"></div>
        <div class="mrow"><button type="button" id="mgStoryBtn">📸 انشر القصة</button></div>
        <div id="mgMyStories"></div>
      </div>
      <div class="msec"><h4>🔖 رسائلي المحفوظة</h4><div id="mgSavedList"></div></div>
      <div class="msec"><h4>❓ اسألني</h4>
        <div class="mrow"><select id="mgAmaTo"></select><input id="mgAmaTxt" maxlength="200" placeholder="اسأل سؤالك..."><button type="button" id="mgAmaAsk">اسأل ❓</button></div>
        <h4>📥 أسئلة وصلتني</h4><div id="mgAmaMine"></div>
        <h4>📤 أسئلتي</h4><div id="mgAmaAsked"></div>
      </div>
      <div class="msec"><h4>📊 إحصائيات الغرفة</h4><p id="mgRoomStats"></p>
        <h4>💡 صندوق الاقتراحات</h4>
        <div class="mrow"><input id="mgSugTxt" maxlength="140" placeholder="عندك فكرة؟ اقترحها..."><button type="button" id="mgSugBtn">اقترح 💡</button></div>
        <div id="mgSugList"></div>
      </div>
      <div class="msec" id="mgCdBox" hidden><h4>⏲️ عدّاد حدث بالغرفة (لصاحبها/الأدمن)</h4>
        <div class="mrow"><input id="mgCdName" maxlength="40" placeholder="اسم الحدث..."><input id="mgCdMins" type="number" value="5" min="1" max="180" style="width:90px;flex:none"><button type="button" id="mgCdBtn">ابدأ ⏲️</button></div>
        <p id="mgCountLine"></p>
      </div>
    </div>

    <div data-pane="tools" hidden>
      <div class="msec"><h4>👑 لوحة المتصدرين</h4>
        <select id="mgTopSel"><option value="coins">🪙 الأغنى</option><option value="xp">⭐ الأعلى مستوى</option><option value="msgs">💬 الأكثر رسائل</option><option value="games">🎮 الأكثر ألعاب</option><option value="quizWins">🏆 أبطال التحدي</option></select>
        <div id="mgTopList"></div>
      </div>
      <div class="msec"><h4>🔍 بحث بالمحادثة</h4>
        <div class="mrow"><input id="mgSearchInp" maxlength="30" placeholder="كلمة للبحث بالرسائل الحالية..."><button type="button" id="mgSearchBtn">ابحث 🔍</button></div>
        <div id="mgSearchOut"></div>
      </div>
      <div class="msec"><h4>🌐 قاموس مصغر (ترجمة فورية)</h4>
        <div class="mrow"><button type="button" id="mgDictDir">EN ← عربي</button><input id="mgDictInp" maxlength="60" placeholder="اكتب كلمة أو جملة قصيرة..."><button type="button" id="mgDictBtn">ترجم 🌐</button></div>
        <p id="mgDictOut"></p>
      </div>
      <div class="msec"><h4>😊 لوحة التعابير الجاهزة</h4><div id="mgEmotes" class="mrow"></div></div>
      <div class="msec"><h4>🥁 صانع البيتات</h4>
        <div id="mgBeatPads" class="mrow"></div>
        <div id="mgBeatGrid"></div>
        <div class="mrow"><button type="button" id="mgBeatPlay">▶️ شغّل</button><button type="button" id="mgBeatStop">⏹️ وقّف</button><button type="button" id="mgBeatCopy">📋 نسخ النمط</button></div>
      </div>
      <div class="msec"><h4>🧠 ملخص المحادثة + تنبيهات</h4>
        <div class="mrow"><button type="button" id="mgSummaryBtn">لخّص الشات 📋</button><button type="button" id="mgNotifBtn">🔔 فعّل إشعارات المتصفح</button><button type="button" id="mgMentionBtn">تنبيه الذكر: شغال</button></div>
        <pre id="mgSummaryOut" style="white-space:pre-wrap"></pre>
      </div>
      <div class="msec"><h4>🎭 ثيمات وخلفية الغرفة</h4>
        <p>ثيم الميغا:</p>
        <div class="mrow" id="mgThemeRow">
          <button type="button" data-theme="">🌌 منتصف الليل</button><button type="button" data-theme="sunset">🌅 غروب</button><button type="button" data-theme="forest">🌲 غابة</button><button type="button" data-theme="candy">🍭 حلوى</button>
        </div>
        <p>خلفية الغرفة المتحركة:</p>
        <div class="mrow" id="mgBgRow">
          <button type="button" data-bg="">بدون</button><button type="button" data-bg="mgBgOcean">🌊 محيط</button><button type="button" data-bg="mgBgSunset">🌅 غروب</button><button type="button" data-bg="mgBgStars">✨ نجوم</button><button type="button" data-bg="mgBgCandy">🍭 حلوى</button>
        </div>
      </div>
    </div>`;
  $g('mgClose').onclick = () => box.close();

  // ----- الأقسام والبلاطات -----
  let ME = null, curTab = 'home';
  const TILES = [
    ['🎡', 'عجلة الحظ', 'games'], ['🎫', 'بطاقة الخدش', 'games'], ['⚔️', 'المبارزات', 'games'],
    ['🧠', 'المسابقات', 'games'], ['🔤', 'سلسلة الكلمات', 'games'], ['🕵️', 'ارسم وخمن', 'games'],
    ['⚡', 'رد الفعل', 'games'], ['🔨', 'المزاد', 'games'], ['🎬', 'صانع GIF', 'gif'],
    ['🖼️', 'صانع الميمات', 'draw'], ['🏷️', 'صانع الملصقات', 'draw'], ['🎨', 'السبورة', 'draw'],
    ['📈', 'مستواي', 'me'], ['🏅', 'أوسمتي', 'me'], ['🪪', 'البروفايل', 'me'],
    ['⏳', 'القصص', 'me'], ['🔖', 'المحفوظة', 'me'], ['❓', 'اسألني', 'me'],
    ['💡', 'الاقتراحات', 'me'], ['⏲️', 'عدّاد حدث', 'me'], ['📊', 'إحصائيات الغرفة', 'me'],
    ['👑', 'المتصدرون', 'tools'], ['🔍', 'بحث الشات', 'tools'], ['🌐', 'القاموس', 'tools'],
    ['😊', 'التعابير', 'tools'], ['🥁', 'البيتات', 'tools'], ['📋', 'ملخص الشات', 'tools'],
    ['🔔', 'تنبيه الذكر', 'tools'], ['🎭', 'ثيمات', 'tools'], ['🎞️', 'كل الميغا', 'home'],
  ];
  $g('mgTiles').innerHTML = TILES.map(([i, t, tab]) => `<button type="button" class="mtile alt" data-go="${tab}"><span class="mi">${i}</span>${t}<small>${tab === 'games' ? 'ألعاب وحظ' : tab === 'gif' ? 'اصنع GIF متحرك' : tab === 'draw' ? 'رسم وتصميم' : tab === 'me' ? 'حسابك' : 'أدوات'}</small></button>`).join('');
  function showTab(name) {
    curTab = name;
    box.querySelectorAll('#mgTabs button').forEach(b => b.classList.toggle('sel', b.dataset.tab === name));
    box.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== name; });
    if (name === 'draw') drawMeme();
    if (name === 'tools') loadTop();
  }
  box.querySelectorAll('#mgTabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
  $g('mgTiles').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) showTab(b.dataset.go); });
  function openBox() { say(''); if (!box.open) box.showModal(); loadMe(); }
  barBtn.onclick = openBox;

  // ----- عجلة الحظ -----
  const WHEEL = [[0, '#ef4444'], [5, '#f59e0b'], [10, '#10b981'], [15, '#3b82f6'], [25, '#8b5cf6'], [50, '#ec4899'], [100, '#eab308'], [500, '#f43f5e']];
  let wheelRot = 0, wheelAnim = null;
  function drawWheel(rot) {
    const cv = $g('mgWheel'), c = cv.getContext('2d'), R = 118, cx = 120, cy = 120;
    c.clearRect(0, 0, 240, 240);
    c.save(); c.translate(cx, cy); c.rotate(rot * Math.PI / 180);
    WHEEL.forEach(([v, col], i) => {
      const a0 = i * Math.PI / 4 - Math.PI / 2, a1 = a0 + Math.PI / 4;
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath(); c.fill();
      c.save(); c.rotate(a0 + Math.PI / 8); c.fillStyle = '#fff'; c.font = 'bold 17px sans-serif'; c.textAlign = 'right';
      c.fillText(v + ' 🪙', R - 12, 6); c.restore();
    });
    c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 20, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#7f56d9'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillText('لف', cx, cy + 5);
  }
  drawWheel(0);
  $g('mgSpinBtn').onclick = async () => {
    const btn = $g('mgSpinBtn'); btn.disabled = true;
    const r = await call('spin', {});
    if (!r) { btn.disabled = false; loadMe(); return; }
    const center = r.idx * 45 + 22.5;
    const target = wheelRot + 1800 + (360 - (center + rndJitter())) % 360;
    const t0 = performance.now(), dur = 3200, from = wheelRot;
    cancelAnimationFrame(wheelAnim);
    const stepFn = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      wheelRot = from + (target - from) * e;
      drawWheel(wheelRot % 360);
      if (p < 1) wheelAnim = requestAnimationFrame(stepFn);
      else { $g('mgSpinOut').textContent = r.prize > 0 ? '🎉 ربحت ' + r.prize + ' 🪙' : '😅 صفر هالمرة — جرّب بعد شوي'; chime(r.prize > 0 ? 990 : 330, 0.25); btn.disabled = false; loadMe(); }
    };
    wheelAnim = requestAnimationFrame(stepFn);
  };
  const rndJitter = () => (Math.random() - 0.5) * 30;

  // ----- بطاقة الخدش -----
  let scratchDone = false;
  function resetScratchCover() {
    const cv = $g('mgScratchCv'), c = cv.getContext('2d');
    c.globalCompositeOperation = 'source-over';
    const g = c.createLinearGradient(0, 0, 340, 150);
    g.addColorStop(0, '#64748b'); g.addColorStop(0.5, '#94a3b8'); g.addColorStop(1, '#64748b');
    c.fillStyle = g; c.fillRect(0, 0, 340, 150);
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center';
    c.fillText('🎫 خدش هون 🎫', 170, 80);
    scratchDone = false;
  }
  resetScratchCover();
  let scratching = false;
  const scratchPos = e => { const r = $g('mgScratchCv').getBoundingClientRect(); return [(e.clientX - r.left) * 340 / r.width, (e.clientY - r.top) * 150 / r.height]; };
  $g('mgScratchCv').addEventListener('pointerdown', e => { scratching = true; scratchMove(e); });
  $g('mgScratchCv').addEventListener('pointermove', e => { if (scratching) scratchMove(e); });
  addEventListener('pointerup', () => {
    if (!scratching) return; scratching = false;
    if (scratchDone) return;
    const cv = $g('mgScratchCv'), c = cv.getContext('2d');
    const d = c.getImageData(0, 0, 340, 150).data;
    let clear = 0, total = 0;
    for (let i = 3; i < d.length; i += 16) { total++; if (d[i] < 40) clear++; }
    if (total && clear / total > 0.45) {
      scratchDone = true;
      c.globalCompositeOperation = 'destination-out'; c.fillRect(0, 0, 340, 150);
      const prize = +($g('mgScrPrize').dataset.prize || 0);
      $g('mgScratchOut').textContent = prize > 0 ? '🎉 كشطت وربحت ' + prize + ' 🪙' : '🍋 حظ أوفر المرة الجاي';
      chime(prize > 0 ? 990 : 330, 0.25);
    }
  });
  function scratchMove(e) {
    const cv = $g('mgScratchCv'), c = cv.getContext('2d');
    const [x, y] = scratchPos(e);
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(x, y, 16, 0, Math.PI * 2); c.fill();
  }
  $g('mgScratchBtn').onclick = async () => {
    const r = await call('scratch', {});
    if (!r) { loadMe(); return; }
    $g('mgScrSym').textContent = r.symbol;
    $g('mgScrPrize').dataset.prize = r.prize;
    $g('mgScrPrize').textContent = r.prize > 0 ? 'ربحت ' + r.prize + ' 🪙' : 'خربانة البطاقة';
    $g('mgScratchOut').textContent = 'خدش الغطاء لترى نتيجتك 🪙';
    resetScratchCover();
    loadMe();
  };

  // ----- المبارزات -----
  let duelKind = 'dice', duelMove = 'rock', incomingDuel = null;
  const setKind = k => {
    duelKind = k;
    $g('mgDuelKindDice').classList.toggle('sel', k === 'dice');
    $g('mgDuelKindRps').classList.toggle('sel', k === 'rps');
    $g('mgDuelMoves').hidden = k !== 'rps';
  };
  $g('mgDuelKindDice').onclick = () => setKind('dice');
  $g('mgDuelKindRps').onclick = () => setKind('rps');
  $g('mgDuelMoves').addEventListener('click', e => { const b = e.target.closest('[data-move]'); if (b) { duelMove = b.dataset.move; [...$g('mgDuelMoves').children].forEach(x => x.classList.toggle('sel', x === b)); } });
  $g('mgDuelSend').onclick = async () => {
    const body = { to: $g('mgDuelTo').value, kind: duelKind, amount: +$g('mgDuelAmt').value };
    if (duelKind === 'rps') body.move = duelMove;
    const r = await call('duel-send', body);
    if (r) { $g('mgDuelState').textContent = '⚔️ التحدي انبعت! مستني الرد (دقيقة)...'; loadMe(); }
  };
  function renderDuelIn() {
    const host = $g('mgDuelIn');
    const list = ME?.duelsForMe || (incomingDuel ? [incomingDuel] : []);
    if (!list.length) { host.innerHTML = ''; return; }
    host.innerHTML = list.map(d => `
      <div class="mgListItem"><span class="grow">⚔️ <b>${d.fromName}</b> تحداك بـ ${d.kind === 'rps' ? '✊✋✌️ حجر ورقة مقص' : '🎲 النرد'} على <b>${d.amount} 🪙</b></span>
      ${d.kind === 'rps' ? `<button type="button" class="mgDuelResp" data-r="rock">✊</button><button type="button" class="mgDuelResp" data-r="paper">✋</button><button type="button" class="mgDuelResp" data-r="scissors">✌️</button>` : `<button type="button" class="mgDuelResp" data-r="go">اقبل ✅</button>`}
      <button type="button" class="mgDuelRej alt" data-id="${d.id}">رفض ✖</button></div>`).join('');
    host.querySelectorAll('.mgDuelResp').forEach(b => b.onclick = async () => {
      const body = { id: list[0].id, accept: true };
      if (list[0].kind === 'rps') body.move = b.dataset.r;
      const r = await call('duel-respond', body);
      incomingDuel = null;
      if (r?.text) toast('⚔️ ' + r.text);
      loadMe();
    });
    host.querySelectorAll('.mgDuelRej').forEach(b => b.onclick = async () => { await call('duel-respond', { id: b.dataset.id, accept: false }); incomingDuel = null; loadMe(); });
  }

  // ----- المسابقات -----
  let quizState = null, quizEndsAt = 0;
  function renderQuiz(q) {
    quizState = q; quizEndsAt = q?.endsAt || 0;
    const bx = $g('mgQuizBox');
    if (!q) { bx.hidden = true; return; }
    bx.hidden = false;
    $g('mgQuizQ').textContent = (q.type === 'proverb' ? '💭 أكمل المثل: ' : '❓ ') + q.q + '  — من ' + q.by;
    const opts = $g('mgQuizOpts'); opts.innerHTML = '';
    q.opts.forEach((o, i) => {
      const b = el('button', o, opts, 'optBtn alt'); b.type = 'button';
      b.onclick = async () => {
        const r = await call('quiz-answer', { i });
        if (r?.ok) { b.classList.add('right'); say('🎉 صح! +25 🪙'); }
        else if (r) { b.classList.add('wrong'); b.disabled = true; }
      };
    });
  }
  function endQuizUI(m) {
    const opts = $g('mgQuizOpts');
    if (m.ansIdx != null && opts.children[m.ansIdx]) opts.children[m.ansIdx].classList.add('right');
    [...opts.children].forEach(b => b.disabled = true);
    $g('mgQuizQ').textContent = m.ok ? '🎉 ' + (m.winner === me?.name ? 'إنت جاوبت صح وربحت 25 🪙' : 'جاوب ' + m.winner + ' صح!') : '⏰ خلص الوقت!';
    quizState = null;
  }
  $g('mgQuizStart').onclick = async () => { if (await call('quiz-start', { type: 'quiz' })) loadMe(); };
  $g('mgQuizProverb').onclick = async () => { if (await call('quiz-start', { type: 'proverb' })) loadMe(); };

  // ----- سلسلة الكلمات -----
  function renderChain(c) {
    const line = $g('mgChainLine');
    if (!c) { line.textContent = 'ما في سلسلة جارية — ابدأ وحدة بكلمة عربية'; return; }
    const scores = Object.entries(c.scores || {}).map(([k, n]) => (ME?.room?.members?.find(x => x.key === k)?.name || 'لاعب') + ': ' + n).join(' • ');
    line.textContent = '🔤 آخر كلمة: «' + c.lastWord + '» — الجاي لازم بحرف «' + c.letter + '» (' + c.turns + ' كلمة، باقي ' + fmtLeft(c.endsAt - Date.now()) + ')' + (scores ? ' | ' + scores : '');
  }
  $g('mgChainStart').onclick = async () => { const r = await call('chain-start', { word: $g('mgChainInp').value }); if (r) { $g('mgChainInp').value = ''; loadMe(); } };
  $g('mgChainSend').onclick = async () => {
    const r = await call('chain-word', { word: $g('mgChainInp').value });
    if (r) { $g('mgChainInp').value = ''; say('✅ صح! الحرف الجاي: ' + r.letter + ' (+' + r.reward + ' 🪙)'); loadMe(); }
  };

  // ----- ارسم وخمن -----
  let myDGWord = '';
  function renderDG() {
    const dg = ME?.room?.dg;
    const line = $g('mgDGLine');
    if (dg) line.textContent = '🎨 الجولة جارية — الرسام: ' + dg.drawer + ' (باقي ' + fmtLeft(dg.endsAt - Date.now()) + ')';
    else line.textContent = 'ما في جولة رسم — ابدأ وحدة وارسم الكلمة بالسبورة 🎨';
    $g('mgDGEnd').hidden = !(dg && dg.drawer === me?.name);
    $g('mgDGWord').textContent = myDGWord ? '🤫 كلمتك (إنت الرسام): «' + myDGWord + '» — ارسمها بالسبورة بتبويب 🎨' : '';
  }
  $g('mgDGStart').onclick = async () => { if (await call('dg-start', {})) loadMe(); };
  $g('mgDGGuess').onclick = async () => {
    const r = await call('dg-guess', { word: $g('mgDGInp').value });
    if (r?.ok) { $g('mgDGInp').value = ''; say('🎉 صح! +35 🪙'); }
    else if (r) { $g('mgDGInp').value = ''; say('❌ مش هي… المحاولة ' + (r.tries || '')); }
    loadMe();
  };
  $g('mgDGEnd').onclick = async () => { if (await call('dg-end', {})) { myDGWord = ''; loadMe(); } };

  // ----- رد الفعل -----
  let reactState = 'idle', reactPerf = 0;
  const reactPad = $g('mgReactPad');
  reactPad.onclick = async () => {
    if (reactState === 'idle') {
      const r = await call('react-start', {});
      if (!r) { loadMe(); return; }
      reactState = 'waiting';
      reactPad.className = 'wait'; reactPad.textContent = '🔴 استنى الأخضر…';
      $g('mgReactOut').textContent = '';
    } else if (reactState === 'go') {
      const delta = Math.round(performance.now() - reactPerf);
      reactState = 'idle'; reactPad.className = ''; reactPad.textContent = 'اضغط للبدء… بلّش لما يصير أخضر!';
      const r = await call('react-hit', { delta });
      if (r) $g('mgReactOut').textContent = '⚡ رد فعلك: ' + r.ms + 'ms — ربحت ' + r.reward + ' 🪙';
      loadMe();
    } else if (reactState === 'waiting') {
      reactState = 'idle'; reactPad.className = ''; reactPad.textContent = 'اضغط للبدء… بلّش لما يصير أخضر!';
      $g('mgReactOut').textContent = '😅 سابقت الأوان! استنى الأخضر';
      await call('react-hit', { delta: 0 }).catch(() => {});
    }
  };

  // ----- المزاد -----
  function renderAuction() {
    const bx = $g('mgAucBox');
    const a = ME?.room?.auction;
    if (!a) { bx.innerHTML = '<p>ما في مزاد جاري — اعرض تأثير عندك تحت 👇</p>'; return; }
    const mine = a.sellerName === me?.name;
    bx.innerHTML = `<b>🔨 «${a.fx}»</b> — البائع: ${a.sellerName} • البداية: ${a.price} 🪙<br>
      أعلى مزايدة: <b>${a.bid || a.price} 🪙</b> ${a.bidderName ? 'من ' + a.bidderName : '(لسا ما في)'} • باقي <span id="mgAucLeft">${fmtLeft(a.endsAt - Date.now())}</span>
      <div class="mrow"><input id="mgAucBidInp" type="number" placeholder="مزايدتك 🪙"><button type="button" id="mgAucBidBtn">زايد 🔨</button>
      ${mine && !a.bidderName ? '<button type="button" id="mgAucCancel" class="alt">إلغاء المزاد</button>' : ''}</div>`;
    const bidBtn = $g('mgAucBidBtn');
    if (bidBtn) bidBtn.onclick = async () => {
      const r = await call('auction-bid', { id: a.id, amount: +$g('mgAucBidInp').value });
      if (r) { say('🔨 مزايدتك انحطت: ' + r.bid + ' 🪙'); loadMe(); }
    };
    const cancel = $g('mgAucCancel');
    if (cancel) cancel.onclick = async () => { if (await call('auction-cancel', { id: a.id })) loadMe(); };
  }
  $g('mgAucStart').onclick = async () => {
    const fx = $g('mgAucFx').value;
    if (!fx) return toast('ما عندك تأثيرات للبيع');
    if (await call('auction-start', { fx, price: +$g('mgAucPrice').value })) loadMe();
  };

  // ----- 🎬 استوديو GIF -----
  const gifCv = $g('mgGifCv'), gifCtx = gifCv.getContext('2d');
  const gifDrawCv = $g('mgGifDrawCv'), gifDrawCtx = gifDrawCv.getContext('2d');
  const TPLABELS = { hearts: 'قلوب 💖', snow: 'ثلج ❄️', fireworks: 'ألعاب نارية 🎆', matrix: 'ماتريكس 🟩', confetti: 'كونفيتي 🎊', galaxy: 'مجرة 🌌', ocean: 'محيط 🌊', rainbow: 'قوس قزح 🌈', emojiPop: 'إيموجي نطاط 🚀' };
  if (window.MegaGIF) Object.keys(window.MegaGIF.TEMPLATES).forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = TPLABELS[k] || k; $g('mgGifTpl').append(o); });
  const STAMP_EMS = ['🔥', '💖', '⭐', '🚀', '👑', '😎', '🎉', '💎'];
  let stamps = [];
  STAMP_EMS.forEach(e => { const b = el('button', e, $g('mgGifStamps'), 'alt'); b.type = 'button'; b.onclick = () => stamps.push({ e, x: 0.15 + Math.random() * 0.7, y: 0.2 + Math.random() * 0.6, ph: Math.random() * 6 }); });
  $g('mgGifClearStamps').onclick = () => { stamps = []; };
  $g('mgGifClearDraw').onclick = () => gifDrawCtx.clearRect(0, 0, 480, 320);
  let gifDrawMode = false;
  $g('mgGifDrawToggle').onclick = () => { gifDrawMode = !gifDrawMode; gifDrawCv.style.pointerEvents = gifDrawMode ? 'auto' : 'none'; $g('mgGifDrawToggle').textContent = gifDrawMode ? '✏️ الرسم شغال — اضغط للإيقاف' : '✏️ ارسم فوق الصورة'; };
  gifDrawCv.style.pointerEvents = 'none';
  let gifDrawing = false, gifLast = null;
  const gifPt = e => { const r = gifDrawCv.getBoundingClientRect(); return [(e.clientX - r.left) * 480 / r.width, (e.clientY - r.top) * 320 / r.height]; };
  gifDrawCv.addEventListener('pointerdown', e => { gifDrawing = true; gifLast = gifPt(e); });
  gifDrawCv.addEventListener('pointermove', e => {
    if (!gifDrawing) return;
    const p = gifPt(e);
    gifDrawCtx.strokeStyle = '#fff'; gifDrawCtx.lineWidth = 5; gifDrawCtx.lineCap = 'round'; gifDrawCtx.shadowColor = '#f59e0b'; gifDrawCtx.shadowBlur = 6;
    gifDrawCtx.beginPath(); gifDrawCtx.moveTo(gifLast[0], gifLast[1]); gifDrawCtx.lineTo(p[0], p[1]); gifDrawCtx.stroke();
    gifLast = p;
  });
  addEventListener('pointerup', () => { gifDrawing = false; });
  function drawGifScene(c, w, h, t) {
    const tpl = window.MegaGIF?.TEMPLATES[$g('mgGifTpl').value] || window.MegaGIF?.TEMPLATES.hearts;
    if (tpl) tpl(c, w, h, t);
    c.drawImage(gifDrawCv, 0, 0, w, h);
    for (const s of stamps) {
      const size = h * 0.17 * (1 + 0.18 * Math.sin(t * 5 + s.ph));
      c.font = size + 'px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(s.e, s.x * w, s.y * h + Math.sin(t * 3 + s.ph) * 6);
    }
    const txt = $g('mgGifText').value.trim();
    if (txt) {
      c.font = 'bold ' + Math.round(h * 0.1) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = h * 0.022; c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineJoin = 'round';
      const y = h * 0.86 + Math.sin(t * 2.4) * 3;
      c.strokeText(txt, w / 2, y); c.fillStyle = '#fff'; c.fillText(txt, w / 2, y);
    }
  }
  const gifT0 = performance.now();
  (function gifLoop() {
    requestAnimationFrame(gifLoop);
    if (!box.open || curTab !== 'gif') return;
    drawGifScene(gifCtx, 480, 320, (performance.now() - gifT0) / 1000);
  })();
  let lastGifData = null;
  $g('mgGifRec').onclick = () => {
    if (!window.MegaGIF) return toast('صانع GIF غير متاح');
    const fps = +$g('mgGifFps').value, durS = +$g('mgGifDur').value, ew = +$g('mgGifW').value, eh = Math.round(ew * 320 / 480);
    const btn = $g('mgGifRec'); btn.disabled = true;
    const oc = document.createElement('canvas'); oc.width = 480; oc.height = 320;
    const octx = oc.getContext('2d');
    const sc = document.createElement('canvas'); sc.width = ew; sc.height = eh;
    const sctx = sc.getContext('2d');
    const frames = [];
    const t0 = performance.now();
    $g('mgGifStatus').textContent = '🔴 بسجل…';
    const iv = setInterval(() => {
      drawGifScene(octx, 480, 320, (performance.now() - t0) / 1000);
      sctx.drawImage(oc, 0, 0, ew, eh);
      frames.push({ data: new Uint8ClampedArray(sctx.getImageData(0, 0, ew, eh).data), w: ew, h: eh });
    }, 1000 / fps);
    setTimeout(() => {
      clearInterval(iv);
      $g('mgGifStatus').textContent = '⏳ بصنع الـ GIF (' + frames.length + ' فريم)…';
      setTimeout(() => {
        try {
          const bytes = window.MegaGIF.encodeGIF(frames, ew, eh, Math.round(100 / fps));
          const blob = new Blob([bytes], { type: 'image/gif' });
          const url = URL.createObjectURL(blob);
          const prev = $g('mgGifPrev'); prev.src = url; prev.style.display = '';
          const dl = $g('mgGifDownload'); dl.href = url; dl.hidden = false;
          $g('mgGifSend').hidden = false;
          const rd = new FileReader();
          rd.onload = () => { lastGifData = rd.result; };
          rd.readAsDataURL(blob);
          $g('mgGifStatus').textContent = '✅ جاهز! حجم الـ GIF: ' + Math.round(bytes.length / 1024) + 'KB';
          call('quest-act', { k: 'gif' });
          chime(990, 0.3);
        } catch (e) { $g('mgGifStatus').textContent = '❌ فشل: ' + e.message; }
        btn.disabled = false;
      }, 60);
    }, durS * 1000);
  };
  $g('mgGifSend').onclick = async () => {
    if (!lastGifData) return toast('استنى يجهز الـ GIF');
    const r = await call('share-image', { data: lastGifData, caption: $g('mgGifCap').value, kind: 'gif' });
    if (r) { toast('📤 انبعت الـ GIF للغرفة!'); say('📤 انبعت GIF للغرفة 🎬'); }
  };

  // ----- أدوات صور مشتركة -----
  function fitDataURL(cv) {
    let url = cv.toDataURL('image/png');
    if (url.length <= 390000) return url;
    url = cv.toDataURL('image/jpeg', 0.85);
    if (url.length <= 390000) return url;
    const small = document.createElement('canvas');
    small.width = Math.round(cv.width * 0.7); small.height = Math.round(cv.height * 0.7);
    small.getContext('2d').drawImage(cv, 0, 0, small.width, small.height);
    url = small.toDataURL('image/jpeg', 0.8);
    if (url.length <= 390000) return url;
    return small.toDataURL('image/jpeg', 0.5);
  }
  async function shareCanvas(cv, kind, caption) {
    const data = fitDataURL(cv);
    const r = await call('share-image', { data, caption: caption || '', kind });
    if (r) toast('📤 انبعتت الصورة للغرفة!');
    return r;
  }
  function downloadCanvas(cv, name) {
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/png'); a.download = name; a.click();
  }

  // ----- 🎨 السبورة الجماعية -----
  const board = $g('mgBoard'), bctx = board.getContext('2d');
  bctx.lineCap = 'round'; bctx.lineJoin = 'round';
  const BD_COLORS = ['#ffffff', '#f87171', '#facc15', '#4ade80', '#60a5fa', '#c084fc', '#fb923c', '#111827'];
  BD_COLORS.forEach(c => {
    const b = el('button', '', $g('mgBdSwatches'), 'alt mgSw'); b.type = 'button'; b.style.background = c; b.title = c;
    b.onclick = () => { $g('mgBdColor').value = c; };
  });
  function drawSeg(c, pts, color, w) {
    if (!pts?.length) return;
    c.strokeStyle = color; c.lineWidth = w; c.beginPath();
    pts.forEach((p, i) => { const x = p.x * 640, y = p.y * 360; i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.stroke();
    if (pts.length === 1) { c.fillStyle = color; c.beginPath(); c.arc(pts[0].x * 640, pts[0].y * 360, w / 2, 0, Math.PI * 2); c.fill(); }
  }
  let bdDrawing = false, bdLast = null, bdBuf = [], bdTimer = null;
  const bdPt = e => { const r = board.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
  function bdFlush() {
    if (bdBuf.length > 1) call('draw', { pts: bdBuf.slice(0, 40), color: $g('mgBdColor').value, w: +$g('mgBdSize').value });
    bdBuf = bdLast ? [bdLast] : [];
  }
  board.addEventListener('pointerdown', e => {
    bdDrawing = true; bdLast = bdPt(e); bdBuf = [bdLast];
    drawSeg(bctx, [bdLast], $g('mgBdColor').value, +$g('mgBdSize').value);
  });
  board.addEventListener('pointermove', e => {
    if (!bdDrawing) return;
    const p = bdPt(e);
    drawSeg(bctx, [bdLast, p], $g('mgBdColor').value, +$g('mgBdSize').value);
    bdBuf.push(p); bdLast = p;
    if (!bdTimer) bdTimer = setInterval(() => { if (bdDrawing) bdFlush(); }, 140);
  });
  const bdStop = () => { if (!bdDrawing) return; bdDrawing = false; bdFlush(); clearInterval(bdTimer); bdTimer = null; };
  board.addEventListener('pointerup', bdStop);
  board.addEventListener('pointerleave', bdStop);
  $g('mgBdClear').onclick = async () => { if (await call('draw-clear', {})) bctx.clearRect(0, 0, 640, 360); };
  $g('mgBdSnap').onclick = async () => {
    const tmp = document.createElement('canvas'); tmp.width = 640; tmp.height = 360;
    const tc = tmp.getContext('2d');
    tc.fillStyle = '#0b1220'; tc.fillRect(0, 0, 640, 360); tc.drawImage(board, 0, 0);
    await shareCanvas(tmp, '', '🎨 من السبورة الجماعية');
  };

  // ----- 🖼️ صانع الميمات -----
  const MEME_BGS = [
    ['غروب ذهبي', '#7c2d12', '#ea580c', '#f59e0b'], ['بنفسجي حالم', '#2e1065', '#7c3aed', '#ec4899'],
    ['محيط عميق', '#082f49', '#0e7490', '#2dd4bf'], ['غابة ليلية', '#052e16', '#166534', '#4ade80'],
    ['سماء وردية', '#831843', '#db2777', '#f9a8d4'], ['أسود أنيق', '#111827', '#1f2939', '#374151'],
  ];
  const memeCv = $g('mgMemeCv'), mctx = memeCv.getContext('2d');
  MEME_BGS.forEach((b, i) => { const o = document.createElement('option'); o.value = i; o.textContent = b[0]; $g('mgMemeBg').append(o); });
  let memeImg = null;
  $g('mgMemeFile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => { memeImg = img; drawMeme(); };
    img.src = URL.createObjectURL(f);
  });
  function memeWrap(c, text) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = []; let cur = '';
    for (const w of words) {
      const test = (cur + ' ' + w).trim();
      if (c.measureText(test).width > 560 && cur) { lines.push(cur); cur = w; } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 3);
  }
  function drawMeme() {
    const w = 600, h = 450;
    mctx.clearRect(0, 0, w, h);
    if (memeImg) {
      const s = Math.max(w / memeImg.width, h / memeImg.height);
      const dw = memeImg.width * s, dh = memeImg.height * s;
      mctx.drawImage(memeImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      const bg = MEME_BGS[+$g('mgMemeBg').value || 0];
      const g = mctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, bg[1]); g.addColorStop(0.55, bg[2]); g.addColorStop(1, bg[3]);
      mctx.fillStyle = g; mctx.fillRect(0, 0, w, h);
    }
    const size = +$g('mgMemeFont').value;
    mctx.font = '900 ' + size + "px Impact, 'Arial Black', sans-serif";
    mctx.textAlign = 'center'; mctx.lineJoin = 'round';
    const drawLines = (text, top) => {
      if (!text) return;
      const lines = memeWrap(mctx, text);
      lines.forEach((ln, i) => {
        const y = top ? 26 + size * 0.9 + i * size * 1.12 : h - 24 - (lines.length - 1 - i) * size * 1.12;
        mctx.strokeStyle = '#000'; mctx.lineWidth = Math.max(4, size / 7);
        mctx.strokeText(ln, w / 2, y);
        mctx.fillStyle = '#fff'; mctx.fillText(ln, w / 2, y);
      });
    };
    drawLines($g('mgMemeTop').value, true);
    drawLines($g('mgMemeBot').value, false);
  }
  ['mgMemeTop', 'mgMemeBot', 'mgMemeFont', 'mgMemeBg'].forEach(id => $g(id).addEventListener('input', drawMeme));
  $g('mgMemeDl').onclick = () => { downloadCanvas(memeCv, 'meme.png'); call('quest-act', { k: 'meme' }); };
  $g('mgMemeSend').onclick = async () => { if (await shareCanvas(memeCv, 'meme', $g('mgMemeTop').value || 'ميم 🖼️')) loadMe(); };

  // ----- 🏷️ صانع الملصقات -----
  const stickCv = $g('mgStickCv'), sctx2 = stickCv.getContext('2d');
  function drawSticker() {
    sctx2.clearRect(0, 0, 256, 256);
    const txt = ($g('mgStickTxt').value || '🔥').trim() || '🔥';
    let size = 170;
    sctx2.textAlign = 'center'; sctx2.textBaseline = 'middle'; sctx2.lineJoin = 'round';
    do { sctx2.font = 'bold ' + size + 'px serif'; size -= 8; } while (sctx2.measureText(txt).width > 232 && size > 24);
    if ($g('mgStickStroke').checked) { sctx2.strokeStyle = '#fff'; sctx2.lineWidth = Math.max(6, size / 11); sctx2.strokeText(txt, 128, 134); }
    sctx2.fillStyle = '#fff';
    sctx2.fillText(txt, 128, 134);
  }
  $g('mgStickTxt').addEventListener('input', drawSticker);
  $g('mgStickStroke').addEventListener('change', drawSticker);
  $g('mgStickDl').onclick = () => { downloadCanvas(stickCv, 'sticker.png'); call('quest-act', { k: 'sticker' }); };
  $g('mgStickSend').onclick = async () => { if (await shareCanvas(stickCv, 'sticker', $g('mgStickTxt').value || 'ملصق')) loadMe(); };

  // ----- لوحة الألوان المشتركة (بروفايل + قصة) -----
  const PF_COLORS = ['#f472b6', '#60a5fa', '#4ade80', '#facc15', '#c084fc', '#fb923c', '#7f56d9', '#94a3b8'];
  let pfColor = PF_COLORS[0], storyColor = PF_COLORS[0];
  function swatchRow(hostId, cur, set) {
    const host = $g(hostId); host.innerHTML = '';
    PF_COLORS.forEach(c => {
      const b = el('button', '', host, 'alt mgSw' + (c === cur ? ' sel' : '')); b.type = 'button'; b.style.background = c;
      b.onclick = () => { set(c); swatchRow(hostId, c, set); renderPfPrev(); };
    });
  }
  function renderPfPrev() {
    const t = $g('mgPfTitle').value.trim();
    $g('mgPfPrev').innerHTML = t ? '<span class="mgChip" style="background:' + pfColor + '">🏷️ ' + t + '</span>' : '';
  }
  $g('mgPfTitle').addEventListener('input', renderPfPrev);
  $g('mgPfSave').onclick = async () => {
    const r = await call('profile', { title: $g('mgPfTitle').value, bio: $g('mgPfBio').value, color: pfColor });
    if (r) { say('✅ انحفظ بروفايلك'); loadMe(); }
  };
  $g('mgStoryBtn').onclick = async () => {
    const r = await call('story', { text: $g('mgStoryTxt').value, color: storyColor });
    if (r) { $g('mgStoryTxt').value = ''; say('⏳ اننشرت قصتك'); loadMe(); }
  };

  // ----- 🥁 البيتات -----
  let AC = null, noiseBuf = null;
  function ac() {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  const INST = [
    ['kick', '🥁 كيك'], ['snare', '🪘 سنير'], ['hat', '🎩 هات'], ['clap', '👏 كلاب'],
  ];
  function playInst(id) {
    const a = ac(), t = a.currentTime;
    if (id === 'kick') {
      const o = a.createOscillator(), g = a.createGain();
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.25);
    } else {
      const src = a.createBufferSource(); src.buffer = noiseBuf;
      const f = a.createBiquadFilter(), g = a.createGain();
      f.type = id === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = id === 'hat' ? 7000 : id === 'clap' ? 1200 : 1800;
      const dur = id === 'hat' ? 0.05 : id === 'clap' ? 0.16 : 0.13;
      g.gain.setValueAtTime(id === 'hat' ? 0.35 : 0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f).connect(g).connect(a.destination); src.start(t, Math.random() * 0.3); src.stop(t + dur + 0.02);
    }
  }
  INST.forEach(([id, label]) => { const b = el('button', label, $g('mgBeatPads'), 'mgPad'); b.type = 'button'; b.onclick = () => playInst(id); });
  const beatGrid = {};
  INST.forEach(([id]) => { beatGrid[id] = Array(8).fill(false); });
  const beatBtns = {};
  INST.forEach(([id, label]) => {
    const row = el('div', '', $g('mgBeatGrid'), 'mrow'); row.style.flexWrap = 'nowrap';
    const lab = el('span', label, row); lab.style.width = '74px'; lab.style.flex = 'none';
    beatBtns[id] = [];
    for (let s = 0; s < 8; s++) {
      const b = el('button', String(s + 1), row, 'mgStep alt'); b.type = 'button';
      b.onclick = () => { beatGrid[id][s] = !beatGrid[id][s]; b.classList.toggle('on', beatGrid[id][s]); };
      beatBtns[id].push(b);
    }
  });
  let beatTimer = null, beatStep = 0;
  function stopBeat() { clearInterval(beatTimer); beatTimer = null; INST.forEach(([id]) => beatBtns[id].forEach(b => b.style.outline = '')); }
  $g('mgBeatPlay').onclick = () => {
    ac(); stopBeat();
    beatTimer = setInterval(() => {
      INST.forEach(([id]) => { if (beatGrid[id][beatStep]) playInst(id); beatBtns[id].forEach((b, i) => b.style.outline = i === beatStep ? '2px solid #fff' : ''); });
      beatStep = (beatStep + 1) % 8;
    }, 210);
  };
  $g('mgBeatStop').onclick = stopBeat;
  $g('mgBeatCopy').onclick = async () => {
    const txt = JSON.stringify(beatGrid);
    try { await navigator.clipboard.writeText(txt); toast('📋 نُسخ نمط البيت!'); }
    catch { prompt('انسخ نمط البيت:', txt); }
  };

  // ----- 🌐 القاموس المصغر -----
  const DICT = [
    ['hello', 'أهلاً'], ['goodbye', 'مع السلامة'], ['thank you', 'شكراً'], ['please', 'من فضلك'], ['sorry', 'آسف'], ['yes', 'نعم'], ['no', 'لا'], ['maybe', 'يمكن'],
    ['love', 'حب'], ['friend', 'صديق'], ['water', 'ماء'], ['food', 'طعام'], ['today', 'اليوم'], ['tomorrow', 'بكرا'], ['yesterday', 'أمس'], ['now', 'الآن'],
    ['good', 'جيد'], ['bad', 'سيئ'], ['big', 'كبير'], ['small', 'صغير'], ['happy', 'سعيد'], ['sad', 'حزين'], ['beautiful', 'جميل'], ['strong', 'قوي'],
    ['fast', 'سريع'], ['slow', 'بطيء'], ['hot', 'حار'], ['cold', 'بارد'], ['new', 'جديد'], ['old', 'قديم'], ['many', 'كثير'], ['few', 'قليل'],
    ['where', 'وين'], ['when', 'متى'], ['why', 'ليش'], ['how', 'كيف'], ['who', 'مين'], ['what', 'شو'], ['much', 'قديش'], ['always', 'دايماً'], ['never', 'أبداً'],
    ['work', 'شغل'], ['sleep', 'نوم'], ['eat', 'أكل'], ['drink', 'شرب'], ['go', 'روح'], ['come', 'تعال'], ['play', 'العب'], ['lose', 'اخسر'],
    ['money', 'مصاري'], ['coin', 'قطعة'], ['gift', 'هدية'], ['game', 'لعبة'], ['win', 'فوز'], ['king', 'ملك'], ['star', 'نجمة'], ['moon', 'قمر'], ['sun', 'شمس'], ['sea', 'بحر'], ['mountain', 'جبل'],
    ['أهلاً وسهلاً', 'welcome'], ['صباح الخير', 'good morning'], ['مساء الخير', 'good evening'], ['تصبح على خير', 'good night'], ['كيف حالك', 'how are you'], ['أنا بخير', 'I am fine'],
    ['كم الساعة', 'what time is it'], ['أين الحمام', 'where is the bathroom'], ['شكراً كثير', 'thank you very much'], ['عفواً', 'you are welcome'], ['مبروك', 'congratulations'], ['كل عام وأنت بخير', 'happy new year'],
  ];
  const dictEn = new Map(DICT.map(([e, a]) => [e.toLowerCase(), a]));
  const dictAr = new Map(DICT.map(([e, a]) => [String(a).toLowerCase(), e]));
  let dictDir = 'en-ar';
  $g('mgDictDir').onclick = () => {
    dictDir = dictDir === 'en-ar' ? 'ar-en' : 'en-ar';
    $g('mgDictDir').textContent = dictDir === 'en-ar' ? 'EN ← عربي' : 'عربي ← EN';
  };
  $g('mgDictBtn').onclick = () => {
    const inp = $g('mgDictInp').value.trim();
    const out = $g('mgDictOut');
    if (!inp) { out.textContent = ''; return; }
    const map = dictDir === 'en-ar' ? dictEn : dictAr;
    const whole = map.get(inp.toLowerCase());
    if (whole) { out.textContent = '🌐 ' + whole; return; }
    const parts = inp.split(/\s+/);
    const words = parts.map(w => map.get(w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')) || w);
    const changed = words.some((w, i) => w !== parts[i]);
    out.textContent = changed ? '🌐 ' + words.join(' ') : '🤷 ما لقيت هالكلمة بالقاموس المصغر';
  };

  // ----- 😊 التعابير الجاهزة -----
  const EMOTES = ['(￣▽￣)', '¯\\_(ツ)_/¯', '(╯°□°）╯︵ ┻━┻', '┬─┬ ノ( ゜-゜ノ)', '(⊙_⊙)', '(⌐■_■)', '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧', '♪♫♬', '☆*: .｡. o(≧▽≦)o .｡.:*☆', '( •̀ ω •́ )✧', '＼(≧▽≦)／', '(¬‿¬)', '(≧◡≦)', '♥', '★', '☾', '♡', '✿', '❀', '^^', 'xD', 'XD', '<3', 'o7', '┌(・。・)┘♪', '┗(・。・)┛♪', '( ͡° ͜ʖ ͡°)', 'ʕ•ᴥ•ʔ'];
  EMOTES.forEach(e => {
    const b = el('button', e, $g('mgEmotes'), 'alt'); b.type = 'button'; b.style.direction = 'ltr';
    b.onclick = () => { const inp = $('msg'); if (inp) { inp.value = (inp.value + ' ' + e).trim(); inp.focus(); } };
  });

  // ----- تنبيه الذكر + الثيمات والخلفية -----
  let mentionsOn = localStorage.getItem('megaMention') !== '0';
  function paintMentionBtn() { $g('mgMentionBtn').textContent = mentionsOn ? 'تنبيه الذكر: شغال 🔔' : 'تنبيه الذكر: مطفي 🔕'; }
  $g('mgMentionBtn').onclick = () => { mentionsOn = !mentionsOn; localStorage.setItem('megaMention', mentionsOn ? '1' : '0'); paintMentionBtn(); };
  paintMentionBtn();
  $g('mgNotifBtn').onclick = async () => {
    if (!('Notification' in window)) return toast('المتصفح ما يدعم الإشعارات');
    const p = await Notification.requestPermission();
    toast(p === 'granted' ? '🔔 الإشعارات مفعلة' : 'رفضت الإشعارات');
  };
  function applyTheme(name) {
    document.documentElement.dataset.mgt = name || '';
    try { localStorage.setItem('megaTheme', name || ''); } catch {}
  }
  $g('mgThemeRow').addEventListener('click', e => { const b = e.target.closest('[data-theme]'); if (b) applyTheme(b.dataset.theme); });
  const BG_CLS = ['mgBgOcean', 'mgBgSunset', 'mgBgStars', 'mgBgCandy'];
  function applyBg(cls) {
    const r = $('room'); if (!r) return;
    r.classList.remove(...BG_CLS);
    if (cls) r.classList.add(cls);
    try { localStorage.setItem('megaBg', cls || ''); } catch {}
  }
  $g('mgBgRow').addEventListener('click', e => { const b = e.target.closest('[data-bg]'); if (b) applyBg(b.dataset.bg); });
  try { applyTheme(localStorage.getItem('megaTheme') || ''); applyBg(localStorage.getItem('megaBg') || ''); } catch {}

  // ----- ملخص الشات -----
  $g('mgSummaryBtn').onclick = () => {
    const log = $('log'); if (!log) return;
    const talkers = new Map(), words = new Map();
    const STOP = new Set(['اللي', 'على', 'إلى', 'من', 'في', 'ما', 'لا', 'هو', 'هي', 'كان', 'عشان', 'كمان', 'هيك', 'شو', 'وين', 'لازم', 'بدي', 'أنا', 'إنت', 'انت', 'هذا', 'هاي', 'بس', 'بعد', 'قبل', 'عند', 'عندي', 'مع', 'مش', 'مو', 'هلأ', 'اليوم', 'very', 'the', 'and', 'you', 'that', 'this']);
    [...log.children].forEach(p => {
      const name = p.querySelector('b')?.textContent?.trim();
      if (name) talkers.set(name, (talkers.get(name) || 0) + 1);
      (p.textContent || '').split(/[^\p{L}\p{N}]+/u).forEach(w => { if (w.length > 2 && !STOP.has(w)) words.set(w, (words.get(w) || 0) + 1); });
    });
    const topT = [...talkers.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, c]) => '💬 ' + n + ': ' + c).join('\n') || 'ما في رسائل';
    const topW = [...words.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, c]) => n + '×' + c).join('، ') || '—';
    $g('mgSummaryOut').textContent = '📊 أكثر المتحدثين:\n' + topT + '\n\n🔤 كلمات متكررة:\n' + topW;
  };

  // ----- المتصدرون والبحث -----
  async function loadTop() {
    try {
      const r = await api('/api/mega/top?k=' + encodeURIComponent($g('mgTopSel').value));
      const medals = ['🥇', '🥈', '🥉'];
      $g('mgTopList').innerHTML = (r.board || []).map((u, i) => '<div class="mgListItem"><span>' + (medals[i] || (i + 1) + '.') + '</span><span class="grow"></span><b>' + u.val + '</b></div>').map((html, i) => html).join('') || '<p>ما في بيانات</p>';
      const rows = $g('mgTopList').children;
      (r.board || []).forEach((u, i) => { if (rows[i]) rows[i].querySelector('.grow').textContent = u.name + (u.name === me?.name ? ' (إنت)' : ''); });
    } catch {}
  }
  $g('mgTopSel').onchange = loadTop;
  $g('mgSearchBtn').onclick = async () => {
    const q = $g('mgSearchInp').value.trim();
    const out = $g('mgSearchOut');
    if (!q) { out.innerHTML = ''; return; }
    try {
      const r = await api('/api/mega/search?q=' + encodeURIComponent(q));
      out.innerHTML = '';
      const list = r.results || [];
      if (!list.length) out.innerHTML = '<p>ما لقيت نتائج بالرسائل الحالية</p>';
      list.forEach(m => {
        const d = el('div', '', out, 'mgListItem');
        const s = el('span', '', d, 'grow'); s.textContent = m.name + ': ' + m.text;
        el('small', new Date(m.at).toLocaleTimeString('ar'), d);
      });
    } catch (e) { out.textContent = e.message; }
  };

  // ----- تحميل الحالة وعرضها -----
  let profilesMap = {}, cdEnds = { spin: 0, scratch: 0, react: 0 };
  function memberOptions(sel, withMe) {
    const cur = sel.value;
    sel.innerHTML = (ME?.room?.members || []).filter(m => withMe || m.key !== ME?.me)
      .map(m => '<option value="' + m.key + '">' + m.name + '</option>').join('');
    if (cur) sel.value = cur;
  }
  function renderMe() {
    if (!ME) return;
    profilesMap = ME.profiles || {};
    $g('mgHello').textContent = me?.name || '';
    $g('mgHomeStats').textContent = '🪙 ' + ME.coins + ' قطعة • ⭐ مستوى ' + ME.lv + ' • فوز مبارزات: ' + (ME.acts?.duelWin || 0) + ' • مسابقات: ' + (ME.acts?.quizWin || 0);
    const stories = ME.stories || [];
    $g('mgStoriesRow').innerHTML = '';
    stories.forEach(s => {
      const chip = el('span', '', $g('mgStoriesRow'), 'mgStory');
      chip.style.borderColor = s.color; chip.title = s.name; chip.textContent = s.name + ': ' + s.text;
    });
    $g('mgMyStories').innerHTML = '';
    if (ME.story) {
      const chip = el('span', '', $g('mgMyStories'), 'mgStory');
      chip.style.borderColor = ME.story.c; chip.textContent = 'قصتي: ' + ME.story.t;
    } else $g('mgMyStories').innerHTML = '<p>ما عندك قصة منشورة</p>';
    $g('mgXpLine').textContent = '⭐ مستوى ' + ME.lv + ' • XP: ' + ME.xp + ' (الجاي عند ' + ME.xpNext + ')';
    $g('mgXpBar').style.width = ME.xpProg + '%';
    $g('mgClaimBtn').hidden = !ME.canClaimLv;
    const iconOf = t => { const p = String(t).split(' '); return [p[0], p.slice(1).join(' ')]; };
    const badgesHost = $g('mgBadges'); badgesHost.innerHTML = '';
    (ME.badges || []).forEach(b => {
      const [ic, rest] = iconOf(b.t);
      const sp = el('span', '', badgesHost, 'mgBadge' + (b.ok ? '' : ' locked'));
      el('span', ic, sp, 'bi');
      sp.appendChild(document.createTextNode(rest));
    });
    const a = ME.acts || {};
    $g('mgActsLine').textContent = '🎬 GIF: ' + (a.gif || 0) + ' • 🖼️ ميم: ' + (a.meme || 0) + ' • 🏷️ ملصق: ' + (a.sticker || 0) + ' • 📤 مشاركة: ' + (a.share || 0) + ' • ⚔️ فوز مبارزة: ' + (a.duelWin || 0) + ' • 🔤 سلسلة: ' + (a.chain || 0) + ' • 🎨 فوز رسم: ' + (a.drawWin || 0) + ' • ⚡ رد فعل: ' + (a.react || 0);
    if (document.activeElement !== $g('mgPfTitle')) $g('mgPfTitle').value = ME.profile?.title || '';
    if (document.activeElement !== $g('mgPfBio')) $g('mgPfBio').value = ME.profile?.bio || '';
    if (ME.profile?.color) pfColor = ME.profile.color;
    swatchRow('mgPfColors', pfColor, c => { pfColor = c; });
    swatchRow('mgStoryColors', storyColor, c => { storyColor = c; });
    renderPfPrev();
    const savedHost = $g('mgSavedList'); savedHost.innerHTML = '';
    if ((ME.saved || []).length) {
      ME.saved.forEach((s, i) => {
        const row = el('div', '', savedHost, 'mgListItem');
        el('span', (s.image ? '[صورة 🖼️] ' : '') + s.name + ': ' + s.text, row, 'grow');
        const del = el('button', '✖', row, 'alt'); del.type = 'button';
        del.onclick = async () => { await call('bookmark-del', { i }); loadMe(); };
      });
    } else savedHost.innerHTML = '<p>ما حفظت شي لسا — اضغط 🔖 على أي رسالة</p>';
    memberOptions($g('mgDuelTo'), false);
    memberOptions($g('mgAmaTo'), false);
    const amaHost = $g('mgAmaMine'); amaHost.innerHTML = '';
    if ((ME.amaMine || []).length) {
      ME.amaMine.forEach(q => {
        const row = el('div', '', amaHost, 'mgListItem');
        el('span', '', row, 'grow').textContent = '';
        const grow = row.firstChild;
        grow.appendChild(el('b', q.fromName, document.createElement('span')));
        grow.textContent = q.fromName + ': ' + q.q + (q.a ? '\n💬 جوابك: ' + q.a : '');
        if (!q.a) {
          const inp = el('input', '', row); inp.maxLength = 300; inp.placeholder = 'جوابك...';
          const btn = el('button', 'جواب ✅', row); btn.type = 'button';
          btn.onclick = async () => { if (await call('ama-answer', { id: q.id, text: inp.value })) loadMe(); };
        }
      });
    } else amaHost.innerHTML = '<p>لسا ما وصلتك أسئلة</p>';
    const askedHost = $g('mgAmaAsked'); askedHost.innerHTML = '';
    if ((ME.amaAsked || []).length) {
      ME.amaAsked.forEach(q => {
        const row = el('div', '', askedHost, 'mgListItem');
        el('span', 'سألت ' + q.toName + ': ' + q.q + (q.a ? '\n💬 الجواب: ' + q.a : '\n⏳ بانتظار الجواب…'), row, 'grow');
      });
    } else askedHost.innerHTML = '<p>ما سألت حدا لسا</p>';
    if (ME.room) {
      const st = ME.room.stats || {};
      $g('mgRoomStats').textContent = '👥 بالغرفة: ' + (ME.room.members?.length || 0) + ' • 💬 رسائل معروضة: ' + st.hist + (st.top ? ' • 🗣️ أكثر متحدث: ' + st.top.name + ' (' + st.top.n + ')' : '');
      const sugHost = $g('mgSugList'); sugHost.innerHTML = '';
      (ME.room.suggest || []).forEach(s => {
        const row = el('div', '', sugHost, 'mgListItem');
        el('span', s.name + ': ' + s.text, row, 'grow');
        const up = el('button', '👍' + (s.score > 0 ? ' ' + s.score : ''), row, 'alt'); up.type = 'button';
        up.onclick = async () => { await call('suggest-vote', { id: s.id, dir: 1 }); loadMe(); };
        const dn = el('button', '👎', row, 'alt'); dn.type = 'button';
        dn.onclick = async () => { await call('suggest-vote', { id: s.id, dir: -1 }); loadMe(); };
      });
      if (!(ME.room.suggest || []).length) sugHost.innerHTML = '<p>ما في اقتراحات — اقترح أول واحد 💡</p>';
      $g('mgCdBox').hidden = !ME.room.boss;
      if (ME.room.countdown) $g('mgCountLine').textContent = '⏲️ ' + ME.room.countdown.name + ' بعد ' + fmtLeft(ME.room.countdown.endsAt - Date.now());
      renderChain(ME.room.chain);
      renderDG();
      if (ME.room.quiz && ME.room.quiz.endsAt !== quizEndsAt) renderQuiz(ME.room.quiz);
      $g('mgQuizCd').textContent = ME.quizCdInSec > 0 ? '⏳ مسابقة جديدة بعد ' + ME.quizCdInSec + ' ثانية' : '';
    } else {
      $g('mgRoomStats').textContent = 'ادخل غرفة لعرض الإحصائيات';
      $g('mgCdBox').hidden = true;
    }
    renderDuelIn();
    renderAuction();
    const fxSel = $g('mgAucFx');
    const ownedSellable = (ME.owned || []).filter(f => f !== ME.fx);
    fxSel.innerHTML = ownedSellable.map(f => '<option value="' + f + '">' + f + '</option>').join('') || '<option value="">ما عندك تأثيرات للبيع</option>';
    cdEnds = { spin: Date.now() + (ME.spinInSec || 0) * 1000, scratch: Date.now() + (ME.scratchInSec || 0) * 1000, react: Date.now() + (ME.reactInSec || 0) * 1000 };
  }
  async function loadMe() {
    try { ME = await api('/api/mega/me'); renderMe(); } catch {}
  }
  $g('mgClaimBtn').onclick = async () => {
    const r = await call('level-claim', {});
    if (r) { say('🎉 ترقية! + ' + r.reward + ' 🪙 صرت مستوى ' + r.lv); chime(1180, 0.35); loadMe(); }
  };
  $g('mgAmaAsk').onclick = async () => {
    if (await call('ama-ask', { to: $g('mgAmaTo').value, text: $g('mgAmaTxt').value })) { $g('mgAmaTxt').value = ''; say('✅ انبعت سؤالك'); loadMe(); }
  };
  $g('mgSugBtn').onclick = async () => {
    if (await call('suggest', { text: $g('mgSugTxt').value })) { $g('mgSugTxt').value = ''; loadMe(); }
  };
  $g('mgCdBtn').onclick = async () => {
    if (await call('countdown', { name: $g('mgCdName').value, mins: +$g('mgCdMins').value })) loadMe();
  };

  // ----- أحداث الغرفة -----
  window.plugins ||= {};
  const on = (type, fn) => { const old = window.plugins[type]; window.plugins[type] = m => { old?.(m); fn(m); }; };
  function mentionCheck(m) {
    if (!mentionsOn || !m?.text || m.id === me?.id || !me?.name) return;
    if (m.text.includes('@' + me.name) || m.text.includes(me.name)) {
      toast('🔔 ذُكر اسمك من ' + (m.name || 'حدا'));
      chime(1180, 0.2);
      if ('Notification' in window && Notification.permission === 'granted')
        new Notification('🔔 ذُكر اسمك', { body: String(m.text).slice(0, 90) });
    }
  }
  function enrichShared(p, m) {
    if (!p || !m?.image || p.dataset.mgimg) return;
    if (/^data:image\/(gif|png)/.test(m.image) && !p.querySelector('img.mgSharedPic')) {
      p.dataset.mgimg = '1';
      const img = el('img', '', p, 'pic mgSharedPic');
      img.src = m.image; img.alt = 'صورة ميغا'; img.loading = 'lazy';
    }
  }
  on('chat', m => {
    const p = $('log')?.lastElementChild;
    if (p && m) {
      enrichShared(p, m);
      const prof = profilesMap[m.id];
      if (prof?.title && !p.dataset.mgchip) {
        p.dataset.mgchip = '1';
        const b = p.querySelector('b');
        if (b) { const s = el('span', '🏷️ ' + prof.title, p, 'mgChip'); s.style.background = prof.color || '#7f56d9'; b.after(s); }
      }
      if (m.at && m.id && !p.dataset.mgbm) {
        p.dataset.mgbm = '1';
        const row = el('span', '', p, 'reacts');
        const bm = el('button', '🔖', row, 'rchip alt'); bm.type = 'button'; bm.title = 'احفظ الرسالة';
        bm.onclick = async ev => { ev.stopPropagation(); const r = await call('bookmark-add', { at: m.at, who: m.id }); if (r) { toast('🔖 انحفظت الرسالة'); if (box.open) loadMe(); } };
      }
    }
    mentionCheck(m);
  });
  on('room', m => {
    loadMe();
    setTimeout(() => {
      const ps = [...($('log')?.children || [])];
      (m.history || []).forEach((msg, i) => enrichShared(ps[i], msg));
    }, 500);
  });
  on('megaDuel', m => {
    incomingDuel = m.duel;
    if (!box.open) { toast('⚔️ تحدي جديد من ' + m.duel.fromName + '! افتح ميزات الميغا'); chime(880, 0.2); }
    loadMe();
  });
  on('megaDuelEnd', m => { incomingDuel = null; toast('⚔️ ' + (m.text || '')); loadMe(); });
  on('megaQuiz', m => { renderQuiz(m.quiz); if (!box.open) toast('🧠 مسابقة جديدة بالغرفة!'); });
  on('megaQuizEnd', m => { endQuizUI(m); loadMe(); });
  on('megaChain', m => { if (ME?.room) ME.room.chain = m.chain; renderChain(m.chain); });
  on('megaChainEnd', m => { toast(m.text); loadMe(); });
  on('megaDG', m => { if (ME?.room) ME.room.dg = m.dg; renderDG(); if (!box.open) toast('🎨 بدأت جولة رسم جديدة!'); });
  on('megaDGWord', m => { myDGWord = m.word; toast('🎨 إنت الرسام! كلمتك: «' + m.word + '» — ارسمها بالسبورة'); renderDG(); });
  on('megaDGEnd', m => { myDGWord = ''; toast(m.ok ? '🎉 ' + m.winner + ' خمّن الكلمة!' : '🎨 انتهت الجولة — الكلمة: «' + m.word + '»'); loadMe(); });
  on('megaDraw', m => { if (m.byKey !== ME?.me) drawSeg(bctx, m.pts, m.color, m.w); });
  on('megaDrawClear', m => { bctx.clearRect(0, 0, 640, 360); if (m.by && m.by !== me?.name) toast('🎨 ' + m.by + ' مسح السبورة'); });
  on('megaAuction', m => { if (ME?.room) ME.room.auction = m.auction; renderAuction(); if (!box.open) toast('🔨 مزاد جديد بالغرفة!'); });
  on('megaAuctionEnd', m => { toast(m.text); loadMe(); });
  on('megaReactGo', () => {
    if (reactState !== 'waiting') return;
    reactState = 'go'; reactPerf = performance.now();
    reactPad.className = 'go'; reactPad.textContent = '🟢 اضغط!!';
  });
  on('megaAMA', () => { toast('❓ عندك تحديث بالاسألني'); if (box.open) loadMe(); });
  on('megaProfile', m => {
    if (m.profile) profilesMap[m.key] = { ...m.profile, name: m.name }; else delete profilesMap[m.key];
    if (box.open) loadMe();
  });
  on('megaStories', () => { if (box.open) loadMe(); });
  on('megaSuggest', () => { if (box.open) loadMe(); });
  on('megaCount', m => { toast('⏲️ عدّ تنازلي: ' + m.countdown.name); if (box.open) loadMe(); });
  on('megaCountEnd', m => { toast('⏲️ وصل الوقت: ' + m.name + ' 🎉'); chime(990, 0.4); loadMe(); });

  // ----- مؤقّتات حية -----
  setInterval(() => {
    if (!box.open) return;
    const now = Date.now();
    if (quizState && quizEndsAt) {
      const left = quizEndsAt - now;
      $g('mgQuizTimer').style.width = Math.max(0, Math.min(100, left / 20000 * 100)) + '%';
    }
    const aucLeft = $g('mgAucLeft');
    if (aucLeft && ME?.room?.auction) aucLeft.textContent = fmtLeft(ME.room.auction.endsAt - now);
    const cdParts = [];
    if (cdEnds.spin > now) cdParts.push('🎡 العجلة بعد ' + Math.ceil((cdEnds.spin - now) / 1000) + 'ث');
    if (cdEnds.scratch > now) cdParts.push('🎫 بطاقة بعد ' + Math.ceil((cdEnds.scratch - now) / 1000) + 'ث');
    if (cdEnds.react > now) cdParts.push('⚡ رد الفعل بعد ' + Math.ceil((cdEnds.react - now) / 1000) + 'ث');
    $g('mgCdLine').textContent = cdParts.join(' • ');
    const countLine = $g('mgCountLine');
    if (countLine) {
      if (ME?.room?.countdown) countLine.textContent = '⏲️ ' + ME.room.countdown.name + ' بعد ' + fmtLeft(ME.room.countdown.endsAt - now);
      else countLine.textContent = '';
    }
  }, 500);
  setInterval(() => { if (box.open) loadMe(); }, 20000);

  drawMeme();
  drawSticker();
  loadMe();

})();
