// Welcome.tsx — shown to a student whose account has no data yet.
import { useState } from 'react';
import type { StudyStore } from '../lib/useStudyData';
import { createSampleData } from '../data/sampleData';
import { clearBrowserData, loadBrowserData } from '../lib/storage';
import { Link } from 'react-router';
import { Card } from './ui';

export function Welcome({ store, userId, notify }: { store: StudyStore; userId: string; notify: (m: string) => void }) {
  const [browserData] = useState(() => loadBrowserData(userId));

  return (
    <Card title="Welcome to StudyPilot!" className="mb">
      <p className="muted tight">Your account is empty. Choose how you'd like to start:</p>
      <div className="row mt-sm">
        {browserData && (
          <button className="btn primary" onClick={() => {
            store.update(() => browserData);
            clearBrowserData(userId);
            notify('Your earlier data is now saved to your account');
          }}>Bring over data saved in this browser</button>
        )}
        <button className={`btn ${browserData ? '' : 'primary'}`} onClick={() => {
          store.update(() => createSampleData());
          notify('Example data added. Change or delete anything you like.');
        }}>Load example data</button>
        <Link to="/app/subjects" className="btn">Start from scratch</Link>
      </div>
      <p className="small muted mt-sm">Example data adds 4 sample classes with assignments, study time, flashcards and a study schedule, so you can see how everything works.
        “Start from scratch” takes you to Subjects to add your own classes.</p>
    </Card>
  );
}
