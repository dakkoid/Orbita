# Орбита

[Сайт](https://dakkoid.github.io/Orbita/) · [Ролик](assets/orbita.mp4) · [Постер с QR-кодом, А3](assets/orbita-a3.png) · [Две модели Blender](source/Orbita.blend)

На первом экране можно вращать часы. Ролик находится после истории и запускается только по нажатию. Внизу страницы расположен постер с QR-кодом. Вертикальный свайп и колесо мыши листают страницу. Касание на первом экране меняет цвет дисплея, в демонстрации переключает режим, а в истории меняет эпоху. Кнопка под моделью возвращает исходный ракурс.

Переводчик использует встроенный разговорник, произношение зависит от голосов браузера. Погода и качество воздуха приходят из Open-Meteo. Ритм рассчитывается по нажатиям. План сохраняется в браузере. Зарядка и изменение формы экрана показаны в симуляции.

## Локальный запуск

В корне проекта выполните `python -m http.server 8080` и откройте `http://localhost:8080`. Сборка сайта не требуется.

## Производство ролика

В папке source находятся отдельные звуковые дорожки, текст с длительностью реплик, анимированный робот Спутник, сценарий съёмки, исходный постер и файл Blender с двумя моделями. Для повторной сборки в Windows нужны Python, Playwright, Chrome, NumPy, Pillow, resvg-py и FFmpeg с NVENC. Сначала запустите `python source/render.py`, затем `python source/film.py`. Для программного кодирования замените h264_nvenc и его параметры на libx264. Озвучка уже готова. Для её пересоздания скриптом voice.py нужны PyTorch с CUDA и файл модели Silero v5_ru.pt (голос baya) в source. Новые модели для Blender можно получить через extract.py и запуск model.py в Blender.

## Материалы

- [Three.js](https://threejs.org/) и [текстура Земли](https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg).
- Шрифт Manrope. Лицензии шрифта и Three.js в assets.
- Фотографии Unsplash — [ночные горы](https://images.unsplash.com/photo-1519681393784-d120267933ba), [долина](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b), [озеро](https://images.unsplash.com/photo-1470770841072-f978cf4d019e).
- [Прогноз и индекс качества воздуха Open-Meteo](https://open-meteo.com/).

Фотографии для новой версии — [Альпы](https://images.unsplash.com/photo-1458668383970-8ddd3927deed), [маршрут](https://images.unsplash.com/photo-1519904981063-b0cf448d479e), [лагерь](https://images.unsplash.com/photo-1510312305653-8ed496efae75), [восхождение](https://images.unsplash.com/photo-1491555103944-7c647fd857e6).

Для повторной сборки постера запустите из корня проекта `python source/print.py`. Нужны Chrome, Playwright, Pillow, qrcode и zxing-cpp. Скрипт проверяет QR-код на трёх размерах изображения.
