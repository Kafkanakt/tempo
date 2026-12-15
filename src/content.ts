import type { ModeId } from './store';

export const ARTICLES: Record<ModeId, { tagline: string; sections: { h: string; p: string }[] }> = {
  zone2: {
    tagline: 'Slow running that builds the engine everything else sits on.',
    sections: [
      { h: 'What it is', p: 'Zone 2 is easy running: you can talk in full sentences and breathe through your nose most of the time. On the heart rate ring it is the green band. It feels too slow. That is the point.' },
      { h: 'Why it works', p: 'Easy volume grows your aerobic base: more capillaries, more mitochondria, a heart that pumps more blood per beat. Most good runners do around 80% of their weekly time at this effort and save the hard stuff for one or two sessions.' },
      { h: 'How to do it', p: 'Run 30 to 60 minutes. When Tempo says slow down, slow down, even if that means walking up a hill. New runners often have to jog very slowly or mix in walking at first. That is normal and it gets faster within weeks.' },
      { h: 'How often', p: 'Two to four times a week. This should be most of your running.' },
    ],
  },
  race: {
    tagline: 'Teach your legs exactly what goal pace feels like.',
    sections: [
      { h: 'What it is', p: 'You pick a target pace and a window around it. Tempo checks your pace every few hundred meters and tells you to speed up, ease off, or hold.' },
      { h: 'Why it works', p: 'Most people start races too fast and fade. Rehearsing goal pace builds a feel for it, so on race day you settle in instead of guessing.' },
      { h: 'How to do it', p: 'Warm up 10 minutes easy. Then run 15 to 25 minutes at goal pace. Start with a realistic target: if you have never raced, pick a pace you could hold for about 30 to 40 minutes, not your best single kilometer.' },
      { h: 'How often', p: 'Once a week at most, on a day you are fresh.' },
    ],
  },
  speed: {
    tagline: 'Repeats over a set distance, with short rests between.',
    sections: [
      { h: 'What it is', p: 'You run a fixed distance hard (default 1 km), recover for a set time, and repeat. GPS tracks each rep and Tempo calls the start and finish of every one.' },
      { h: 'Why it works', p: 'Breaking hard running into pieces lets you spend more total time near race effort than you could in one go. It raises your lactate threshold, which is the pace you can hold before you fall apart.' },
      { h: 'How to do it', p: 'Warm up 10 minutes easy first. Run each rep at a pace you could hold for a 5K race, controlled not all-out. Every rep should be about the same time. If the last one is much slower, you went out too fast.' },
      { h: 'How often', p: 'Once a week. Wait until you have 2 to 3 weeks of easy running under you before adding it.' },
    ],
  },
  vo2: {
    tagline: 'Short, very hard intervals that raise your ceiling.',
    sections: [
      { h: 'What it is', p: 'The default is the Norwegian 4x4: four rounds of 4 minutes hard (around 85 to 95% of max heart rate, zones 4 to 5), each followed by 3 minutes of easy jogging.' },
      { h: 'Why it works', p: 'VO2 max is the most oxygen your body can use. Sustained minutes near your max heart rate are one of the strongest signals to raise it. The 4x4 comes out of Norwegian exercise research and is well studied.' },
      { h: 'How to do it', p: 'Warm up 10 to 15 minutes easy. Your heart rate takes a minute or two to climb each round, so build into it. If you are still under zone 4 after 90 seconds, Tempo tells you to push. Recovery means jogging, not stopping.' },
      { h: 'How often', p: 'Once a week. Do not stack it the day after Speedwork.' },
    ],
  },
};
