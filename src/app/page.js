'use client';

import { useState } from 'react';
import CalendarGrid from '@/components/CalendarGrid';
import AddEventForm from '@/components/AddEventForm';
import styles from './page.module.css';

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleEventAdded = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className="title-gradient">Magenta Olympics</h1>
        <p className={styles.subtitle}>Shared Team Calendar - Milano</p>
      </header>

      <div className={styles.content}>
        <section className={styles.leftPanel}>
          <AddEventForm onEventAdded={handleEventAdded} />
          <div className={`glass-panel ${styles.infoPanel}`}>
            <h4>About</h4>
            <p>Add your favorite events so we can cheer together! All times are local.</p>
          </div>
        </section>

        <section className={styles.rightPanel}>
          <CalendarGrid refreshTrigger={refreshKey} />
        </section>
      </div>
    </main>
  );
}
