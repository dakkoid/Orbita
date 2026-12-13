# Орбита

[Сайт](https://dakkoid.github.io/Orbita/) · [Ролик](assets/orbita.mp4) · [Две модели Blender](source/Orbita.blend)

Перетаскивайте часы для вращения. Касание на главной переключает эпоху, а на странице возможностей открывает следующий режим. Кнопка под моделью возвращает исходный ракурс.

Переводчик использует встроенный разговорник, произношение зависит от голосов браузера. Погода и качество воздуха приходят из Open-Meteo. Ритм рассчитывается по нажатиям. План сохраняется в браузере. Зарядка и изменение формы экрана показаны в симуляции.

## Локальный запуск

В корне проекта выполните `python -m http.server 8080` и откройте `http://localhost:8080`. Сборка сайта не требуется.

## Производство ролика

В папке source находятся отдельные звуковые дорожки, текст с длительностью реплик, персонаж, сценарий съёмки, исходный постер и файл Blender с двумя моделями. Для повторной сборки в Windows нужны Python, Playwright, Chrome, NumPy, Pillow, resvg-py и FFmpeg с NVENC. Сначала запустите `python source/render.py`, затем `python source/film.py`. Для программного кодирования замените h264_nvenc и его параметры на libx264. Озвучка уже готова. Для её пересоздания скриптом voice.py нужны PyTorch с CUDA и файл модели Silero v5_ru.pt в source. Новые модели для Blender можно получить через extract.py и запуск model.py в Blender.

## Материалы

- [Three.js](https://threejs.org/) и [текстура Земли](https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg).
- Шрифт Manrope. Лицензии шрифта и Three.js в assets.
- Фотографии Unsplash — [ночные горы](https://images.unsplash.com/photo-1519681393784-d120267933ba), [долина](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b), [озеро](https://images.unsplash.com/photo-1470770841072-f978cf4d019e).
- [Прогноз и индекс качества воздуха Open-Meteo](https://open-meteo.com/).
