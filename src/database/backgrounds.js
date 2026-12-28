// database/backgrounds.js
// The app's background system: a gradient per preset (the shell repaints when
// the Settings screen changes it), a "cover" preset tinted by whatever the app
// is showing, and an optional wallpaper image an app can layer on top.
import { useState, Storage, getTheme, subscribeTheme } from 'flet-box';

export const BACKGROUNDS = [
    { id: 'default', label: 'Oscuro liso' },
    { id: 'ocean', label: 'Océano' },
    { id: 'sunset', label: 'Atardecer' },
    { id: 'forest', label: 'Bosque' },
    { id: 'black', label: 'Negro' }
];

const GRADIENTS = {
    default: '',
    ocean: 'linear-gradient(160deg, #0b2545 0%, #13315c 55%, #08101c 100%)',
    sunset: 'linear-gradient(160deg, #3b0d1a 0%, #7a1f3d 55%, #14060b 100%)',
    forest: 'linear-gradient(160deg, #0b2a1d 0%, #14532d 55%, #06130c 100%)',
    black: '#000000'
};

// Light-mode versions: a pastel stage behind dark ink, so a preset never
// paints a near-black background under the light palette's text.
const GRADIENTS_LIGHT = {
    default: '',
    ocean: 'linear-gradient(160deg, #dbeafe 0%, #e0f2fe 55%, #f8fafc 100%)',
    sunset: 'linear-gradient(160deg, #fce7f3 0%, #ffe4d6 55%, #fff7ed 100%)',
    forest: 'linear-gradient(160deg, #dcfce7 0%, #ecfccb 55%, #f8fafc 100%)',
    black: '#f4f4f8'
};

const gradientsForTheme = () => (getTheme() === 'light' ? GRADIENTS_LIGHT : GRADIENTS);

// The "cover" preset: tinted by whatever the app is showing, darkened so text
// stays readable on top. The screen that opens something calls
// setBackgroundCover(url) and the shell follows.
const COVER_TINT = 'linear-gradient(180deg, rgba(9, 9, 11, 0.45) 0%, rgba(9, 9, 11, 0.92) 78%)';
const coverGradient = (url) => (url ? `${COVER_TINT}, url("${url}") center / cover no-repeat` : '');

const stored = Storage.getData('background') || 'default';
const [background, setBackgroundState] = useState('template-background', stored);
const [coverUrl, setCoverState] = useState('template-background-cover', '');
const initialGradient = (id) =>
    id === 'cover'
        ? coverGradient(Storage.getData('background-cover') || '')
        : gradientsForTheme()[id] || '';

const [gradient, setGradientState] = useState(
    'template-background-gradient',
    initialGradient(stored)
);

export const currentBackground = () => background;
export const backgroundGradient = () => gradient;

/** Follows what the app is showing (a video, a song): its artwork tints "cover". */
export const setBackgroundCover = (url) => {
    const clean = String(url || '');
    if (!clean || clean === coverUrl) return;
    Storage.saveData('background-cover', clean);
    setCoverState(clean);
    if (background.valueOf() === 'cover') setGradientState(coverGradient(clean));
};

const paintGradient = (id, cover) => {
    setGradientState(
        id === 'cover'
            ? coverGradient(cover || Storage.getData('background-cover') || '')
            : gradientsForTheme()[id] || ''
    );
};

export const changeBackground = (id) => {
    Storage.saveData('background', id);
    setBackgroundState(id);
    paintGradient(id, coverUrl);
};

// Switching theme repaints the preset in its light or dark variant.
subscribeTheme(() => paintGradient(background.valueOf(), coverUrl.valueOf()));
