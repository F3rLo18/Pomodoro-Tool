import { useEffect, useRef, useState } from 'react';

let apiPromise;
const loadApi = () => {
  apiPromise ??= new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.append(script);
  });
  return apiPromise;
};

export function useYouTubePlayer(videoId, volume) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const wantsPlay = useRef(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    loadApi().then((YT) => {
      if (cancelled) return;
      const target = document.createElement('div');
      containerRef.current.append(target);
      playerRef.current = new YT.Player(target, {
        width: 200, height: 200, playerVars: { playsinline: 1 },
        events: {
          onReady: () => setReady(true),
          onStateChange: (e) => setPlaying(e.data === YT.PlayerState.PLAYING),
          onError: () => setError('Este video no se puede reproducir aquí. Elige otro.'),
        },
      });
    });
    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      setReady(false);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    setError('');
    if (!videoId) {
      wantsPlay.current = false;
      playerRef.current.stopVideo();
      setPlaying(false);
      return;
    }
    playerRef.current[wantsPlay.current ? 'loadVideoById' : 'cueVideoById'](videoId);
  }, [ready, videoId]);

  useEffect(() => {
    if (ready) playerRef.current.setVolume(volume);
  }, [ready, volume]);

  const play = () => {
    wantsPlay.current = true;
    if (ready) playerRef.current.playVideo();
  };
  const pause = () => {
    wantsPlay.current = false;
    if (ready) playerRef.current.pauseVideo();
  };

  return { containerRef, ready, playing, error, play, pause };
}
