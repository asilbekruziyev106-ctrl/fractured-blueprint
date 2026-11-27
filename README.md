# Fractured Blueprint

Kod "Fractured Blueprint" YouTube kanali uchun: animatsiyalar, Remotion loyihasi va epizodlarni yig'uvchi skriptlar.

Videolar, ovozlar va rasmlar bu yerda **yo'q**. Ular Google Drive'da turadi, chunki GitHub 100 MB dan katta faylni qabul qilmaydi.

## Papkalar

| Papka | Ichida nima bor |
|---|---|
| `animations/` | HTML animatsiyalar (Tank 80-8, Scene 10, Scenes 15/17) |
| `remotion/` | Remotion loyihasi: HTML animatsiyalarni MP4 ga render qiladi |
| `episodes/01-itc-deer-park/` | 1-epizod skriptlari: Part 1-3 ni yig'ish, final video, Shorts |

## Videolar qayerda (media_path.txt)

Har bir epizod papkasidagi skriptlar `Audio\`, `Video\` va boshqa fayllarni **media papkasidan** oladi. Natijalar ham shu papkaga yoziladi.

Bu papkaning manzili `media_path.txt` faylida bitta qator bo'lib yoziladi. Bu fayl Git'ga tushmaydi, chunki har bir kompyuterda manzil boshqacha bo'lishi mumkin. Namuna `media_path.example.txt` faylida.

Misol:

```
F:\GoogleDrive\Fractured Blueprint\01.ITC Deer Park Tank Fire (2019)
```

## Google Drive sozlamasi

Drive for desktop: **⚙ → Настройки → Google Диск → "Синхронизировать файлы"**, papka **`F:\GoogleDrive`**.
C: ga qo'ymang (joy kam). "Компьютер" bo'limida hech qanday papka tanlamang: u faqat bir tomonga yuklaydi.

## Yangi kompyuterda birinchi marta

1. Quyidagilarni o'rnating: Git, Python 3.10+, FFmpeg, Node.js 20+, Google Drive for desktop.
2. Python kutubxonasini o'rnating:
   ```powershell
   pip install pillow numpy
   ```
3. Kodni yuklab oling:
   ```powershell
   git clone https://github.com/<akkaunt>/fractured-blueprint.git F:\GitHub\fractured-blueprint
   ```
4. Remotion kutubxonalarini o'rnating:
   ```powershell
   cd F:\GitHub\fractured-blueprint\remotion
   npm install
   ```
5. `episodes\01-itc-deer-park\media_path.example.txt` dan nusxa oling, nomini `media_path.txt` qiling va ichiga shu kompyuterdagi Drive manzilini yozing.

## Har kuni ishlash tartibi

Ishni **boshlashdan oldin**, oxirgi o'zgarishlarni oling:

```powershell
cd F:\GitHub\fractured-blueprint
git pull
```

Ishni **tugatgandan keyin**, o'zgarishlarni yuklang:

```powershell
git add .
git commit -m "Nima o'zgarganini qisqa yozing"
git push
```

Videolar Drive orqali o'zi sinxronlanadi. Faqat boshqa kompyuterda ishlashdan oldin Drive yuklashni tugatganiga (yashil belgi) ishonch hosil qiling.

## Skriptlar

`episodes\01-itc-deer-park` papkasida:

```powershell
python assemble_part1.py
python assemble_part2.py
python assemble_part3.py
python merge_final_video.py
python create_shorts.py
```

Remotion render (`remotion` papkasida):

```powershell
npx remotion render src/index.ts Scene10 out/scene10_1080p60.mp4 --codec h264 --crf 16 --timeout=90000
```

HTML animatsiyani o'zgartirsangiz, Remotion fayllarini qayta yarating:

```powershell
node extract_scene.mjs ..\animations\scene-10.html src scene10
node extract_s1517.mjs ..\animations\scenes-15-17.html src
```
