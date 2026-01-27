'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface NowData {
  github: {
    status: 'active' | 'idle';
    lastCommit: string;
    dailySummary: string;
    quip: string;
  };
  letterboxd: {
    films: Array<{
      title: string;
      poster?: string;
    }>;
  };
  spotify: {
    playing: boolean;
    track?: string;
    artist?: string;
    albumArt?: string;
  };
  gym: {
    lastSession: string;
    streak: number;
  };
  food: {
    wendys: string;
    tacoBell: string;
  };
}

export default function Now() {
  const [data, setData] = useState<NowData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/now')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching now data:', err);
        setLoading(false);
      });
  }, []);

  const updateGym = () => {
    fetch('/api/now', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'gym' }),
    })
      .then(res => res.json())
      .then(data => setData(data))
      .catch(err => console.error('Error updating gym:', err));
  };

  if (loading) {
    return (
      <section id="now" className="min-h-screen flex items-center justify-center px-6 pt-20">
        <div className="text-gray-400">Loading...</div>
      </section>
    );
  }

  if (!data) {
    return (
      <section id="now" className="min-h-screen flex items-center justify-center px-6 pt-20">
        <div className="text-gray-400">Error loading data</div>
      </section>
    );
  }

  return (
    <section id="now" className="min-h-screen flex items-center justify-center px-6 pt-20 pb-20">
      <div className="max-w-7xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-12">Now</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* GitHub Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-gray-900 rounded-lg p-6 border border-gray-800"
            >
              <h3 className="text-xl font-semibold mb-4">GitHub</h3>
              <div className="space-y-2">
                <p className="text-sm text-gray-400">
                  Status: <span className="text-white">{data.github.status === 'active' ? 'Active' : 'Idle'}</span>
                </p>
                <p className="text-sm text-gray-400">
                  Last commit: <span className="text-white">{data.github.lastCommit}</span>
                </p>
                <p className="text-sm text-gray-400">
                  {data.github.dailySummary}
                </p>
                <p className="text-sm text-gray-300 italic mt-3">
                  {data.github.quip}
                </p>
              </div>
            </motion.div>

            {/* Spotify */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gray-900 rounded-lg p-6 border border-gray-800"
            >
              <h3 className="text-xl font-semibold mb-4">Spotify</h3>
              {data.spotify.playing && data.spotify.track ? (
                <div className="flex items-center space-x-4">
                  {data.spotify.albumArt && (
                    <img
                      src={data.spotify.albumArt}
                      alt="Album art"
                      className="w-16 h-16 rounded"
                    />
                  )}
                  <div>
                    <p className="text-white font-medium">{data.spotify.track}</p>
                    <p className="text-gray-400 text-sm">{data.spotify.artist}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-400">Nothing playing right now.</p>
              )}
            </motion.div>

            {/* Letterboxd */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-gray-900 rounded-lg p-6 border border-gray-800"
            >
              <h3 className="text-xl font-semibold mb-4">Favorite Films</h3>
              <div className="grid grid-cols-2 gap-4">
                {data.letterboxd.films.map((film, index) => (
                  <div key={index} className="aspect-[2/3] bg-gray-800 rounded flex items-center justify-center">
                    {film.poster ? (
                      <img src={film.poster} alt={film.title} className="w-full h-full object-cover rounded" />
                    ) : (
                      <span className="text-gray-500 text-xs text-center px-2">{film.title}</span>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Gym Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-gray-900 rounded-lg p-6 border border-gray-800"
            >
              <h3 className="text-xl font-semibold mb-4">Gym</h3>
              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-400">
                  Last session: <span className="text-white">{data.gym.lastSession}</span>
                </p>
                <p className="text-sm text-gray-400">
                  Current streak: <span className="text-white">{data.gym.streak} days</span>
                </p>
              </div>
              <button
                onClick={updateGym}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors"
              >
                Went to gym
              </button>
            </motion.div>

            {/* Fast Food Tracker */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="bg-gray-900 rounded-lg p-6 border border-gray-800 md:col-span-2"
            >
              <h3 className="text-xl font-semibold mb-4">Fast Food Tracker</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400">
                    Last Wendy's run: <span className="text-white">{data.food.wendys}</span>
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">
                    Last Taco Bell run: <span className="text-white">{data.food.tacoBell}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
