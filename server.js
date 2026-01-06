const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

// Функция для склонения слова "сезон"
function getSeasonsText(count) {
  if (count === 1) return 'сезон';
  if (count >= 2 && count <= 4) return 'сезона';
  return 'сезонов';
}

// Middleware
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json());

// Статические файлы - видео и изображения
app.use('/animes', express.static(path.join(__dirname, 'animes')));
app.use('/pics', express.static(path.join(__dirname, 'pics')));

// API для получения списка аниме
app.get('/api/anime', (req, res) => {
  // Пока возвращаем моковые данные, но в будущем можно читать из файловой системы
  const mockAnime = [
    {
      id: '7',
      title: 'Тетрадь смерти',
      description: 'Умный старшеклассник Лайт Ягами находит тетрадь, способную убивать людей. Решив очистить мир от преступников, он становится богом смерти, но привлекает внимание следователя Л.',
      poster: 'http://192.168.50.94:3001/pics/deathnote.webp',
      genres: ['Триллер', 'Психологический', 'Драма'],
      status: 'completed',
      year: 2006,
      seasons: [
        {
          id: 's1',
          number: 1,
          episodes: [
            {
              id: 'ep1',
              number: 1,
              title: 'Перерождение',
              duration: 24,
              videoUrl: 'http://192.168.50.94:3001/videos/deathnote/1/1.mp4'
            },
            {
              id: 'ep2',
              number: 2,
              title: 'Соперничество',
              duration: 24,
              videoUrl: 'http://192.168.50.94:3001/videos/deathnote/1/2.mp4'
            }
          ]
        },
        {
          id: 's2',
          number: 2,
          episodes: [
            {
              id: 'ep1',
              number: 1,
              title: 'Новое начало',
              duration: 24,
              videoUrl: 'http://192.168.50.94:3001/videos/deathnote/2/1.mp4'
            }
          ]
        }
      ]
    }
  ];

  res.json(mockAnime);
});

// API для получения конкретного аниме
app.get('/api/anime/:id', (req, res) => {
  const animeId = req.params.id;

  // Пока возвращаем данные для deathnote
  if (animeId === '7') {
    const anime = {
      id: '7',
      title: 'Тетрадь смерти',
      description: 'Умный старшеклассник Лайт Ягами находит тетрадь, способную убивать людей. Решив очистить мир от преступников, он становится богом смерти, но привлекает внимание следователя Л.',
      poster: '/api/placeholder/400/600',
      genres: ['Триллер', 'Психологический', 'Драма'],
      status: 'completed',
      year: 2006,
      seasons: [
        {
          id: 's1',
          number: 1,
          episodes: [
            {
              id: 'ep1',
              number: 1,
              title: 'Перерождение',
              duration: 24,
              videoUrl: 'http://192.168.50.94:3001/videos/deathnote/1/1.mp4'
            },
            {
              id: 'ep2',
              number: 2,
              title: 'Соперничество',
              duration: 24,
              videoUrl: 'http://192.168.50.94:3001/videos/deathnote/1/2.mp4'
            }
          ]
        },
        {
          id: 's2',
          number: 2,
          episodes: [
            {
              id: 'ep1',
              number: 1,
              title: 'Новое начало',
              duration: 24,
              videoUrl: 'http://192.168.50.94:3001/videos/deathnote/2/1.mp4'
            }
          ]
        }
      ]
    };
    res.json(anime);
  } else {
    res.status(404).json({ error: 'Anime not found' });
  }
});

// API для проверки существования видео файла
app.get('/api/video/exists', (req, res) => {
  const { path: videoPath } = req.query;

  if (!videoPath) {
    return res.status(400).json({ error: 'Path parameter required' });
  }

  // Убираем /videos/ из пути и добавляем animes/
  const filePath = path.join(__dirname, 'animes', videoPath.replace('/videos/', ''));

  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      res.json({ exists: false });
    } else {
      res.json({ exists: true });
    }
  });
});

// Простой эндпоинт для проверки статуса сервера
app.get('/api/ping', (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  res.status(200).send('pong');
});

// Обработка видео стриминга с поддержкой range requests
app.get('/videos/*', (req, res) => {
  const videoPath = req.params[0];
  const filePath = path.join(__dirname, 'animes', videoPath);

  console.log('Request video:', filePath);
  console.log('Range header:', req.headers.range);

  // Проверяем существование
  if (!fs.existsSync(filePath)) {
    console.log('File NOT found!');
    return res.status(404).send('File not found');
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  if (range) {
    // Range-запрос
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunkSize = end - start + 1;

    const file = fs.createReadStream(filePath, { start, end });
    const head = {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': 'video/mp4',
    };

    res.writeHead(206, head);
    file.pipe(res);

  } else {
    // Без Range - отдаем весь файл
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Content-Type': 'video/mp4',
    });
    fs.createReadStream(filePath).pipe(res);
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Anime server running on port ${PORT} (listening on all interfaces)`);
  console.log(`Video files served from: ${path.join(__dirname, 'animes')}`);
  console.log(`Access via: http://192.168.50.94:${PORT}`);
});
