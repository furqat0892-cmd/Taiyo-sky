# Membrana hisobchisi (Android) v14.0

**v14.1:** kutubxona kartasida reja va fasad rasmi ko'rinadi.

**v14:** "Mashhur loyihalar kutubxonasi" (v14.js): Jawaharlal Nehru stadioni, Stade Vélodrome, Denver Jeppesen terminali, Haj terminali (bitta chodir). Ma'lum raqamlar va taxminlar alohida belgilanadi, ilova hisoblagan maydon e'lon qilingan maydon bilan taqqoslanadi.

# v13.1

**v13.1:** tillar qatori sarlavhada ustma-ust tushmaydi; WebView tizim shrift kattaligiga bog'liq emas (`textZoom=100`); Hisobot va Sozlamalar bo'limlari chetga yopishmaydi; bo'lim tugmalari sig'adi; keng jadvallar kartada suriladi.

# v13.0

**v13:** futuristik Taiyo dizayni (v13.css); kirish menyusi birlashtirildi (1 tayyor loyiha, 2 shakl, 3 o'lcham); sarlavha scroll paytida titramaydi; intro tugagach oppoq ekran yo'q (sahifa intro orqasida yuklanadi, `appReady` signali).

# v11

**v11 o'zgarishlari (design engineer uchun):**
- Yangi bo'lim **Detal va montaj**: yuk kombinatsiyalari (ULS/SLS), chok va qisqich (bolt oralig'i) tekshiruvi, tayanch reaksiyalari (ustun, ko'tarilish, poydevor, chekka kabel), tarang berish bosqichlari (cho'zish, domkrat kuchi), suv to'planishi (qiyalik). Hisobotga ham kiradi.
- **Montaj detal chizmalari** (v12.js): qisqich kesimi va rejasi, burchak plastinasi, ustun poydevori, chok. SVG va DXF (Rhino, AutoCAD, mm, qatlamlar) sifatida saqlanadi.
- Olib tashlandi: xarajat/foyda, risk va Monte-Karlo, solishtirish, iqlim, quyosh, AI yordamchi, valyuta, realistik 3D/video, **5D** (3D bilan bir xil edi).
- Hisobot endi muhandislik hisoboti (narxsiz).
- Taxminlar (chok koeffitsienti 0.8, ishqalanish 0.3, chegara qiyalik 10°) bo'limning o'zida o'zgartiriladi. Konsept darajasi; yakuniy hisob uchun FEM va ta'minotchi ma'lumoti kerak.

# Membrana hisobchisi (Android) v5.0

Tillar: O'zbekcha, English, 日本語 (yuqori o'ng burchakdagi UZ / EN / 日本語 tugmalari). Yangi dizayn, 5D ko'rinish.

Membranali konstruksiyalar uchun hisobchi: o'lcham, kuchlanish tekshiruvi, kirim-chiqim, risklar (Monte-Karlo) va 5D ko'rinish (3D + vaqt + xarajat). v2: "Hisob" va "Usul" bo'limlari (Taiyo Kogyo va jahon amaliyoti, manbalar bilan).
Internet kerak emas, hammasi telefonning o'zida ishlaydi.

## Tuzilma

| Joy | Nima |
|---|---|
| `app/src/main/assets/index.html` | **Butun dastur shu yerda** (hisoblar, narxlar, dizayn) |
| `app/src/main/assets/three.min.js` | 3D kutubxonasi (three.js r128, MIT litsenziya) |
| `app/src/main/java/.../MainActivity.kt` | Faqat index.html'ni ochadi |
| `build.gradle.kts` (ildizda) | 4 qatorli plugins fayli. **Ichiga boshqa narsa qo'shmang** |
| `app/build.gradle.kts` | Ilova sozlamalari. Ildizdagi bilan adashtirmang |
| `.github/workflows/build.yml` | "Build APK" workflow |

## GitHub'ga yuklash (Termux)

1. GitHub'da yangi bo'sh repo oching (masalan `membrana-hisobchisi`).
2. Zipni Termux'ga ulashing (Share) yoki `~/downloads` ga tushiring, keyin:

```
cd ~/downloads
unzip -o membrana-hisobchisi.zip -d ~/membrana
cd ~/membrana/membrana-hisobchisi
git init
git add .
git commit -m "v3"
git branch -M main
git remote add origin https://github.com/FOYDALANUVCHI/membrana-hisobchisi.git
git push -u origin main
```

(`FOYDALANUVCHI` o'rniga o'z GitHub nomingizni yozing.)

3. GitHub'da **Actions** bo'limiga kiring, "Build APK" tugagach (taxminan 3-5 daqiqa) pastdagi **Artifacts** dan `Membrana-Hisobchisi-APK` ni yuklab oling, ichidan `app-debug.apk` ni telefonga o'rnating.

## O'zgartirish

- **Narx va koeffitsientlar:** `index.html` ichida `const DEF=()=>` qismidagi `price` va `types` qiymatlari.
- **Risklar ro'yxati:** `const RISKS=[` qismi.
- **Yangi shakl:** `function build(s)` ichiga yangi `else if` bloki qo'shiladi.
- O'zgartirgach `git add . && git commit -m "yangilash" && git push`. APK avtomatik qayta yig'iladi.

## Eslatma

Hisoblar taxminiy konsept darajasida. Yakuniy o'lcham, kuchlanish va narxni muhandis hisobi hamda ta'minotchi taklifi bilan tasdiqlang.

## Tarjima qo'shish

`index.html` ichida `const I18N=` bo'limi: kalit o'zbekcha matn, qiymat tarjima. `{}` raqam yoki nom o'rnini bildiradi, tarjimada `{1}`, `{2}` yoziladi.


## v5.0 tuzilma
Bo'limlar 5 ta: Loyiha (Kiritish, O'lchamlar, Variantlar), Muhandislik (Kuchlanish, Ilg'or tahlil), Xarajat (Pul oqimi, Risk), 3D / 5D, Ma'lumot (usullar va manbalar).
Tepada doimiy "Tekshiruv" holati: kuchlanish zaxirasi va tarang yo'qolishi. Variantlar telefonda saqlanadi (8 tagacha).
Narxlar yoniga manba va ishonch darajasi qo'yilgan (Xarajat > Pul oqimi > "Narxlar qayerdan olingan").


## v6.0 yangiliklari
- **Erkin shakl**: murakkab kesim uchun chegara nuqtalari (x, y, h) va ichki ustunlar jadvali. Dastur soddalashtirilgan muvozanat yuzasini quradi (haqiqiy form-finding emas).
- **Eksport**: 3D to'r (OBJ, 3ds Max/Rhino/Blender uchun) va kesish ro'yxati (CSV). Android'da fayl Yuklashlar papkasiga saqlanadi (MainActivity.kt ichidagi AndroidApp ko'prigi).

## v7.0 yangiliklari: Model bo'limi (Revit'dan kerakli funksiyalar)
Pastki menyuda "Model" bo'limi: 3D / 5D, Chizmalar, Elementlar, Varaq.
- **Chizmalar**: reja (balandlik rangi, to'r chiziqlari, o'lchamlar), fasad va kesim (kesim joyini surish mumkin). Hammasi modeldan avtomatik chiziladi.
- **Elementlar**: mato polosalari, ustunlar, tayanch plitalar, poydevorlar va kabel jadvali; modelni qoidalar bo'yicha tekshirish; material hajmi; CSV.
- **Varaq**: A3 varaq (reja, fasad, kesim, ko'rsatkichlar, shtamp), haqiqiy masshtabda. SVG va DXF (AutoCAD) eksport.
- Jonli dizayn: chizma chiziladigan animatsiya, bo'limlar silliq ochiladi.

## v8.5: kino sifatidagi 3D
- Yangi "Kino" yoritish rejimi (boshlang'ich): osmon, bulutlar, quyosh, tuman, tog'lar, yumshoq soyalar.
- Yer qatlamlari bir-birining ustiga tushib "o'chib qolish" xatosi tuzatildi (kamera chuqurlik oralig'i va qatlam balandliklari).
- Avto-aylanish qaytarildi: ekranga tegsangiz to'xtaydi, 5 soniyadan keyin o'zi davom etadi.
- Tasvir sifati: Oddiy, Yuqori, Ultra (kino rang, donadorlik, yaltirash). Telefon sekin ishlasa, sifat o'zi pasayadi.
- Kino ramka (keng ekran qora chiziqlar) va stadion yoritgich ustunlari.

## v8.6: material tanlash va kamera yo'li
- 3D bo'limida membrana rangi, yaltirash, shaffoflik va ustun/kabel materiali (Oq, Po'lat, Qora, Oltin).
- Kamera yo'li: kadrlar qo'shib, silliq harakatni ko'rish va videoga yozish (Movies/TaiyoSky). Kadr bo'lmasa, loyiha atrofida to'liq aylanadi.

## v9.0: form-finding, xaritalar va bichim naqshi (Rhino/Grasshopper'dan kerakli qismi)
Erkin shakl bo'limiga uchta yangi blok qo'shildi (yangi fayl: `v9.js`).
- **Form-finding**: oldindan tortilgan matoning muvozanat shakli dinamik relaksatsiya bilan hisoblanadi (Kangaroo'dagi kabi). Arqoq/ip taranglik nisbati, arqoq yo'nalishi va erkin chegara arqoni (chekka ichkariga egilishi) sozlanadi.
- **Tahlil xaritasi**: qiyalik (suv to'planishi), egrilik, qor yuki va shamol so'rishi zaxirasi (yuk = taranglik × egrilik), yoyilma deformatsiyasi. Xarita sahifada va 3D bo'limida membrana ustida ko'rinadi. Bu dastlabki loyiha uchun taxminiy hisob, qurilish hisobi emas.
- **Bichim naqshi**: membrana tasmalarga bo'linadi (mato eniga qarab), har tasma tekislikka yoyiladi, kompensatsiya beriladi. SVG va DXF (mm) eksport, tikuv chiziqlari 3D da ko'rinadi. Ustun uchi yaqinidagi panellar qizil belgilanadi (naqsh taxminiy).
- Form-finding yangi erkin shakllarda standart holatda yoqilgan; o'chirsangiz eski oddiy interpolyatsiya ishlaydi.

## v9.1: menyu tuzatishi
- Ko'p tugmali menyular (yoritish rejimi va boshqalar) ekran kengligidan chiqib ketmaydi: tugmalar ikki qatorga o'tadi, ko'k tanlov o'z joyida turadi.
- Tugma bosilganda ko'k rang darrov o'zgaradi, og'ir 3D qayta hisobi undan keyin bajariladi (qotish kamaydi). Form-finding sozlamalari ham kechiktirib hisoblanadi.

## v9.2
- Yangi shakl "Daraxt-barg" (markaziy tana + 2 qavat barg) va namuna "Saudiya: daraxt-barg (Sidra)" (taxminiy o'lchamlar).
- Saudiya hududi uchun iqlim eslatmasi (issiqlik, UV, qum; SBC 301 bo'yicha tasdiqlash).

## v9.3
- "Haqiqiy rasm (AI)": 3D ko'rinishdan ekran rasmi olinib, Gemini rasm modeliga yuboriladi; natija telefonga saqlanadi (internet va "AI" bo'limidagi API kalit kerak).

## v9.4
- "Loyiha rasmlari": telefondan rasm (Gemini/ChatGPT natijasi) qo'shish; tanlangan rasm hisobotning tepasiga qo'yiladi. Rasmlar telefonda saqlanadi.
- Android: rasm tanlash oynasi (MainActivity.onShowFileChooser).

## v9.5
- "Daraxt-barg" shakli 3 qavatli qilindi (keng pastki, o'rta, tik yuqori barglar); namuna 34 m, Hb 7, Hr 12.

## v10.0
- "Yuklama tahlili" (3D bo'limi): shamol bosimi/so'rishi, qor va qor+shamol holatlari. Natija: eng katta siljish, taranglik, bo'shashgan/ajin maydon, tayanch reaksiyalari, ag'darish momenti.
- 3D da rangli xarita (siljish, taranglik, bo'shashish), siljigan shakl va reaksiya o'qlari.
- Yadro: oldindan tortilgan membrananing (CST, to'liq Lagrange) dinamik relaksatsiyasi; shaklga mos oldindan taranglik avtomatik topiladi. Taxminiy.

## v10.1
- **Bichim qo'shimchalari** (erkin shakldan tashqari barcha shakllar): chok zaxirasi (mm), panel raqami va o'lchami, ip yo'nalishi strelkasi, mato rulonida joylashtirish (rulon uzunligi, mato sarfi, chiqindi %, rulonlar soni, material narxi). SVG va DXF (CUT / SEW / LABEL qatlamlari) eksport.
- **Optimallashtirish**: balandlik (Hr, Hb) bo'yicha 35 gacha variant tez hisoblanadi (narx, zaxira η, maydon), rangli xarita; eng yaxshi 3 tasi uchun to'liq yuklama tahlili; eng yaxshisi uchun oldindan taranglik tanlanadi. Maqsad: eng arzon / eng ishonchli / muvozanat. "Qo'llash" tugmasi natijani loyihaga o'tkazadi.
- Taxminiy, konsept darajasida. Yuklama tahlili yaqinlashmasa (masalan erkin chekkali arka), dastur buni aytadi.

## v10.2
- 3D oynada yangi **Render** yorug'lik rejimi: quyosh botishi osmoni, suv oynasi va membrananing suvdagi aksi (stencil), markaziy tosh orol, ko'prik yo'llari, chiroqlar (yaltirash bilan), odamlar va palmalar. Tanlanganda sifat "cine" ga va kamera mos burchakka o'tadi. Stadion shaklida suv chizilmaydi.

## v10.3
- "Loyiha" bo'limidagi namunalar menyusi tartibga solindi: "Shakl namunalari" (faqat shakl) va "Mamlakat loyihalari" (shakl + iqlim + material), mamlakatlar bayroq belgisi bilan. 3 tilda.
