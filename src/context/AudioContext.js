"use client";

import { createContext, useContext, useState, useRef, useEffect } from 'react';

const AudioContext = createContext();

export function AudioProvider({ children }) {
  const [playingId, setPlayingId] = useState(null);
  const [playingName, setPlayingName] = useState("");
  const audioRef = useRef(null);

  const toggleSound = (id, name, file) => {
    if (playingId === id) {
      audioRef.current.pause();
      setPlayingId(null);
      setPlayingName("");
    } else {
      if (audioRef.current) audioRef.current.pause();
      const audio = new Audio(file);
      audio.loop = true;
      audio.play();
      audioRef.current = audio;
      setPlayingId(id);
      setPlayingName(name);
    }
  };

  return (
    <AudioContext.Provider value={{ playingId, playingName, toggleSound }}>
      {children}
    </AudioContext.Provider>
  );
}

export const useAudio = () => useContext(AudioContext);