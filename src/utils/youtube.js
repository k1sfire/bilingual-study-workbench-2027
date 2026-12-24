/**
 * Parse YouTube, Bilibili (BV / av / multi-part ?p=), or direct MP4/WebM video URL
 * into an in-app embeddable player descriptor.
 */
export function isYouTubeUrl(url = '') {
  return /(?:youtube\.com|youtu\.be)/i.test(url);
}

export function isBilibiliUrl(url = '') {
  return /bilibili\.com\/video\/(?:BV[0-9A-Za-z]+|av\d+)/i.test(url);
}

export function isDirectVideoUrl(url = '') {
  return /\.(?:mp4|webm|ogg|m4v)(?:\?.*)?$/i.test(String(url || '').trim());
}

export function isEmbeddableVideoUrl(url = '') {
  return isYouTubeUrl(url) || isBilibiliUrl(url) || isDirectVideoUrl(url);
}

export function parseVideoEmbed(url = '') {
  const trimmed = String(url || '').trim();
  if (!trimmed) return { kind: 'none', embedUrl: null, originalUrl: '' };

  // Direct HTML5 video file (.mp4 / .webm)
  if (isDirectVideoUrl(trimmed)) {
    return {
      kind: 'direct-video',
      embedUrl: trimmed,
      originalUrl: trimmed,
    };
  }

  // Bilibili BV link (supports ?p=2 multi-episode course)
  const biliMatch = trimmed.match(/bilibili\.com\/video\/(BV[0-9A-Za-z]+)/i);
  if (biliMatch) {
    const pageMatch = trimmed.match(/[?&]p=(\d+)/i);
    const page = pageMatch ? pageMatch[1] : '1';
    return {
      kind: 'bilibili',
      videoId: biliMatch[1],
      page,
      embedUrl: `https://player.bilibili.com/player.html?bvid=${biliMatch[1]}&page=${page}&high_quality=1&danmaku=0`,
      originalUrl: trimmed,
    };
  }

  // Bilibili av link
  const biliAvMatch = trimmed.match(/bilibili\.com\/video\/av(\d+)/i);
  if (biliAvMatch) {
    const pageMatch = trimmed.match(/[?&]p=(\d+)/i);
    const page = pageMatch ? pageMatch[1] : '1';
    return {
      kind: 'bilibili',
      videoId: `av${biliAvMatch[1]}`,
      page,
      embedUrl: `https://player.bilibili.com/player.html?aid=${biliAvMatch[1]}&page=${page}&high_quality=1&danmaku=0`,
      originalUrl: trimmed,
    };
  }

  // YouTube video ID patterns
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match) {
      return {
        kind: 'youtube-video',
        videoId: match[1],
        embedUrl: `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0`,
        originalUrl: trimmed,
      };
    }
  }

  // YouTube playlist
  const listMatch = trimmed.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  if (listMatch && isYouTubeUrl(trimmed)) {
    return {
      kind: 'youtube-playlist',
      playlistId: listMatch[1],
      embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${listMatch[1]}`,
      originalUrl: trimmed,
    };
  }

  // YouTube channel page (cannot be iframed directly due to X-Frame-Options)
  if (isYouTubeUrl(trimmed)) {
    return {
      kind: 'youtube-channel',
      embedUrl: null,
      originalUrl: trimmed,
    };
  }

  return { kind: 'web', embedUrl: null, originalUrl: trimmed };
}
