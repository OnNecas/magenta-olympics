'use client';

import { useState } from 'react';
import styles from './AddEventForm.module.css';

export default function AddEventForm({ onEventAdded }) {
    const [formData, setFormData] = useState({
        sport: '',
        athlete: '',
        date: '',
        time: '',
        duration: '60',
        description: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const res = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    duration: parseInt(formData.duration) || 60
                })
            });

            if (res.ok) {
                setFormData({ sport: '', athlete: '', date: '', time: '', duration: '60', description: '' });
                if (onEventAdded) onEventAdded();
            }
        } catch (error) {
            console.error('Failed to add event', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={`glass-panel ${styles.container}`}>
            <h3 className={styles.title}>Add New Event</h3>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.row}>
                    <input
                        type="text"
                        name="sport"
                        placeholder="Sport (e.g. Biathlon)"
                        value={formData.sport}
                        onChange={handleChange}
                        required
                        className={styles.input}
                    />
                    <input
                        type="text"
                        name="athlete"
                        placeholder="Athlete / Team"
                        value={formData.athlete}
                        onChange={handleChange}
                        required
                        className={styles.input}
                    />
                </div>
                <div className={styles.row}>
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                        className={styles.input}
                    />
                    <input
                        type="time"
                        name="time"
                        value={formData.time}
                        onChange={handleChange}
                        required
                        className={styles.input}
                    />
                    <input
                        type="number"
                        name="duration"
                        placeholder="Mins"
                        value={formData.duration}
                        onChange={handleChange}
                        required
                        min="15"
                        step="15"
                        className={styles.input}
                        style={{ maxWidth: '100px' }}
                    />
                </div>
                <textarea
                    name="description"
                    placeholder="Comments / Why watch?"
                    value={formData.description}
                    onChange={handleChange}
                    className={styles.textarea}
                />
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                    {isSubmitting ? 'Adding...' : 'Add to Calendar'}
                </button>
            </form>
        </div>
    );
}
