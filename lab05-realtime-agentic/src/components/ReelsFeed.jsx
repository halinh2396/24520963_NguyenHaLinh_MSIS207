import { useAppState } from '../context/AppProvider';
import { ReelCard } from './ReelCard';
import '../styles/Reels.css';

export function ReelsFeed({ onEndorseReel }) {
  const { evidenceList } = useAppState();

  return (
    <section className="reels-feed" aria-label="60fps Handcam POV Reels">
      {evidenceList.map((reel) => (
        <ReelCard key={reel._id} reel={reel} onEndorse={onEndorseReel} />
      ))}
    </section>
  );
}
