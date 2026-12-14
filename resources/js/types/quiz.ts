export type QuizDifficulty = 'easy' | 'medium' | 'hard';
export type QuizStatus = 'draft' | 'published' | 'archived';
export type QuestionType = 'single_choice' | 'multiple_choice' | 'true_false';
export type AttemptStatus = 'in_progress' | 'completed' | 'timed_out';
export type CategoryColor =
    | 'indigo'
    | 'emerald'
    | 'amber'
    | 'rose'
    | 'sky'
    | 'violet';

export type Category = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    color: CategoryColor;
    quizzes_count?: number;
};

export type QuizOption = {
    id: number;
    option_text: string;
    is_correct?: boolean | null;
    order?: number;
};

export type QuizQuestion = {
    id: number;
    quiz_id?: number;
    question_text: string;
    type: QuestionType;
    points: number;
    explanation?: string | null;
    order?: number;
    options: QuizOption[];
};

export type Quiz = {
    id: number;
    category_id: number | null;
    created_by?: number;
    title: string;
    slug: string;
    description: string | null;
    difficulty: QuizDifficulty;
    status: QuizStatus;
    time_limit_minutes: number | null;
    passing_score: number;
    max_attempts: number | null;
    shuffle_questions: boolean;
    shuffle_options: boolean;
    show_correct_answers: boolean;
    allow_guest: boolean;
    published_at: string | null;
    created_at?: string;
    updated_at?: string;
    category?: Category | null;
    creator?: { id: number; name: string } | null;
    questions_count?: number;
    questions_sum_points?: number | null;
    attempts_count?: number;
    questions?: QuizQuestion[];
};

export type QuizAttemptSummary = {
    id: number;
    uuid: string;
    quiz_id: number;
    user_id: number | null;
    guest_name: string | null;
    status: AttemptStatus;
    score: number;
    max_score: number;
    percentage: number;
    passed: boolean;
    started_at: string;
    expires_at: string | null;
    completed_at: string | null;
    time_spent_seconds: number;
    quiz?: Pick<
        Quiz,
        | 'id'
        | 'title'
        | 'slug'
        | 'difficulty'
        | 'time_limit_minutes'
        | 'passing_score'
    >;
    user?: { id: number; name: string; email?: string } | null;
};

export type LeaderboardEntry = {
    rank?: number;
    id: number;
    player_name: string;
    is_guest: boolean;
    quiz_title?: string;
    quiz_slug?: string;
    score: number;
    max_score: number;
    percentage: number;
    passed: boolean;
    time_spent_seconds: number;
    completed_at: string | null;
};

export type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
};
