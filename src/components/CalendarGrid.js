'use client';

import { useEffect, useState } from 'react';
import styles from './CalendarGrid.module.css';

export default function CalendarGrid({ refreshTrigger }) {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentWeekStart, setCurrentWeekStart] = useState(getMonday(new Date()));

    // Helper to get Monday of the current week
    function getMonday(d) {
        d = new Date(d);
        var day = d.getDay(),
            diff = d.getDate() - day + (day == 0 ? -6 : 1);
        const monday = new Date(d.setDate(diff));
        monday.setHours(0, 0, 0, 0);
        return monday;
    }

    const fetchEvents = async () => {
        try {
            const res = await fetch('/api/events');
            if (res.ok) {
                const data = await res.json();
                setEvents(data);
            }
        } catch (error) {
            console.error('Failed to fetch events', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, [refreshTrigger]);

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!confirm('Are you sure you want to delete this event?')) return;

        try {
            const res = await fetch(`/api/events?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchEvents();
            }
        } catch (error) {
            console.error('Failed to delete event', error);
        }
    };

    const changeWeek = (offset) => {
        const newDate = new Date(currentWeekStart);
        newDate.setDate(newDate.getDate() + (offset * 7));
        setCurrentWeekStart(newDate);
    };

    // Generate days for the header
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
        const day = new Date(currentWeekStart);
        day.setDate(day.getDate() + i);
        weekDays.push(day);
    }

    // Filter events for current week
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const currentWeekEvents = events.filter(event => {
        const eventDate = new Date(event.date);
        // Rough check, exact time check is better but date string comparison works for now if formatted YYYY-MM-DD
        return eventDate >= currentWeekStart && eventDate < weekEnd;
    });

    // Calculate position logic
    // Grid rows: 6am (6) to 11pm (23). 1 hour = 60px height? 
    // Let's use CSS grid rows. Start at 6am. 
    // Row 1 = 06:00. Row 2 = 06:15... (15 min chunks better?)
    // Let's do 30 min chunks. 06:00 = row 1. 06:30 = row 2.
    // 06:00 is start hour.
    // 06:00 is start hour.
    const START_HOUR = 8;
    const PIXELS_PER_HOUR = 60; // Reduced for less scrolling

    const getEventStyle = (event) => {
        const date = new Date(event.date);
        let dayIndex = date.getDay() - 1;
        if (dayIndex === -1) dayIndex = 6; // Sunday

        const [hours, minutes] = event.time.split(':').map(Number);

        if (hours < START_HOUR) return { display: 'none' };

        const top = (hours - START_HOUR) * PIXELS_PER_HOUR + (minutes / 60) * PIXELS_PER_HOUR;
        // height calculation: duration (mins) / 60 * PIXELS_PER_HOUR
        const duration = event.duration || 60;
        const height = (duration / 60) * PIXELS_PER_HOUR;

        return {
            top: `${top}px`,
            height: `${height}px`,
        };
    };

    if (loading) return <div className={styles.loading}>Loading Calendar...</div>;

    const hours = [];
    for (let i = START_HOUR; i < 24; i++) {
        hours.push(i);
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <button onClick={() => changeWeek(-1)} className={styles.navBtn}>&larr; Prev Week</button>
                <h2 className={styles.weekTitle}>
                    {currentWeekStart.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} -
                    {new Date(weekEnd.getTime() - 86400000).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </h2>
                <button onClick={() => changeWeek(1)} className={styles.navBtn}>Next Week &rarr;</button>
            </header>

            <div className={styles.calendarWrapper}>
                {/* Fixed Header Row */}
                <div className={styles.headerRow}>
                    <div className={styles.timeSpacer}></div>
                    <div className={styles.daysHeader}>
                        {weekDays.map((day, i) => (
                            <div key={i} className={`${styles.dayHeader} ${day.toDateString() === new Date().toDateString() ? styles.today : ''}`}>
                                <div className={styles.dayName}>{day.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                                <div className={styles.dayNum}>{day.getDate()}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Scrollable Body area */}
                <div className={styles.scrollableBody}>
                    <div className={styles.timeColumn}>
                        {hours.map(h => (
                            <div key={h} className={styles.timeSlot}>
                                {h.toString().padStart(2, '0')}:00
                            </div>
                        ))}
                    </div>

                    <div className={styles.daysContent}>
                        {weekDays.map((day, i) => {
                            const dayEvents = currentWeekEvents.filter(e => {
                                const eDate = new Date(e.date);
                                return eDate.getDate() === day.getDate() && eDate.getMonth() === day.getMonth();
                            });

                            return (
                                <div key={i} className={styles.dayColumn}>
                                    {hours.map(h => (
                                        <div key={h} className={styles.hourCell}></div>
                                    ))}

                                    {dayEvents.map(event => (
                                        <div
                                            key={event.id}
                                            className={styles.eventCard}
                                            style={getEventStyle(event)}
                                            title={`${event.time} - ${event.sport}: ${event.description}`}
                                        >
                                            <div className={styles.eventTime}>{event.time}</div>
                                            <div className={styles.eventTitle}>{event.sport}</div>
                                            <div className={styles.eventAthlete}>{event.athlete}</div>
                                            <button onClick={(e) => handleDelete(event.id, e)} className={styles.deleteBtn}>×</button>
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
