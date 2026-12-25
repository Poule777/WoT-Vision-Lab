WoT Vision Lab 1.3   |   Windows x64   |   RU / EN   |   25.12.2026


PRE-RELEASE REVIEW / ПРЕДВАРИТЕЛЬНАЯ ВЕРСИЯ
This package is source-available under the custom noncommercial LICENSE; not GPL/open source. Commercial software use and public modified distributions are restricted; monetized videos, reviews and streams are permitted under LICENSE. Third-party notices apply independently. The 1,048-vehicle third-party catalog is excluded; use manual input. Windows launch and core UI were manually smoke-tested on 2026-12-25; no security or legal certification is claimed.

1.3 · Расчёт экипажа / Crew estimates
Для AMX 29 Bélier с базой 390 м проверь Разведку, Радиоперехват, Боевое
братство и Крепкий кофе. С вентиляцией +6% расчёт даёт около 451 м,
если командир выполняет роль радиста. При отдельном радисте включи
соответствующую опцию. Уточни распределение ролей в клиенте.
Оценка по модели iyouxin.eu использует долю 0,43 для влияния экипажа
на обзор и средний командирский бонус для маскировки. Для машин без
профиля принято 4 человека. Укажи итоговый обзор из ангара для прямой
подстановки. Для автоматического расчёта оставь 0. Скорость указывай
до Идеального заряда. Если она уже итоговая, отключи этот навык.
Старые сборки могут дать немного другие результаты после пересчёта навыков.

The crew model estimates view and concealment using the iyouxin.eu approach.
Check crew roles in the garage. Manual vehicles assume four crew members.
Set garage view to 0 for calculation or enter final metres to override view.
Enter base velocity before Perfect Charge. Recalculated perks may change
previous results. Only enable conditional perks when active.

Обновление с 1.0–1.2
1. Сохрани нужный сценарий в старой версии. Если у тебя есть сборки,
   выбери «Мои сборки» → «Экспорт JSON». Положи копию вне папки программы.
2. Закрой приложение. Полностью извлеки новый архив во временную папку.
3. Скопируй содержимое распакованной папки WoTVisionLab в прежнюю папку
   приложения с заменой файлов. Сохрани прежний путь к программе.
4. Запусти WoTVisionLab.exe. В заголовке окна должна быть версия 1.3.
   Если список пуст, открой «Мои сборки» → «Импорт» и выбери копию JSON.
   Если сборки уже на месте, повторный импорт создаст дубликаты.
   Совместимость всех экспортов 1.0–1.2 не проверена. Если импорт отклонён
   (например, нет скорости снаряда), не удаляй исходный JSON или профиль.
   Закрой старые версии перед запуском новой.

Защита сборок
При повреждённой коллекции, конфликте окон или недоступной блокировке записи
изменения остаются в памяти. Открой «Мои сборки» и экспортируй JSON до закрытия.
Если старые данные не прочитались, кнопка «Выгрузить исходные данные» сохраняет
необработанное значение отдельно. Это резервная копия, не готовый импорт.

Первый запуск
Распакуй архив целиком. Оставь WoTVisionLab.exe, WebView2Loader.dll,
WoTVisionLab.html и папку notices рядом. Дважды нажми на EXE.
Установщик и права администратора не требуются. EXE без цифровой подписи.
Окно использует установленную среду Microsoft Edge WebView2 Runtime.
Если среда недоступна, можно открыть WoTVisionLab.html в Edge или Chrome.
Сайт Microsoft https://developer.microsoft.com/microsoft-edge/webview2/
У браузера и EXE разные хранилища. Профиль EXE находится в
%LOCALAPPDATA%\WoTVisionLab. Для переноса данных используй JSON.

Что проверить
• RU / EN вверху меняет язык без сброса полигона. Выбор запоминается.
• Выбери машины слева и справа. Зелёный — с какой дистанции ты видишь
  противника. Красный — с какой тебя видит противник. Так же в таблицах.
• Перетащи танк или метку куста вдоль линии. Стрелки ← → дают шаг 1 м,
  с Shift шаг 10 м. У каждого куста свой опорный танк. Нажатие на куст
  открывает числовой ввод. За пределами линии куст не учитывается.
• В исходном примере 456 м обзора, 8% маскировки после выстрела
  и остаток 10% от ближнего куста дают 382,92 м. «За кустом» даёт
  220,52 м. Допущение об остатке меняется в «Укрытие» → «Настроить».
• «Дистанция выстрела» ищет ближайшую позицию до 565 м с заданным
  запасом. Приоритет у своего засвета. Если он невозможен, потребуется
  союзный засвет. Применение включает «Выстрел» и меняет дистанцию.
• «Таймер» показывает, сколько времени тебя видят после последнего
  обнаружения. Меняй длительность контакта и навыки. Это учебный пример.
• «Сравнение» оставляет тот же танк, противника и укрытия. Настрой оба
  варианта, возьми оборудование из сохранённого сценария, сравни разницу.
  «Сохранить» в этом разделе сохраняет выбранный вариант вместе с полигоном.
• Если уже ввёл итоговые данные из ангара, отключи повторные бонусы.
  Сеть и стереотруба в модели требуют 3 с неподвижности. Ввод поправок
  полевой модернизации ручной. Проверь слоты и итоговые цифры в клиенте.

Скорость снаряда
Нажми «Полёт» под большим числом или измени «Скорость снаряда» в окне
оборудования. Время обновляется при вводе. Нажми «Применить».
На 397 м при 600, 1000 и 2000 м/с оценка равна 0,662, 0,397 и 0,199 с.
Дистанция делится на скорость. Траектория и замедление не учитываются.
Выстрел снижает маскировку при стрельбе. Скорость снаряда не входит
в формулу обнаружения. Для другого орудия проверь маскировку при выстреле.

Добивание
Нажми «Добивание» рядом с дистанцией. Ориентир iyouxin равен скорости
снаряда в м/с, делённой на 6, минус 5 м. Это оценка с допущением 1/6 с.
Если цель единственная, кто может тебя засветить, и снаряд уничтожит её
до ближайшей проверки, есть шанс избежать засвета. Гарантии нет.
Уже действующий засвет не пропадает при уничтожении цели.
Для WZ-219 с кустом 50% в 20 м и противником с обзором 456 м без CVS
выбери 200 м. На 1000 м/с полёт занимает 0,200 с, ориентир 161,67 м.
На 2000 м/с полёт занимает 0,100 с, ориентир 328,33 м. Интервал 187–240 м
показывает, где разница может иметь значение при быстром снаряде.
Проверь, что цель видна по союзному засвету, если сам её не светишь.
Методика https://iyouxin.eu/info

Точность
Исторически проверялись профили iyouxin.eu; в этой версии каталог удалён.
Старые успешно загруженные сборки используют сохранённые значения.
Для новых сценариев введи обзор, маскировку и скорость вручную,
используя данные ангара. Сверяй параметры и не удваивай бонусы.
Приоритет у значений из ангара. Пороги относятся к новому засвету одним
наблюдателем. Рельеф, частичная видимость, другие танки и серверные
интервалы не моделируются. Программа работает локально без связи с игрой.
Неофициальная утилита для WoT PC. World of Tanks принадлежит Wargaming.
Информация об источниках в справке приложения. Лицензии в notices.

ENGLISH

Upgrade from 1.0–1.2
1. Save your scenario. In My builds, export a JSON backup outside the app folder.
2. Close the app and extract the full ZIP into a temporary folder.
3. Copy the contents of WoTVisionLab over your old files, keeping the same path.
4. Run WoTVisionLab.exe. Select EN at the top. Import your JSON backup only
   if the list is empty. Repeated imports add duplicate entries.
   Compatibility with every 1.0–1.2 export is unverified. If import rejects
   one (for example, if shell velocity is absent), retain the original JSON
   and profile. Close older versions before opening the new build.

Build storage protection
If the stored collection is unreadable, another window changed it, or safe
locking is unavailable, changes stay in memory. In My builds, export JSON
before closing. Export original data preserves unreadable raw storage
separately for recovery; it is not an import-ready file.

First launch
Extract all files to one directory. Keep WoTVisionLab.exe, WebView2Loader.dll,
WoTVisionLab.html and notices together. Run WoTVisionLab.exe on Windows x64.
No installer or administrator rights required. The EXE is unsigned.
It uses Microsoft Edge WebView2 Runtime. If unavailable, open the local HTML
in Edge or Chrome. Browser storage is separate. Use JSON to transfer builds.

Quick checks
• RU / EN keeps the current scenario and remembers the language.
• Green shows your spotting range. Red shows the enemy's spotting range.
• Drag vehicle and bush markers horizontally. Arrow keys move by 1 m, Shift
  by 10 m. Click a bush for exact inputs. Offsets follow the selected tank.
• The example combines 8% firing concealment with 10 percentage points of
  foliage against 456 m view range. Expect 382.92 m or 220.52 m behind a bush.
• Shot planner scans whole metres to 565 m, prioritising your own spotting.
  If no overlap exists, allied spotting is required. Apply to set firing and range.
• Timer simulates contact and visibility after the last spot with adjustable perks.
• Compare uses identical base stats, opponents and cover. Edit both builds or
  load equipment from saved scenarios. Save lets you choose either version.
• Use final garage values with extra bonuses off. Binoculars and camouflage
  nets need 3 s stationary. Set field adjustments manually and check the slots.
• Click Flight or edit shell velocity in equipment. At 397 m, 600 / 1000 / 2000 m/s
  give 0.662 / 0.397 / 0.199 s. This assumes constant speed and straight flight.
  Shell velocity does not change firing concealment or the detection threshold.

Finishing shot uses the iyouxin estimate of velocity / 6 minus 5 metres.
It assumes a lethal impact before the next spot by the only observer.
Actual server timing is unknown. It cannot cancel a previous spot.
The interval includes only distances where the shooter starts hidden,
can be spotted after firing and meets the timing estimate. No guarantee.
Method https://iyouxin.eu/info

Previously checked iyouxin.eu profiles are not included in this version.
Successfully loaded legacy builds retain their saved values. For new scenarios,
enter view range, concealment and shell velocity manually using garage data.
Crew and gear calculations are estimates. Only new detection by one
observer on a single sight line is simulated. Terrain, partial exposure, other
vehicles and server polling are excluded. The app runs offline, independently
of the game. World of Tanks belongs to Wargaming. See notices for licences.
