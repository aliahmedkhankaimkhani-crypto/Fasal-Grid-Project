const $ = (id) => document.getElementById(id);
let products = [];
let currentPrices = null;
let lastCalculation = null;
let extras = [];
let currentLang = 'en';

const translations = {
  en: {
    navCalculator:'Calculator',navMarkets:'Market rates',navFertilizers:'Fertilizers',heroEyebrow:"A practical tool for Punjab's farmers",heroTitle:'Plan your crop.<br><em>Know your costs.</em>',heroText:'Estimate fertilizer quantities, compare regional bag prices and check reported mandi rates before planning your season.',startEstimate:'Start an estimate',districtCoverage:'Punjab districts covered',stepOne:'STEP 01 · YOUR FARM',calculatorTitle:'Build your crop estimate',calculatorSubtitle:'Enter your land and crop details. The calculator scales published per-acre guidance to your field.',cropLabel:'Select crop',districtLabel:'District',areaLabel:'Cultivated area',unitLabel:'Land unit',soilLabel:'Soil fertility',soilLow:'Low / poor',soilMedium:'Medium',soilHigh:'High / fertile',riceVariety:'Rice variety',yieldLabel:'Expected yield (optional)',maundPerAcre:'maund / acre',yieldHelp:'Enter your expected harvest to estimate gross crop value using the selected mandi rate.',customTitle:'Add your own fertilizer',customSubtitle:'Optional products outside the standard recommendation',addProduct:'Add product',noCustom:'No additional fertilizer added.',calculateButton:'Calculate my requirements',formFootnote:"This is an estimate based on standard guidance, not a substitute for a soil test or local agronomist's advice.",whyTitle:'What this estimate includes',whyOne:'Fertilizer quantity scaled to your land area',whyTwo:'Estimated cost using a regional reference price',whyThree:'Reported crop rates from Punjab markets',whyFour:'Optional gross crop-value calculation',areaTipTitle:'Local units',areaTipText:'1 acre = 8 kanal. You can enter your land in either unit.',stepTwo:'STEP 02 · YOUR ESTIMATE',resultsTitle:'Your farm cost overview',landCovered:'Land covered',fertilizerBudget:'Estimated fertilizer budget',wholeBagEstimate:'Based on whole 50 kg bags',cropMarketRate:'Crop market rate',grossCropValue:'Estimated gross crop value',revenueOptional:'Add expected yield to calculate',fertPlanEyebrow:'YOUR INPUT PLAN',fertPlanTitle:'Fertilizer requirements',productCol:'Product',needCol:'Recommended need',buyCol:'Whole bags to buy',priceCol:'Price / 50 kg bag',costCol:'Est. cost',totalInputCost:'Estimated fertilizer purchase cost',localMarketEyebrow:'LOCAL MARKET',marketTitle:'Crop selling rates',indicativeRate:'Indicative rate',marketCol:'Market',fqpCol:'Fair / indicative rate',stepThree:'STEP 03 · INPUT CATALOGUE',productsTitle:'Explore fertilizer products',productsSubtitle:'View bag sizes, nutrient grades and regional reference prices. Select a product to read more.',priceContextLoading:'Loading regional reference prices…',catalogueDisclaimer:'Product cards are informational only. Prices are reference values from published reports, not a retailer offer or guaranteed shop price.',transparencyEyebrow:'DATA & TRANSPARENCY',sourcesTitle:'Know where the numbers come from',sourcesText:'We label the date and source of each price. Where official public endpoints are not documented, the system uses a dated published snapshot rather than describing it as live data.',amisDesc:'Official agriculture market information service for notified market prices.',pbsDesc:'Weekly city-wise retail fertilizer price bulletin, dated 3 Dec 2026 in this starter build.',sfriDesc:'Crop-wise fertilizer recommendations in SFRI-Guide-V (2021).',footerText:'Independent informational calculator · Confirm rates and fertilizer doses locally before purchase or application.',productDetails:'PRODUCT DETAILS',modalDisclaimer:'Informational only. Check the product label, grade, authenticity and local price before buying or applying.',priceFrom:'Reference price',priceIn:'Regional reference',priceNotListed:'Not listed',perBag:'per 50 kg bag',snapshot:'Snapshot',live:'Connected feed',noYield:'Not entered',averageRate:'Reported-market average',marketCoverage:'Reported markets',marketDate:'Price list date',customName:'Fertilizer name',bagsPerAcre:'Bags / acre',pricePerBag:'Price / bag',remove:'Remove',loading:'Calculating…',error:'Something went wrong. Please try again.',dateLabel:'Updated',noMarketRows:'No market rows are available.',recommended:'Recommendation',districtRef:'District price reference',sourceNote:'Source',totalCost:'Total',calculated:'Estimate calculated.',urduPrompt:'Please complete the required fields.',mainWebsite:'Back to Fasal Grid',mainSiteNotConfigured:'Add your main website address in FASAL_GRID_HOME_URL in the .env file to enable this link.',ratePerMaund:'Reference rate · PKR per 40 kg (1 maund)',ratePer100:'Reported rate (PKR / 100 kg)',referenceMarket:'Reference market',perMaund:'PKR per 40 kg (1 maund)',heroMetricOne:'Punjab districts',heroMetricTwo:'Crops supported',heroMetricThree:'Languages',heroVisualNote:'Fasal Grid · Practical tools for better farm planning'
  },
  ur: {
    navCalculator:'کھاد کیلکولیٹر',navMarkets:'منڈی کے نرخ',navFertilizers:'کھادیں',heroEyebrow:'پنجاب کے کسانوں کے لیے عملی سہولت',heroTitle:'فصل کی منصوبہ بندی کریں۔<br><em>اخراجات جانیں۔</em>',heroText:'فصل کے لیے کھاد کی مقدار، علاقے کے مطابق قیمتیں اور منڈی کے نرخ دیکھیں۔',startEstimate:'حساب شروع کریں',districtCoverage:'پنجاب کے اضلاع',stepOne:'مرحلہ 01 · آپ کا کھیت',calculatorTitle:'فصل کا تخمینہ بنائیں',calculatorSubtitle:'زمین اور فصل کی معلومات درج کریں۔ کیلکولیٹر فی ایکڑ سفارش کو آپ کے رقبے کے مطابق کرے گا۔',cropLabel:'فصل منتخب کریں',districtLabel:'ضلع',areaLabel:'کاشت شدہ رقبہ',unitLabel:'رقبے کی اکائی',soilLabel:'زمین کی زرخیزی',soilLow:'کم / کمزور',soilMedium:'درمیانی',soilHigh:'زیادہ / زرخیز',riceVariety:'چاول کی قسم',yieldLabel:'متوقع پیداوار (اختیاری)',maundPerAcre:'من / ایکڑ',yieldHelp:'منڈی کے منتخب نرخ کے مطابق مجموعی فصل کی قیمت جاننے کے لیے پیداوار درج کریں۔',customTitle:'اپنی کھاد شامل کریں',customSubtitle:'معیاری سفارش کے علاوہ اختیاری کھاد',addProduct:'کھاد شامل کریں',noCustom:'اضافی کھاد شامل نہیں کی گئی۔',calculateButton:'میری ضرورت کا حساب کریں',formFootnote:'یہ عمومی سفارشات پر مبنی تخمینہ ہے، مٹی کے ٹیسٹ یا مقامی زرعی ماہر کے مشورے کا متبادل نہیں۔',whyTitle:'اس تخمینے میں کیا شامل ہے',whyOne:'رقبے کے مطابق کھاد کی مقدار',whyTwo:'علاقائی حوالہ قیمت کے مطابق لاگت',whyThree:'پنجاب کی منڈیوں کے رپورٹ شدہ نرخ',whyFour:'اختیاری مجموعی فصل کی قیمت',areaTipTitle:'مقامی پیمائش',areaTipText:'1 ایکڑ = 8 کنال۔ آپ دونوں میں سے کسی اکائی میں رقبہ درج کر سکتے ہیں۔',stepTwo:'مرحلہ 02 · آپ کا تخمینہ',resultsTitle:'آپ کے کھیت کے اخراجات',landCovered:'کل رقبہ',fertilizerBudget:'کھاد کا تخمینی بجٹ',wholeBagEstimate:'50 کلو کی پوری بوریوں کے حساب سے',cropMarketRate:'فصل کا منڈی ریٹ',grossCropValue:'فصل کی مجموعی تخمینی قیمت',revenueOptional:'حساب کے لیے پیداوار درج کریں',fertPlanEyebrow:'آپ کا کھاد پلان',fertPlanTitle:'کھاد کی ضرورت',productCol:'کھاد',needCol:'تجویز کردہ مقدار',buyCol:'خریدنے کی پوری بوریاں',priceCol:'فی 50 کلو بوری قیمت',costCol:'تخمینی لاگت',totalInputCost:'کھاد کی کل تخمینی لاگت',localMarketEyebrow:'مقامی منڈی',marketTitle:'فصل کے فروخت نرخ',indicativeRate:'اشاریاتی نرخ',marketCol:'منڈی',fqpCol:'رپورٹ شدہ نرخ',stepThree:'مرحلہ 03 · کھاد کی فہرست',productsTitle:'کھاد کی مصنوعات دیکھیں',productsSubtitle:'بوری کا وزن، غذائی اجزا اور علاقے کی حوالہ قیمت دیکھیں۔ مزید معلومات کے لیے مصنوعات منتخب کریں۔',priceContextLoading:'علاقائی حوالہ قیمتیں لوڈ ہو رہی ہیں…',catalogueDisclaimer:'یہ مصنوعات صرف معلومات کے لیے ہیں۔ قیمتیں شائع شدہ رپورٹس کی حوالہ قیمتیں ہیں، دکان کی یقینی قیمت نہیں۔',transparencyEyebrow:'اعداد و شمار اور شفافیت',sourcesTitle:'قیمتوں کا ماخذ جانیں',sourcesText:'ہر قیمت کے ساتھ تاریخ اور ماخذ دکھایا جاتا ہے۔ جہاں سرکاری API کی دستاویز دستیاب نہیں، وہاں تاریخ والا شائع شدہ ڈیٹا دکھایا جاتا ہے، اسے لائیو نہیں کہا جاتا۔',amisDesc:'زرعی اجناس کی سرکاری منڈی قیمتوں کا نظام۔',pbsDesc:'شہر کے حساب سے کھاد کی ہفتہ وار خوردہ قیمتوں کی رپورٹ، 3 دسمبر 2026۔',sfriDesc:'SFRI-Guide-V (2021) میں فصل کے مطابق کھاد کی سفارشات۔',footerText:'معلوماتی کیلکولیٹر · خریداری یا استعمال سے پہلے مقامی نرخ اور کھاد کی مقدار کی تصدیق کریں۔',productDetails:'مصنوعات کی تفصیل',modalDisclaimer:'صرف معلومات کے لیے۔ خریدنے یا استعمال کرنے سے پہلے بوری کا لیبل، گریڈ، اصلیت اور مقامی قیمت چیک کریں۔',priceFrom:'حوالہ قیمت',priceIn:'علاقائی حوالہ',priceNotListed:'دستیاب نہیں',perBag:'فی 50 کلو بوری',snapshot:'محفوظ شدہ ڈیٹا',live:'منسلک فیڈ',noYield:'درج نہیں',averageRate:'رپورٹ شدہ منڈیوں کی اوسط',marketCoverage:'رپورٹ شدہ منڈیاں',marketDate:'نرخ نامے کی تاریخ',customName:'کھاد کا نام',bagsPerAcre:'بوریاں / ایکڑ',pricePerBag:'فی بوری قیمت',remove:'ہٹائیں',loading:'حساب ہو رہا ہے…',error:'مسئلہ پیش آیا۔ دوبارہ کوشش کریں۔',dateLabel:'تازہ کاری',noMarketRows:'منڈی کا ڈیٹا دستیاب نہیں۔',recommended:'سفارش',districtRef:'ضلع کے لیے قیمت کا حوالہ',sourceNote:'ماخذ',totalCost:'کل',calculated:'تخمینہ مکمل ہو گیا۔',urduPrompt:'ضروری معلومات مکمل کریں۔',mainWebsite:'فصل گرڈ کی مرکزی ویب سائٹ',mainSiteNotConfigured:'مرکزی ویب سائٹ کا لنک فعال کرنے کے لیے .env میں FASAL_GRID_HOME_URL درج کریں۔',ratePerMaund:'حوالہ نرخ · 40 کلو فی من',ratePer100:'رپورٹ شدہ نرخ (روپے / 100 کلو)',referenceMarket:'حوالہ منڈی',perMaund:'روپے فی 40 کلو (ایک من)',heroMetricOne:'پنجاب کے اضلاع',heroMetricTwo:'شامل فصلیں',heroMetricThree:'زبانیں',heroVisualNote:'فصل گرڈ · بہتر زرعی منصوبہ بندی کے لیے عملی سہولت'
  },
  pa: {
    navCalculator:'کھاد دا حساب',navMarkets:'منڈی دے بھاؤ',navFertilizers:'کھادا',heroEyebrow:'پنجاب دے کساناں لئی آسان سہولت',heroTitle:'فصل دی منصوبہ بندی کرو۔<br><em>خرچے ڄاڻو۔</em>',heroText:'فصل لئی کھاد دی مقدار، علاقے دے مطابق قیمتاں تے منڈی دے بھاؤ ویکھو۔',startEstimate:'حساب شروع کرو',districtCoverage:'پنجاب دے ضلعے',stepOne:'قدم 01 · تہاڈا کھیت',calculatorTitle:'فصل دا اندازہ لاؤ',calculatorSubtitle:'اپنی زمین تے فصل دی معلومات بھرو۔ کیلکولیٹر فی ایکڑ سفارش نوں تہاڈے رقبے دے حساب نال بدلے گا۔',cropLabel:'فصل چنو',districtLabel:'ضلع',areaLabel:'کاشت دا رقبہ',unitLabel:'رقبے دی اکائی',soilLabel:'زمین دی زرخیزی',soilLow:'گھٹ / کمزور',soilMedium:'درمیانی',soilHigh:'ودھ / زرخیز',riceVariety:'چاول دی قسم',yieldLabel:'متوقع پیداوار (اختیاری)',maundPerAcre:'من / ایکڑ',yieldHelp:'منڈی دے بھاؤ نال فصل دی کل قیمت دا اندازہ لاؤن لئی پیداوار لکھو۔',customTitle:'اپنی کھاد شامل کرو',customSubtitle:'عام سفارش توں علاوہ اختیاری کھاد',addProduct:'کھاد شامل کرو',noCustom:'کوئی ہور کھاد شامل نئیں۔',calculateButton:'میری ضرورت دا حساب کرو',formFootnote:'ایہہ عام سفارشاں تے مبنی اندازہ اے، مٹی دے ٹیسٹ یا مقامی زرعی ماہر دے مشورے دا بدل نئیں۔',whyTitle:'ایس اندازے وچ کی شامل اے',whyOne:'رقبے دے مطابق کھاد دی مقدار',whyTwo:'علاقائی حوالہ قیمت نال خرچہ',whyThree:'پنجاب دیاں منڈیاں دے رپورٹ شدہ بھاؤ',whyFour:'اختیاری فصل دی مجموعی قیمت',areaTipTitle:'مقامی پیمائش',areaTipText:'1 ایکڑ = 8 کنال۔ تسی دوناں وچوں کسے وی اکائی وچ رقبہ لکھ سکدے او۔',stepTwo:'قدم 02 · تہاڈا اندازہ',resultsTitle:'تہاڈے کھیت دے خرچے',landCovered:'کل رقبہ',fertilizerBudget:'کھاد دا اندازاً بجٹ',wholeBagEstimate:'50 کلو دیاں پوری بوریاں دے حساب نال',cropMarketRate:'فصل دا منڈی بھاؤ',grossCropValue:'فصل دی مجموعی اندازاً قیمت',revenueOptional:'حساب لئی پیداوار لکھو',fertPlanEyebrow:'تہاڈا کھاد پلان',fertPlanTitle:'کھاد دی لوڑ',productCol:'کھاد',needCol:'سفارش شدہ مقدار',buyCol:'خریدن والیاں پوری بوریاں',priceCol:'فی 50 کلو دی بوری دا بھاؤ',costCol:'اندازاً خرچہ',totalInputCost:'کھاد دا کل اندازاً خرچہ',localMarketEyebrow:'مقامی منڈی',marketTitle:'فصل دے وکن دے بھاؤ',indicativeRate:'اشاریاتی بھاؤ',marketCol:'منڈی',fqpCol:'رپورٹ شدہ بھاؤ',stepThree:'قدم 03 · کھاد دی فہرست',productsTitle:'کھاد دیاں مصنوعات ویکھو',productsSubtitle:'بوری دا وزن، غذائی اجزا تے علاقے دی حوالہ قیمت ویکھو۔ ہور معلومات لئی مصنوعات چنو۔',priceContextLoading:'علاقائی حوالہ قیمتاں لوڈ ہو رہیاں نیں…',catalogueDisclaimer:'ایہہ مصنوعات صرف معلومات لئی نیں۔ قیمتاں شائع شدہ رپورٹس دیاں حوالہ قیمتاں نیں، دکان دی پکی قیمت نئیں۔',transparencyEyebrow:'ڈیٹا تے شفافیت',sourcesTitle:'قیمت دا ماخذ ڄاڻو',sourcesText:'ہر قیمت دے نال تاریخ تے ماخذ دکھایا جاندا اے۔ جتھے سرکاری API دی دستاویز موجود نئیں، اوتھے تاریخ والا شائع شدہ ڈیٹا دکھایا جاندا اے، اینوں لائیو نئیں آکھیا جاندا۔',amisDesc:'زرعی منڈی دے سرکاری نرخاں دا نظام۔',pbsDesc:'شہر دے حساب نال کھاد دیاں ہفتہ وار خوردہ قیمتਾਂ دی رپورٹ، ایس ورژن وچ 12 نومبر 2026۔',sfriDesc:'SFRI-Guide-V (2021) وچ فصل دے حساب نال کھاد دیاں سفارشاں۔',footerText:'معلوماتی کیلکولیٹر · خریدن یا ورتن توں پہلاں مقامی بھاؤ تے کھاد دی مقدار دی تصدیق کرو۔',productDetails:'مصنوعات دی تفصیل',modalDisclaimer:'صرف معلومات لئی۔ خریدن یا ورتن توں پہلاں بوری دا لیبل، گریڈ، اصلیت تے مقامی قیمت ویکھو۔',priceFrom:'حوالہ قیمت',priceIn:'علاقائی حوالہ',priceNotListed:'درج نئیں',perBag:'فی 50 کلو بوری',snapshot:'تاریخ والا ڈیٹا',live:'منسلک فیڈ',noYield:'درج نئیں',averageRate:'رپورٹ شدہ منڈیاں دی اوسط',marketCoverage:'رپورٹ شدہ منڈیاں',marketDate:'نرخ نامے دی تاریخ',customName:'کھاد دا ناں',bagsPerAcre:'بوریاں / ایکڑ',pricePerBag:'فی بوری قیمت',remove:'ہٹاؤ',loading:'حساب ہو رہیا اے…',error:'مسئلہ آ گیا۔ فیر کوشش کرو۔',dateLabel:'تازہ کاری',noMarketRows:'منڈی دا ڈیٹا موجود نئیں۔',recommended:'سفارش',districtRef:'ضلع لئی قیمت دا حوالہ',sourceNote:'ماخذ',totalCost:'کل',calculated:'اندازہ مکمل ہو گیا۔',urduPrompt:'ضروری معلومات پوری کرو۔',mainWebsite:'فصل گرڈ دی مرکزی ویب سائٹ',mainSiteNotConfigured:'.env وچ مرکزی ویب سائٹ دا پتہ FASAL_GRID_HOME_URL دے ناں نال شامل کرو۔',ratePerMaund:'حوالہ بھاؤ · 40 کلو فی من',ratePer100:'رپورٹ شدہ بھاؤ (روپے / 100 کلو)',referenceMarket:'حوالہ منڈی',perMaund:'روپے فی 40 کلو (اک من)',heroMetricOne:'پنجاب دے ضلعے',heroMetricTwo:'شامل فصلّاں',heroMetricThree:'زباناں',heroVisualNote:'فصل گرڈ · بہتر کھیتی دی منصوبہ بندی لئی آسان سہولت'
  }
};

function t(key){ return (translations[currentLang] && translations[currentLang][key]) || translations.en[key] || key; }
function money(value){ if(value===null || value===undefined || Number.isNaN(Number(value))) return '—'; return 'Rs. '+Number(value).toLocaleString('en-PK',{maximumFractionDigits:0}); }
function dateText(value){ if(!value) return '—'; const d=new Date(value+'T00:00:00'); return Number.isNaN(d.getTime())?value:d.toLocaleDateString(currentLang==='ur'?'ur-PK':'en-GB',{day:'numeric',month:'short',year:'numeric'}); }
function toast(message){ const el=$('toast');el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),6500); }
function safeText(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

async function fetchJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    throw new Error("The Python backend is not reachable. Start it from the project folder with `python app.py`, then open http://127.0.0.1:5000 in your browser. Do not open index.html directly or use VS Code Live Server.");
  }

  const body = await response.text();
  let data = null;
  try { data = body ? JSON.parse(body) : null; } catch (_) { /* An HTML error page is handled below. */ }

  if (!response.ok) {
    if (data && typeof data === "object" && data.error) throw new Error(data.error);
    throw new Error(`The server returned ${response.status} instead of a JSON API response. Start Flask with \`python app.py\` and use http://127.0.0.1:5000.`);
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("The calculator received an HTML page instead of JSON. This usually means the site was opened with Live Server or index.html directly. Run `python app.py` and open http://127.0.0.1:5000.");
  }
  return data;
}

async function loadMeta(){
  const data=await fetchJson('/api/meta'); products=data.fertilizers;
  $('districtSelect').innerHTML=data.districts.map(d=>`<option value="${safeText(d)}">${safeText(d)}</option>`).join('');
  $('districtSelect').value='Lahore';
  await loadPriceCards();
}

function applyLanguage(lang){
  currentLang=lang;
  document.documentElement.lang=lang==='pa'?'pa':lang;
  document.body.dir=(lang==='ur'||lang==='pa')?'rtl':'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el=>{const key=el.dataset.i18n;if(translations[lang]?.[key])el.innerHTML=translations[lang][key];});
  $('areaTipText')?.setAttribute('dir',lang==='ur'?'rtl':'ltr');
  if(currentPrices) renderMarket(currentPrices);
  if(products.length) loadPriceCards();
  if(lastCalculation) renderCalculation(lastCalculation);
}

function addExtraRow(){
  const empty=$('extrasContainer').querySelector('.empty-extra'); if(empty) empty.remove();
  const index=extras.length; extras.push({name:'',bags_per_acre:0,price_per_bag:0});
  const row=document.createElement('div');row.className='extra-row';row.dataset.index=index;
  row.innerHTML=`<input type="text" maxlength="60" placeholder="${t('customName')}" aria-label="${t('customName')}" class="extra-name"><input type="number" min="0" step="0.1" placeholder="${t('bagsPerAcre')}" aria-label="${t('bagsPerAcre')}" class="extra-dose"><input type="number" min="0" step="1" placeholder="${t('pricePerBag')}" aria-label="${t('pricePerBag')}" class="extra-price"><button type="button" class="remove-extra" aria-label="${t('remove')}">×</button>`;
  $('extrasContainer').appendChild(row);
  row.querySelector('.remove-extra').addEventListener('click',()=>{row.remove();extras=extras.filter((_,i)=>i!==index);if(!$('extrasContainer').children.length)$('extrasContainer').innerHTML=`<p class="empty-extra">${t('noCustom')}</p>`;});
}
function getExtras(){return [...$('extrasContainer').querySelectorAll('.extra-row')].map(row=>({name:row.querySelector('.extra-name').value,bags_per_acre:Number(row.querySelector('.extra-dose').value||0),price_per_bag:Number(row.querySelector('.extra-price').value||0)})).filter(x=>x.name||x.bags_per_acre>0||x.price_per_bag>0);}

async function loadPriceCards(){
  const district=$('districtSelect').value||'Lahore';const crop=$('cropSelect').value||'wheat';const variety=$('riceVariety').value||'basmati';
  try{const data=await fetchJson(`/api/prices?district=${encodeURIComponent(district)}&crop=${encodeURIComponent(crop)}&variety=${encodeURIComponent(variety)}`);currentPrices=data;renderProducts(data.fertilizers);renderMarket(data.market);}
  catch(e){$('fertilizerPriceContext').textContent=e.message||t('error');}
}

function renderProducts(fertilizerData){
  if(!fertilizerData)return;
  const context=`${t('districtRef')}: ${safeText(fertilizerData.reference_city)} · ${t('dateLabel')}: ${dateText(fertilizerData.updated_at)} · ${safeText(fertilizerData.source_name)}`;
  $('fertilizerPriceContext').innerHTML=`<span class="price-dot"></span><span>${context}</span>`;
  $('productGrid').innerHTML=fertilizerData.products.map(p=>{
    const price=p.price===null?t('priceNotListed'):money(p.price);
    return `<article class="product-card" data-product-id="${p.id}" tabindex="0" role="button" aria-label="${safeText(p.name)} details">
      <div class="product-photo"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${safeText(p.image || p.fallback_image || '')}" data-fallback="${safeText(p.fallback_image || '/static/assets/custom-bag.svg')}" alt="${safeText(p.name)} fertilizer product bag"></div>
      <div class="product-info"><span class="product-category">${safeText(p.generic)}</span><h3>${safeText(p.name)}</h3><div class="product-grade">${safeText(p.formula)}</div><div class="product-price">${price}</div><div class="product-unit">${t('perBag')}</div><div class="product-region">${t('priceIn')}: ${safeText(p.price_city||p.district_reference_city)}</div><button class="product-button" type="button">${t('productDetails')} →</button></div>
    </article>`;
  }).join('');
  $('productGrid').querySelectorAll('.product-card').forEach(card=>{const open=()=>showProduct(card.dataset.productId,fertilizerData);card.addEventListener('click',open);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});const img=card.querySelector('img');img.addEventListener('error',()=>{if(img.dataset.fallback){img.src=img.dataset.fallback;img.dataset.fallback='';}});});
}

function showProduct(id,data){
  const p=data.products.find(x=>x.id===id);if(!p)return;
  const modalImage=$('modalImage');modalImage.onerror=()=>{modalImage.onerror=null;modalImage.src=p.fallback_image||'/static/assets/custom-bag.svg';};modalImage.src=p.image||p.fallback_image||'/static/assets/custom-bag.svg';modalImage.alt=`${p.name} fertilizer product bag`;
  const credit=$('modalImageCredit');if(p.image_source_url){credit.href=p.image_source_url;credit.textContent=`Photo source: ${p.image_source_name||'Product listing'}`;credit.classList.remove('hidden');}else{credit.classList.add('hidden');}
  $('modalProductName').textContent=p.name;$('modalGeneric').textContent=p.generic;
  $('modalPrice').textContent=p.price===null?t('priceNotListed'):money(p.price)+' '+t('perBag');
  $('modalFormula').textContent=p.formula;$('modalDescription').textContent=p.description;
  $('modalMeta').textContent=`${t('priceIn')}: ${p.price_city||p.district_reference_city} · ${t('dateLabel')}: ${dateText(data.updated_at)} · ${t('sourceNote')}: PBS`;
  $('productModal').classList.remove('hidden');
}

function renderMarket(market){
  if(!market)return;
  const status=market.is_live?t('live'):t('snapshot');$('marketStatus').textContent=status;
  // The headline is displayed in the familiar 40 kg maund unit. Source rows remain PKR / 100 kg.
  $('marketRateLarge').textContent=money(market.selected_rate_per_40kg);
  $('marketRateMaund').textContent=`${t('referenceMarket')}: ${safeText(market.selected_market||'Reported-market average')} · ${money(market.selected_rate_per_100kg)} / 100 kg`;
  $('marketSourceLine').textContent=`${market.source_name} · ${t('dateLabel')}: ${dateText(market.updated_at)}`;
  $('marketNote').textContent=market.is_live?`${market.markets.length} ${t('marketCoverage')}. ${market.district_match?'District-matched market rate.':t('averageRate')+'.'}`:market.status_note;
  $('marketTableBody').innerHTML=market.markets.map(row=>`<tr><td>${safeText(row.market)}</td><td>${money(row.fqp)} / 100 kg</td></tr>`).join('')||`<tr><td colspan="2">${t('noMarketRows')}</td></tr>`;
}

function renderCalculation(data){
  lastCalculation=data;
  $('resultsSection').classList.remove('hidden');
  $('resultCropChip').textContent=`${data.crop[0].toUpperCase()+data.crop.slice(1)} · ${data.district}`;
  $('summaryArea').textContent=`${Number(data.area_input).toLocaleString()} ${data.unit}`;
  $('summaryAreaAcres').textContent=`${data.area_acres.toLocaleString()} ${data.area_acres===1?'acre':'acres'}`;
  $('summaryCost').textContent=money(data.total_fertilizer_cost);
  $('summaryMarket').textContent=money(data.market.selected_rate_per_40kg);
  $('summaryMarketUnit').textContent=`${t('perMaund')} · ${dateText(data.market.updated_at)}`;
  $('summaryRevenue').textContent=data.gross_revenue_estimate===null?'—':money(data.gross_revenue_estimate);
  $('recommendationLabel').textContent=data.recommendation_label;
  $('tableTotal').textContent=money(data.total_fertilizer_cost);
  $('calculationNote').textContent=data.calculation_note;
  $('zoneNote').textContent=data.zone_note||'';
  $('fertilizerTableBody').innerHTML=data.fertilizer_lines.map(line=>`<tr><td><span class="table-product"><img loading="lazy" src="${safeText(line.image||line.fallback_image||'/static/assets/custom-bag.svg')}" data-fallback="${safeText(line.fallback_image||'/static/assets/custom-bag.svg')}" alt=""><span>${safeText(line.name)}</span></span></td><td>${line.required_bags} bags</td><td>${line.whole_bags_to_buy}</td><td>${line.price_per_50kg_bag===null?'—':money(line.price_per_50kg_bag)}</td><td>${line.estimated_purchase_cost===null?'—':money(line.estimated_purchase_cost)}</td></tr>`).join('');
  $('fertilizerTableBody').querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{if(img.dataset.fallback){img.src=img.dataset.fallback;img.dataset.fallback='';}}));
  renderMarket(data.market);
  $('resultsSection').scrollIntoView({behavior:'smooth',block:'start'});
}

$('calculatorForm').addEventListener('submit',async e=>{
  e.preventDefault();const button=$('calculatorForm').querySelector('button[type="submit"]');const old=button.innerHTML;button.disabled=true;button.innerHTML=t('loading');
  const payload={crop:$('cropSelect').value,district:$('districtSelect').value,area:$('areaInput').value,unit:$('unitSelect').value,soil:$('soilSelect').value,variety:$('riceVariety').value,expected_yield_maunds_per_acre:$('expectedYield').value,extras:getExtras()};
  try{const data=await fetchJson('/api/calculate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});renderCalculation(data);toast(t('calculated'));}
  catch(err){toast(err.message||t('error'));}finally{button.disabled=false;button.innerHTML=old;}
});

$('cropSelect').addEventListener('change',()=>{const isRice=$('cropSelect').value==='rice';$('riceVarietyField').classList.toggle('hidden',!isRice);$('soilField').classList.toggle('hidden',isRice);loadPriceCards();});
$('soilField').classList.toggle('hidden',$('cropSelect').value==='rice');$('riceVarietyField').classList.toggle('hidden',$('cropSelect').value!=='rice');
$('districtSelect').addEventListener('change',loadPriceCards);
$('addExtraButton').addEventListener('click',addExtraRow);
$('languageSelect').addEventListener('change',e=>applyLanguage(e.target.value));
$('mainSiteLink')?.addEventListener('click',e=>{if($('mainSiteLink').dataset.configured!=='true'){e.preventDefault();toast(t('mainSiteNotConfigured'));}});
$('modalClose').addEventListener('click',()=>$('productModal').classList.add('hidden'));
$('productModal').addEventListener('click',e=>{if(e.target===$('productModal'))$('productModal').classList.add('hidden');});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('productModal').classList.add('hidden');});

loadMeta().catch(error=>toast(error.message||t('error')));

// Share the Urdu/English choice with the main site.
(() => {
  const select = document.getElementById('languageSelect');
  select.addEventListener('change', () => localStorage.setItem('fasalGridLanguage', select.value));
  const saved = localStorage.getItem('fasalGridLanguage');
  if (saved && [...select.options].some(o => o.value === saved)) {
    select.value = saved;
    select.dispatchEvent(new Event('change'));
  }
})();
