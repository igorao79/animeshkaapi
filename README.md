# Animeshka API - Backend сервер для стриминга аниме

**Animeshka API** - это REST API сервер для предоставления информации об аниме и стриминга видео контента. Сервер разработан для работы с фронтенд приложениями и поддерживает эффективный видео стриминг с помощью HTTP range requests.

## 🚀 Быстрый старт

### Установка
```bash
npm install
```

### Запуск
```bash
# Продакшн режим
npm start

# Режим разработки (с автоперезагрузкой)
npm run dev
```

Сервер запускается на порту **3001** и доступен по адресу `http://localhost:3001`

---

## 📁 Структура проекта

```
animeshka-api/
├── server.js              # Основной Express сервер
├── package.json           # Зависимости и скрипты
├── animes/                # Папка с видео файлами
│   └── [anime-slug]/      # Slug аниме (например: deathnote)
│       └── [season]/      # Номер сезона (1, 2, 3...)
│           └── [episode].mp4  # Видео файл эпизода
├── pics/                  # Папка с постерами и изображениями
└── README.md              # Этот файл
```

### Структура папки animes/

```
animes/
├── deathnote/          # Slug аниме: deathnote
│   ├── 1/             # Сезон 1
│   │   ├── 1.mp4      # Эпизод 1
│   │   ├── 2.mp4      # Эпизод 2
│   │   └── 37.mp4     # Эпизод 37
│   └── 2/             # Сезон 2
│       ├── 1.mp4      # Эпизод 1
│       └── 2.mp4      # Эпизод 2
├── naruto/            # Другое аниме
│   └── 1/
│       ├── 1.mp4
│       └── 2.mp4
└── ...
```

---

## 📡 API Структура

### Базовый URL
```
http://localhost:3001
```

### Доступные эндпоинты

#### 🔍 Проверка статуса сервера
**GET** `/api/ping`

**Ответ:**
```json
"pong"
```

#### 📋 Получение списка аниме
**GET** `/api/anime`

**Описание:** Возвращает массив всех доступных аниме с полной информацией.

**Пример запроса:**
```bash
curl http://localhost:3001/api/anime
```

**Пример ответа:**
```json
[
  {
    "id": "7",
    "title": "Тетрадь смерти",
    "description": "Умный старшеклассник Лайт Ягами находит тетрадь...",
    "poster": "http://localhost:3001/pics/deathnote.webp",
    "genres": ["Триллер", "Психологический", "Драма"],
    "status": "completed",
    "year": 2006,
    "seasons": [
      {
        "id": "s1",
        "number": 1,
        "episodes": [
          {
            "id": "ep1",
            "number": 1,
            "title": "Перерождение",
            "duration": 24,
            "videoUrl": "http://localhost:3001/videos/deathnote/1/1.mp4"
          }
        ]
      }
    ]
  }
]
```

#### 🎯 Получение информации об аниме
**GET** `/api/anime/:id`

**Параметры:**
- `id` (string) - ID аниме

**Пример запроса:**
```bash
curl http://localhost:3001/api/anime/7
```

**Пример ответа:** см. пример выше для конкретного аниме.

#### 📹 Проверка существования видео файла
**GET** `/api/video/exists`

**Query параметры:**
- `path` (string) - путь к видео файлу относительно `/videos/`

**Пример запроса:**
```bash
curl "http://localhost:3001/api/video/exists?path=/videos/deathnote/1/1.mp4"
```

**Пример ответа:**
```json
{
  "exists": true
}
```

#### 🎬 Стриминг видео
**GET** `/videos/*path*`

**Описание:** Отдает видео файл с поддержкой HTTP range requests для эффективного стриминга.

**Параметры:**
- `path` (string) - путь к видео файлу в папке animes/

**Пример запроса:**
```bash
curl "http://localhost:3001/videos/deathnote/1/1.mp4" \
  -H "Range: bytes=0-1023"
```

**Заголовки ответа:**
```
Content-Type: video/mp4
Content-Range: bytes 0-1023/1048576
Accept-Ranges: bytes
```

#### 🖼️ Статические файлы
**GET** `/animes/*path*` - Доступ к видео файлам
**GET** `/pics/*path*` - Доступ к изображениям и постерам

---

## 🔧 Как делать запросы

### JavaScript (Fetch API)

```javascript
// Получение списка аниме
async function getAnimeList() {
  try {
    const response = await fetch('http://localhost:3001/api/anime');
    const anime = await response.json();
    return anime;
  } catch (error) {
    console.error('Ошибка при получении списка аниме:', error);
  }
}

// Получение конкретного аниме
async function getAnimeById(id) {
  try {
    const response = await fetch(`http://localhost:3001/api/anime/${id}`);
    const anime = await response.json();
    return anime;
  } catch (error) {
    console.error('Ошибка при получении аниме:', error);
  }
}

// Проверка существования видео
async function checkVideoExists(videoPath) {
  try {
    const response = await fetch(
      `http://localhost:3001/api/video/exists?path=${encodeURIComponent(videoPath)}`
    );
    const result = await response.json();
    return result.exists;
  } catch (error) {
    console.error('Ошибка при проверке видео:', error);
  }
}
```

### HTML5 Video с API

```html
<video id="anime-player" controls>
  Ваш браузер не поддерживает видео.
</video>

<script>
async function loadEpisode(animeSlug, season, episode) {
  const videoUrl = `http://localhost:3001/videos/${animeSlug}/${season}/${episode}.mp4`;

  // Проверяем существование файла
  const exists = await checkVideoExists(`/videos/${animeSlug}/${season}/${episode}.mp4`);

  if (exists) {
    const video = document.getElementById('anime-player');
    video.src = videoUrl;
    video.load();
  } else {
    console.error('Видео файл не найден');
  }
}
</script>
```

### React/Next.js интеграция

```javascript
// hooks/useAnime.js
import { useState, useEffect } from 'react';

export function useAnimeList() {
  const [anime, setAnime] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:3001/api/anime')
      .then(response => response.json())
      .then(data => {
        setAnime(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err);
        setLoading(false);
      });
  }, []);

  return { anime, loading, error };
}

// Компонент для отображения аниме
function AnimeCard({ anime }) {
  return (
    <div className="anime-card">
      <img src={anime.poster} alt={anime.title} />
      <h3>{anime.title}</h3>
      <p>{anime.description}</p>
      <div className="genres">
        {anime.genres.map(genre => (
          <span key={genre} className="genre-tag">{genre}</span>
        ))}
      </div>
    </div>
  );
}
```

---

## ⚙️ Конфигурация

### Переменные окружения
- `PORT` - порт сервера (по умолчанию: 3001)

### CORS
Сервер настроен с открытой CORS политикой для удобства разработки:
```javascript
{
  origin: '*',
  credentials: true
}
```

---

## 📋 Статусы ответов

- **200** - Успешный запрос
- **206** - Частичный контент (для range requests)
- **400** - Неверный запрос (отсутствуют обязательные параметры)
- **404** - Ресурс не найден
- **500** - Внутренняя ошибка сервера

---

## 🎯 Следующие шаги

1. **Добавить базу данных** для хранения метаданных аниме
2. **Реализовать аутентификацию** пользователей
3. **Добавить кеширование** для улучшения производительности
4. **Реализовать поиск** по аниме
5. **Добавить поддержку субтитров**

---

## 📝 Заметки для разработчиков

- Сервер использует Express.js и поддерживает современные стандарты HTTP
- Видео стриминг оптимизирован для различных устройств и скоростей интернета
- Все эндпоинты возвращают JSON, кроме видео файлов
- Сервер автоматически определяет MIME-типы для статических файлов

