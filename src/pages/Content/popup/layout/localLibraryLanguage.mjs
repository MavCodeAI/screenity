export const LANGUAGES=[["en","English"],["ur","اردو"],["ps","پښتو"],["fa-AF","دری"]];
const strings={
en:["Local exports","Refresh","Completed video downloads from this extension. Files stay on your device.","Search exports","Loading…","No matching exports.","No completed exports yet.","Show in folder","Language","Unable to read local exports.","This export is no longer available."],
ur:["مقامی ویڈیوز","تازہ کریں","اس ایکسٹینشن سے ڈاؤن لوڈ کی گئی ویڈیوز۔ فائلیں آپ کے آلے پر رہتی ہیں۔","ویڈیو تلاش کریں","لوڈ ہو رہا ہے…","کوئی مماثل ویڈیو نہیں۔","ابھی کوئی مکمل ویڈیو نہیں۔","فولڈر میں دکھائیں","زبان","مقامی ویڈیوز پڑھنا ممکن نہیں۔","یہ ویڈیو اب دستیاب نہیں۔"],
ps:["ځايي ویډیوګانې","تازه کول","له دې اېکسټېنشن څخه ډاونلوډ شوې ویډیوګانې. فایلونه ستاسو په وسیله کې پاتې کېږي.","ویډیو ولټوئ","د پورته کېدو په حال کې…","ورته ویډیو نشته.","لا بشپړه ویډیو نشته.","په فولډر کې ښودل","ژبه","ځايي ویډیوګانې نه لوستل کېږي.","دا ویډیو نور نشته."],
"fa-AF":["ویدیوهای محلی","تازه‌سازی","ویدیوهای دانلودشده از این افزونه. فایل‌ها در دستگاه شما باقی می‌مانند.","جستجوی ویدیو","در حال بارگیری…","ویدیوی مطابق پیدا نشد.","هنوز ویدیوی تکمیل‌شده وجود ندارد.","نمایش در پوشه","زبان","خواندن ویدیوهای محلی ممکن نیست.","این ویدیو دیگر موجود نیست."]
};
const keys=["title","refresh","description","search","loading","noMatch","empty","show","language","loadError","missingError"];
export function libraryText(lang){return Object.fromEntries(keys.map((k,i)=>[k,(strings[lang]||strings.en)[i]]));}
