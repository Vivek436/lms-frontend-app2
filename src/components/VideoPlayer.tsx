'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, SkipBack, SkipForward, Settings } from 'lucide-react';

interface VideoPlayerProps {
    videoUrl: string;
    title: string;
    /** Seconds to resume from (uploaded videos only). */
    initialTime?: number;
    /** Called about every 10s while playing, on pause and when leaving: save the position. */
    onProgress?: (seconds: number, duration: number) => void;
    /** Called when an uploaded video plays to the end. */
    onEnded?: () => void;
}

const SAVE_EVERY_SECONDS = 10;

export function VideoPlayer({ videoUrl, title, initialTime = 0, onProgress, onEnded }: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const progressBarRef = useRef<HTMLDivElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [showSettings, setShowSettings] = useState(false);
    const [isBuffering, setIsBuffering] = useState(false);
    const [isSeeking, setIsSeeking] = useState(false);

    const controlsTimeout = useRef<ReturnType<typeof setTimeout>>();
    const lastSaved = useRef(0);
    const [resumedFrom, setResumedFrom] = useState(0);
    // Keep the latest callbacks without re-binding the video listeners
    const onProgressRef = useRef(onProgress);
    const onEndedRef = useRef(onEnded);
    onProgressRef.current = onProgress;
    onEndedRef.current = onEnded;

    // Resume, save position periodically / on pause, and once more when the lesson changes
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        lastSaved.current = 0;
        setResumedFrom(0);

        const report = () => {
            if (video.currentTime > 0 && isFinite(video.duration)) {
                lastSaved.current = video.currentTime;
                onProgressRef.current?.(Math.floor(video.currentTime), Math.floor(video.duration));
            }
        };
        const onLoaded = () => {
            // Don't resume into the last few seconds: start over instead
            if (initialTime > 5 && isFinite(video.duration) && initialTime < video.duration - 5) {
                video.currentTime = initialTime;
                setResumedFrom(initialTime);
            }
        };
        const onTime = () => {
            if (!video.paused && Math.abs(video.currentTime - lastSaved.current) >= SAVE_EVERY_SECONDS) report();
        };
        const onEnd = () => {
            report();
            onEndedRef.current?.();
        };

        video.addEventListener('loadedmetadata', onLoaded);
        video.addEventListener('timeupdate', onTime);
        video.addEventListener('pause', report);
        video.addEventListener('ended', onEnd);
        return () => {
            report();
            video.removeEventListener('loadedmetadata', onLoaded);
            video.removeEventListener('timeupdate', onTime);
            video.removeEventListener('pause', report);
            video.removeEventListener('ended', onEnd);
        };
        // initialTime is read once per video on purpose
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [videoUrl]);

    // Hide the "resumed" hint after a few seconds
    useEffect(() => {
        if (!resumedFrom) return;
        const t = setTimeout(() => setResumedFrom(0), 4000);
        return () => clearTimeout(t);
    }, [resumedFrom]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const updateTime = () => {
            if (!isSeeking) {
                setCurrentTime(video.currentTime);
            }
        };

        const updateDuration = () => {
            if (video.duration && !isNaN(video.duration) && isFinite(video.duration)) {
                setDuration(video.duration);
            }
        };

        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleWaiting = () => setIsBuffering(true);
        const handleCanPlay = () => {
            setIsBuffering(false);
            updateDuration();
        };

        video.addEventListener('timeupdate', updateTime);
        video.addEventListener('loadedmetadata', updateDuration);
        video.addEventListener('durationchange', updateDuration);
        video.addEventListener('play', handlePlay);
        video.addEventListener('pause', handlePause);
        video.addEventListener('waiting', handleWaiting);
        video.addEventListener('canplay', handleCanPlay);

        return () => {
            video.removeEventListener('timeupdate', updateTime);
            video.removeEventListener('loadedmetadata', updateDuration);
            video.removeEventListener('durationchange', updateDuration);
            video.removeEventListener('play', handlePlay);
            video.removeEventListener('pause', handlePause);
            video.removeEventListener('waiting', handleWaiting);
            video.removeEventListener('canplay', handleCanPlay);
        };
    }, [videoUrl, isSeeking]);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
        }
    };

    const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!progressBarRef.current || !videoRef.current) return;

        const rect = progressBarRef.current.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        const newTime = pos * duration;

        videoRef.current.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const handleProgressDrag = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.buttons !== 1 || !progressBarRef.current || !videoRef.current) return;

        setIsSeeking(true);
        const rect = progressBarRef.current.getBoundingClientRect();
        const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const newTime = pos * duration;

        videoRef.current.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const handleProgressDragEnd = () => {
        setIsSeeking(false);
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const vol = parseFloat(e.target.value);
        if (videoRef.current) {
            videoRef.current.volume = vol;
            setVolume(vol);
            setIsMuted(vol === 0);
        }
    };

    const toggleMute = () => {
        if (videoRef.current) {
            const newMuted = !isMuted;
            videoRef.current.muted = newMuted;
            setIsMuted(newMuted);
            if (newMuted) {
                videoRef.current.volume = 0;
            } else {
                videoRef.current.volume = volume || 0.5;
                setVolume(volume || 0.5);
            }
        }
    };

    const toggleFullscreen = () => {
        if (!containerRef.current) return;

        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    const skip = (seconds: number) => {
        if (videoRef.current) {
            videoRef.current.currentTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + seconds));
        }
    };

    const changePlaybackRate = (rate: number) => {
        if (videoRef.current) {
            videoRef.current.playbackRate = rate;
            setPlaybackRate(rate);
            setShowSettings(false);
        }
    };

    const formatTime = (time: number) => {
        if (!time || isNaN(time)) return '0:00';
        const hours = Math.floor(time / 3600);
        const minutes = Math.floor((time % 3600) / 60);
        const seconds = Math.floor(time % 60);

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const handleMouseMove = () => {
        setShowControls(true);
        clearTimeout(controlsTimeout.current);
        if (isPlaying) {
            controlsTimeout.current = setTimeout(() => setShowControls(false), 3000);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        switch (e.key) {
            case ' ':
            case 'k':
                e.preventDefault();
                togglePlay();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                skip(-10);
                break;
            case 'ArrowRight':
                e.preventDefault();
                skip(10);
                break;
            case 'f':
                e.preventDefault();
                toggleFullscreen();
                break;
            case 'm':
                e.preventDefault();
                toggleMute();
                break;
        }
    };

    // Check if it's a YouTube or Vimeo URL
    const isYouTube = videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be');
    const isVimeo = videoUrl.includes('vimeo.com');
    const isLocalPath = videoUrl.includes(':\\') || videoUrl.startsWith('file://');

    // Handle local file paths
    if (isLocalPath) {
        return (
            <div className="relative w-full aspect-video bg-gradient-to-br from-red-50 to-red-100 rounded-lg overflow-hidden flex items-center justify-center">
                <div className="text-center p-8">
                    <div className="w-16 h-16 bg-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Play className="w-8 h-8 text-red-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-red-900 mb-2">Invalid Video Path</h3>
                    <p className="text-sm text-red-700 mb-4">Local file paths cannot be played in the browser.</p>
                </div>
            </div>
        );
    }

    if (isYouTube || isVimeo) {
        let embedUrl = videoUrl;

        if (isYouTube) {
            const videoId = videoUrl.includes('youtu.be')
                ? videoUrl.split('youtu.be/')[1]?.split('?')[0]
                : videoUrl.split('v=')[1]?.split('&')[0];
            embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`;
        } else if (isVimeo) {
            const videoId = videoUrl.split('vimeo.com/')[1]?.split('?')[0];
            embedUrl = `https://player.vimeo.com/video/${videoId}?title=0&byline=0&portrait=0`;
        }

        return (
            <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
                <iframe
                    src={embedUrl}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={title}
                    frameBorder="0"
                />
            </div>
        );
    }

    // For direct video files
    const videoSrc = videoUrl.startsWith('http')
        ? videoUrl
        : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '')}${videoUrl.startsWith('/') ? videoUrl : '/' + videoUrl
        }`;

    return (
        <div
            ref={containerRef}
            className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl group"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => isPlaying && setShowControls(false)}
            onKeyDown={handleKeyPress}
            tabIndex={0}
        >
            <video
                ref={videoRef}
                className="w-full h-full object-contain"
                src={videoSrc}
                preload="metadata"
                playsInline
                onClick={togglePlay}
            />

            {resumedFrom > 0 && (
                <div className="absolute left-4 top-4 rounded-lg bg-black/70 px-3 py-1.5 text-sm text-white animate-fade-in" role="status">
                    Resumed from {formatTime(resumedFrom)}
                </div>
            )}

            {/* Buffering Spinner */}
            {isBuffering && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                </div>
            )}

            {/* Center Play Button */}
            {!isPlaying && !isBuffering && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity">
                    <button
                        onClick={togglePlay}
                        className="w-20 h-20 bg-white/95 rounded-full flex items-center justify-center hover:bg-white hover:scale-110 transition-all shadow-2xl"
                    >
                        <Play className="w-10 h-10 text-gray-900 ml-1" fill="currentColor" />
                    </button>
                </div>
            )}

            {/* Controls */}
            <div
                className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'
                    }`}
            >
                {/* Progress Bar */}
                <div className="px-4 pt-8 pb-3">
                    <div
                        ref={progressBarRef}
                        className="group/progress relative h-1 bg-white/30 rounded-full cursor-pointer hover:h-1.5 transition-all"
                        onClick={handleProgressClick}
                        onMouseMove={handleProgressDrag}
                        onMouseUp={handleProgressDragEnd}
                        onMouseLeave={handleProgressDragEnd}
                    >
                        <div
                            className="absolute top-0 left-0 h-full bg-primary-500 rounded-full transition-all"
                            style={{ width: `${(currentTime / duration) * 100}%` }}
                        >
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity shadow-lg"></div>
                        </div>
                    </div>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between px-4 pb-3 text-white">
                    <div className="flex items-center gap-3">
                        <button onClick={togglePlay} className="hover:scale-110 transition-transform">
                            {isPlaying ? <Pause className="w-7 h-7" fill="white" /> : <Play className="w-7 h-7" fill="white" />}
                        </button>

                        <button onClick={() => skip(-10)} className="hover:scale-110 transition-transform" title="Rewind 10s">
                            <SkipBack className="w-6 h-6" />
                        </button>
                        <button onClick={() => skip(10)} className="hover:scale-110 transition-transform" title="Forward 10s">
                            <SkipForward className="w-6 h-6" />
                        </button>

                        <div className="flex items-center gap-2 group/volume">
                            <button onClick={toggleMute} className="hover:scale-110 transition-transform">
                                {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={isMuted ? 0 : volume}
                                onChange={handleVolumeChange}
                                className="w-0 group-hover/volume:w-20 transition-all opacity-0 group-hover/volume:opacity-100 accent-white"
                            />
                        </div>

                        <span className="text-sm font-medium">
                            {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <button
                                onClick={() => setShowSettings(!showSettings)}
                                className="hover:scale-110 transition-transform flex items-center gap-1"
                            >
                                <Settings className="w-5 h-5" />
                                <span className="text-sm">{playbackRate}x</span>
                            </button>
                            {showSettings && (
                                <div className="absolute bottom-full right-0 mb-2 bg-gray-900 rounded-lg shadow-xl p-2 min-w-[120px]">
                                    {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((rate) => (
                                        <button
                                            key={rate}
                                            onClick={() => changePlaybackRate(rate)}
                                            className={`block w-full text-left px-3 py-2 rounded hover:bg-gray-800 transition-colors ${playbackRate === rate ? 'bg-primary-600' : ''
                                                }`}
                                        >
                                            {rate}x {rate === 1 && '(Normal)'}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button onClick={toggleFullscreen} className="hover:scale-110 transition-transform">
                            {isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
