export function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) {
        return `${secs}s`;
    }
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}
export function formatTimer(seconds) {
    const clamped = Math.max(0, seconds);
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
export const difficultyStyles = {
    easy: {
        label: 'Easy',
        className:
            'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
    },
    medium: {
        label: 'Medium',
        className:
            'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300',
    },
    hard: {
        label: 'Hard',
        className:
            'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300',
    },
};
export const statusStyles = {
    draft: {
        label: 'Draft',
        className:
            'bg-zinc-500/10 text-zinc-700 border-zinc-500/20 dark:text-zinc-300',
    },
    published: {
        label: 'Published',
        className:
            'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
    },
    archived: {
        label: 'Archived',
        className:
            'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300',
    },
};
export const attemptStatusStyles = {
    in_progress: {
        label: 'In Progress',
        className:
            'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:text-sky-300',
    },
    completed: {
        label: 'Completed',
        className:
            'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
    },
    timed_out: {
        label: 'Timed Out',
        className:
            'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300',
    },
};
export const questionTypeLabels = {
    single_choice: 'Single Choice',
    multiple_choice: 'Multi-Select',
    true_false: 'True / False',
};
export const categoryColorClasses = {
    indigo: 'bg-indigo-500/10 text-indigo-700 border-indigo-500/20 dark:text-indigo-300',
    emerald:
        'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
    amber: 'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300',
    rose: 'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300',
    sky: 'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:text-sky-300',
    violet: 'bg-violet-500/10 text-violet-700 border-violet-500/20 dark:text-violet-300',
};
const categoryImages = {
    'web-development': '/images/cat-web-development.jpg',
    'laravel-php': '/images/cat-laravel-php.jpg',
    'databases-sql': '/images/cat-databases-sql.jpg',
    'computer-science': '/images/cat-computer-science.jpg',
    'general-knowledge': '/images/cat-general-knowledge.jpg',
};
export function getCategoryImage(slug) {
    if (slug && categoryImages[slug]) {
        return categoryImages[slug];
    }
    return '/images/hero-quiz.jpg';
}
