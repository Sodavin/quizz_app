<?php

namespace Database\Seeders;

use App\Enums\AttemptStatus;
use App\Enums\QuestionType;
use App\Enums\QuizDifficulty;
use App\Enums\QuizStatus;
use App\Enums\UserRole;
use App\Models\AttemptAnswer;
use App\Models\Category;
use App\Models\Option;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $password = Hash::make('password');

        $admin = User::query()->firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'role' => UserRole::Admin,
                'email_verified_at' => now(),
                'password' => $password,
                'remember_token' => Str::random(10),
            ],
        );

        $player = User::query()->firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'role' => UserRole::User,
                'email_verified_at' => now(),
                'password' => $password,
                'remember_token' => Str::random(10),
            ],
        );

        $otherPlayers = collect([
            ['name' => 'Sophia Chen', 'email' => 'sophia@example.com'],
            ['name' => 'Liam Patel', 'email' => 'liam@example.com'],
            ['name' => 'Noah Kim', 'email' => 'noah@example.com'],
            ['name' => 'Emma Rivera', 'email' => 'emma@example.com'],
        ])->map(fn (array $data) => User::query()->firstOrCreate(
            ['email' => $data['email']],
            [
                'name' => $data['name'],
                'role' => UserRole::User,
                'email_verified_at' => now(),
                'password' => $password,
                'remember_token' => Str::random(10),
            ],
        ));

        $categories = collect([
            [
                'name' => 'Web Development',
                'slug' => 'web-development',
                'description' => 'HTML, CSS, JavaScript, React, TypeScript, and modern web standards.',
                'color' => 'indigo',
            ],
            [
                'name' => 'Laravel & PHP',
                'slug' => 'laravel-php',
                'description' => 'Eloquent ORM, routing, middleware, queues, testing, and PHP 8 features.',
                'color' => 'rose',
            ],
            [
                'name' => 'Databases & SQL',
                'slug' => 'databases-sql',
                'description' => 'Relational modeling, indexing, transactions, and SQL query optimization.',
                'color' => 'emerald',
            ],
            [
                'name' => 'Computer Science',
                'slug' => 'computer-science',
                'description' => 'Data structures, algorithms, networking, and operating system fundamentals.',
                'color' => 'amber',
            ],
            [
                'name' => 'General Knowledge',
                'slug' => 'general-knowledge',
                'description' => 'Science, geography, history, and everyday tech trivia.',
                'color' => 'sky',
            ],
        ])->map(fn (array $data) => Category::query()->firstOrCreate(
            ['slug' => $data['slug']],
            $data,
        ))->keyBy('slug');

        $quizzesData = [
            [
                'category' => 'laravel-php',
                'title' => 'Laravel Core & Eloquent Mastery',
                'slug' => 'laravel-core-eloquent-mastery',
                'description' => 'Test your knowledge of Laravel routing, Eloquent relationships, middleware, and validation best practices.',
                'difficulty' => QuizDifficulty::Medium,
                'status' => QuizStatus::Published,
                'time_limit_minutes' => 10,
                'passing_score' => 70,
                'max_attempts' => null,
                'allow_guest' => true,
                'questions' => [
                    [
                        'question_text' => 'Which method prevents N+1 query issues when loading relationships in Eloquent?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 2,
                        'explanation' => 'Eager loading with `with()` loads related models in a minimal number of queries before iteration.',
                        'options' => [
                            ['option_text' => 'with()', 'is_correct' => true],
                            ['option_text' => 'lazyLoad()', 'is_correct' => false],
                            ['option_text' => 'withoutRelations()', 'is_correct' => false],
                            ['option_text' => 'pluck()', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'Which Artisan command creates both a model and its corresponding migration file?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 1,
                        'explanation' => 'Passing `-m` or `--migration` to `php artisan make:model` generates the migration alongside the model.',
                        'options' => [
                            ['option_text' => 'php artisan make:model Post -m', 'is_correct' => true],
                            ['option_text' => 'php artisan make:migration Post --model', 'is_correct' => false],
                            ['option_text' => 'php artisan make:eloquent Post', 'is_correct' => false],
                            ['option_text' => 'php artisan schema:model Post', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'Select all valid HTTP methods supported directly by Laravel route definitions.',
                        'type' => QuestionType::MultipleChoice,
                        'points' => 2,
                        'explanation' => 'Laravel provides `Route::get()`, `Route::post()`, `Route::patch()`, `Route::put()`, and `Route::delete()`.',
                        'options' => [
                            ['option_text' => 'Route::get()', 'is_correct' => true],
                            ['option_text' => 'Route::patch()', 'is_correct' => true],
                            ['option_text' => 'Route::delete()', 'is_correct' => true],
                            ['option_text' => 'Route::fetch()', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'Laravel Form Requests can handle both input validation and authorization checks.',
                        'type' => QuestionType::TrueFalse,
                        'points' => 1,
                        'explanation' => 'Form Request classes expose both `authorize()` and `rules()` methods.',
                        'options' => [
                            ['option_text' => 'True', 'is_correct' => true],
                            ['option_text' => 'False', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'What is the default return behavior of `DB::transaction()` if an exception is thrown inside the closure?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 2,
                        'explanation' => 'Laravel automatically rolls back the database transaction and re-throws the exception.',
                        'options' => [
                            ['option_text' => 'Automatically rolls back and re-throws the exception', 'is_correct' => true],
                            ['option_text' => 'Commits partial changes and returns false', 'is_correct' => false],
                            ['option_text' => 'Silently ignores the error', 'is_correct' => false],
                            ['option_text' => 'Retries the closure 10 times by default', 'is_correct' => false],
                        ],
                    ],
                ],
            ],
            [
                'category' => 'web-development',
                'title' => 'React 19 & TypeScript Essentials',
                'slug' => 'react-19-typescript-essentials',
                'description' => 'Challenge yourself on React hooks, state management, component patterns, and TypeScript safety.',
                'difficulty' => QuizDifficulty::Easy,
                'status' => QuizStatus::Published,
                'time_limit_minutes' => 8,
                'passing_score' => 60,
                'max_attempts' => null,
                'allow_guest' => true,
                'questions' => [
                    [
                        'question_text' => 'Which hook is used to persist a mutable value across renders without triggering a re-render?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 1,
                        'explanation' => '`useRef` returns a mutable ref object whose `.current` property persists across renders without causing re-renders.',
                        'options' => [
                            ['option_text' => 'useRef', 'is_correct' => true],
                            ['option_text' => 'useState', 'is_correct' => false],
                            ['option_text' => 'useEffect', 'is_correct' => false],
                            ['option_text' => 'useMemo', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'In TypeScript, `unknown` is safer than `any` because you must narrow its type before using it.',
                        'type' => QuestionType::TrueFalse,
                        'points' => 1,
                        'explanation' => '`unknown` requires type checking or narrowing before performing operations on the value.',
                        'options' => [
                            ['option_text' => 'True', 'is_correct' => true],
                            ['option_text' => 'False', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'Which statements about React keys in lists are true?',
                        'type' => QuestionType::MultipleChoice,
                        'points' => 2,
                        'explanation' => 'Keys should be stable and unique among siblings so React can reconcile list updates accurately.',
                        'options' => [
                            ['option_text' => 'Keys must be unique among siblings', 'is_correct' => true],
                            ['option_text' => 'Stable database IDs make better keys than array indexes for dynamic lists', 'is_correct' => true],
                            ['option_text' => 'Keys are automatically passed as `props.key` inside child components', 'is_correct' => false],
                            ['option_text' => 'Random numbers generated during render are ideal keys', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'What does Inertia.js allow you to build without writing a separate REST or GraphQL API?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 1,
                        'explanation' => 'Inertia connects server-side controllers and routing directly to client-side React/Vue/Svelte pages.',
                        'options' => [
                            ['option_text' => 'Modern single-page apps using classic server-side routing and controllers', 'is_correct' => true],
                            ['option_text' => 'Static PDF documents from Blade templates', 'is_correct' => false],
                            ['option_text' => 'Native mobile binaries directly from PHP', 'is_correct' => false],
                            ['option_text' => 'Zero-JavaScript WebAssembly databases', 'is_correct' => false],
                        ],
                    ],
                ],
            ],
            [
                'category' => 'databases-sql',
                'title' => 'SQL Indexing & Relational Design',
                'slug' => 'sql-indexing-relational-design',
                'description' => 'Deep dive into database normalization, foreign keys, composite indexes, and ACID properties.',
                'difficulty' => QuizDifficulty::Hard,
                'status' => QuizStatus::Published,
                'time_limit_minutes' => 12,
                'passing_score' => 75,
                'max_attempts' => 3,
                'allow_guest' => true,
                'questions' => [
                    [
                        'question_text' => 'Which property in ACID guarantees that a committed transaction persists even after a power failure?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 2,
                        'explanation' => 'Durability ensures committed transactions survive system crashes or power loss.',
                        'options' => [
                            ['option_text' => 'Durability', 'is_correct' => true],
                            ['option_text' => 'Atomicity', 'is_correct' => false],
                            ['option_text' => 'Consistency', 'is_correct' => false],
                            ['option_text' => 'Isolation', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'Which queries can typically leverage a composite B-tree index on `(user_id, created_at)`?',
                        'type' => QuestionType::MultipleChoice,
                        'points' => 2,
                        'explanation' => 'B-tree composite indexes follow the leftmost prefix rule (`user_id` alone or `user_id` + `created_at`).',
                        'options' => [
                            ['option_text' => 'WHERE user_id = 42', 'is_correct' => true],
                            ['option_text' => 'WHERE user_id = 42 ORDER BY created_at DESC', 'is_correct' => true],
                            ['option_text' => 'WHERE created_at > "2026-01-01" (without user_id)', 'is_correct' => false],
                            ['option_text' => 'WHERE LOWER(email) LIKE "%@gmail.com"', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'Adding an index to every column in a table speeds up both reads and writes.',
                        'type' => QuestionType::TrueFalse,
                        'points' => 1,
                        'explanation' => 'Indexes speed up reads/lookups, but add storage overhead and slow down INSERT, UPDATE, and DELETE writes.',
                        'options' => [
                            ['option_text' => 'True', 'is_correct' => false],
                            ['option_text' => 'False', 'is_correct' => true],
                        ],
                    ],
                    [
                        'question_text' => 'What does `ON DELETE CASCADE` on a foreign key constraint do?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 1,
                        'explanation' => 'When the referenced parent row is deleted, all matching child rows are automatically deleted.',
                        'options' => [
                            ['option_text' => 'Deletes child rows automatically when the parent row is deleted', 'is_correct' => true],
                            ['option_text' => 'Sets the foreign key column to NULL', 'is_correct' => false],
                            ['option_text' => 'Prevents deleting the parent row under all conditions', 'is_correct' => false],
                            ['option_text' => 'Archives deleted rows to a backup table', 'is_correct' => false],
                        ],
                    ],
                ],
            ],
            [
                'category' => 'computer-science',
                'title' => 'Algorithms & Big-O Sprint',
                'slug' => 'algorithms-big-o-sprint',
                'description' => 'Quick member challenge covering time complexity, data structures, and graph traversal.',
                'difficulty' => QuizDifficulty::Medium,
                'status' => QuizStatus::Published,
                'time_limit_minutes' => 5,
                'passing_score' => 70,
                'max_attempts' => 2,
                'allow_guest' => false,
                'questions' => [
                    [
                        'question_text' => 'What is the average-case lookup time complexity of a Hash Table?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 1,
                        'explanation' => 'With a good hash function and load factor, hash table lookups average O(1).',
                        'options' => [
                            ['option_text' => 'O(1)', 'is_correct' => true],
                            ['option_text' => 'O(log n)', 'is_correct' => false],
                            ['option_text' => 'O(n)', 'is_correct' => false],
                            ['option_text' => 'O(n log n)', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'Breadth-First Search (BFS) guarantees the shortest path in an unweighted graph.',
                        'type' => QuestionType::TrueFalse,
                        'points' => 1,
                        'explanation' => 'BFS explores vertices layer by layer in order of distance from the source.',
                        'options' => [
                            ['option_text' => 'True', 'is_correct' => true],
                            ['option_text' => 'False', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'Which sorting algorithms have O(n log n) worst-case time complexity?',
                        'type' => QuestionType::MultipleChoice,
                        'points' => 2,
                        'explanation' => 'Merge Sort and Heap Sort both guarantee O(n log n) in the worst case; Quick Sort degrades to O(n^2) in worst case.',
                        'options' => [
                            ['option_text' => 'Merge Sort', 'is_correct' => true],
                            ['option_text' => 'Heap Sort', 'is_correct' => true],
                            ['option_text' => 'Quick Sort', 'is_correct' => false],
                            ['option_text' => 'Bubble Sort', 'is_correct' => false],
                        ],
                    ],
                ],
            ],
            [
                'category' => 'general-knowledge',
                'title' => 'Tech & Science Quick Trivia',
                'slug' => 'tech-science-quick-trivia',
                'description' => 'A fast, untimed trivia quiz open to guests and registered players alike.',
                'difficulty' => QuizDifficulty::Easy,
                'status' => QuizStatus::Published,
                'time_limit_minutes' => null,
                'passing_score' => 60,
                'max_attempts' => null,
                'allow_guest' => true,
                'questions' => [
                    [
                        'question_text' => 'What does HTTP status code 404 indicate?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 1,
                        'explanation' => '404 Not Found means the server cannot find the requested resource.',
                        'options' => [
                            ['option_text' => 'Not Found', 'is_correct' => true],
                            ['option_text' => 'Unauthorized', 'is_correct' => false],
                            ['option_text' => 'Internal Server Error', 'is_correct' => false],
                            ['option_text' => 'Too Many Requests', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'HTTPS encrypts communication between client and server using TLS.',
                        'type' => QuestionType::TrueFalse,
                        'points' => 1,
                        'explanation' => 'HTTPS runs HTTP over Transport Layer Security (TLS).',
                        'options' => [
                            ['option_text' => 'True', 'is_correct' => true],
                            ['option_text' => 'False', 'is_correct' => false],
                        ],
                    ],
                    [
                        'question_text' => 'Which port is the default for standard unencrypted HTTP traffic?',
                        'type' => QuestionType::SingleChoice,
                        'points' => 1,
                        'explanation' => 'Port 80 is standard for HTTP, while port 443 is standard for HTTPS.',
                        'options' => [
                            ['option_text' => '80', 'is_correct' => true],
                            ['option_text' => '443', 'is_correct' => false],
                            ['option_text' => '22', 'is_correct' => false],
                            ['option_text' => '3306', 'is_correct' => false],
                        ],
                    ],
                ],
            ],
            [
                'category' => 'web-development',
                'title' => 'CSS Grid & Tailwind v4 Draft',
                'slug' => 'css-grid-tailwind-v4-draft',
                'description' => 'Upcoming quiz currently being authored in draft status.',
                'difficulty' => QuizDifficulty::Medium,
                'status' => QuizStatus::Draft,
                'time_limit_minutes' => 10,
                'passing_score' => 70,
                'max_attempts' => null,
                'allow_guest' => true,
                'questions' => [
                    [
                        'question_text' => 'In Tailwind CSS v4, theme tokens are configured directly in CSS using `@theme`.',
                        'type' => QuestionType::TrueFalse,
                        'points' => 1,
                        'explanation' => 'Tailwind v4 replaces `tailwind.config.js` with CSS-first `@theme` configuration.',
                        'options' => [
                            ['option_text' => 'True', 'is_correct' => true],
                            ['option_text' => 'False', 'is_correct' => false],
                        ],
                    ],
                ],
            ],
        ];

        $seededQuizzes = collect();

        foreach ($quizzesData as $quizData) {
            $category = $categories->get($quizData['category']);
            $quiz = Quiz::query()->firstOrCreate(
                ['slug' => $quizData['slug']],
                [
                    'category_id' => $category?->id,
                    'created_by' => $admin->id,
                    'title' => $quizData['title'],
                    'description' => $quizData['description'],
                    'difficulty' => $quizData['difficulty'],
                    'status' => $quizData['status'],
                    'time_limit_minutes' => $quizData['time_limit_minutes'],
                    'passing_score' => $quizData['passing_score'],
                    'max_attempts' => $quizData['max_attempts'],
                    'shuffle_questions' => false,
                    'shuffle_options' => false,
                    'show_correct_answers' => true,
                    'allow_guest' => $quizData['allow_guest'],
                    'published_at' => $quizData['status'] === QuizStatus::Published ? now() : null,
                ],
            );

            if ($quiz->wasRecentlyCreated) {
                foreach ($quizData['questions'] as $qIndex => $questionData) {
                    $question = Question::create([
                        'quiz_id' => $quiz->id,
                        'question_text' => $questionData['question_text'],
                        'type' => $questionData['type'],
                        'points' => $questionData['points'],
                        'explanation' => $questionData['explanation'],
                        'order' => $qIndex + 1,
                    ]);

                    foreach ($questionData['options'] as $oIndex => $optionData) {
                        Option::create([
                            'question_id' => $question->id,
                            'option_text' => $optionData['option_text'],
                            'is_correct' => $optionData['is_correct'],
                            'order' => $oIndex + 1,
                        ]);
                    }
                }
            }

            $seededQuizzes->push($quiz->load('questions.options'));
        }

        if (QuizAttempt::query()->exists()) {
            return;
        }

        // Seed realistic completed attempts for leaderboard & dashboard
        $firstQuiz = $seededQuizzes->first();
        $secondQuiz = $seededQuizzes->get(1);

        if ($firstQuiz) {
            $this->seedCompletedAttempt($firstQuiz, $player, null, true, 165);
            foreach ($otherPlayers as $index => $other) {
                $this->seedCompletedAttempt($firstQuiz, $other, null, $index % 2 === 0, 140 + ($index * 35));
            }
            $this->seedCompletedAttempt($firstQuiz, null, 'Alex (Guest)', true, 190);
        }

        if ($secondQuiz) {
            $this->seedCompletedAttempt($secondQuiz, $player, null, true, 95);
            $this->seedCompletedAttempt($secondQuiz, null, 'Maya (Guest)', false, 110);
        }
    }

    private function seedCompletedAttempt(Quiz $quiz, ?User $user, ?string $guestName, bool $highScore, int $seconds): void
    {
        $maxScore = $quiz->questions->sum('points');
        $score = 0;

        $attempt = QuizAttempt::create([
            'uuid' => (string) Str::uuid(),
            'quiz_id' => $quiz->id,
            'user_id' => $user?->id,
            'guest_name' => $user ? null : $guestName,
            'guest_token' => $user ? null : Str::random(40),
            'status' => AttemptStatus::Completed,
            'question_order' => $quiz->questions->pluck('id')->all(),
            'started_at' => now()->subSeconds($seconds + 60),
            'completed_at' => now()->subSeconds(60),
            'time_spent_seconds' => $seconds,
        ]);

        foreach ($quiz->questions as $index => $question) {
            $correctIds = $question->options->where('is_correct', true)->pluck('id')->values()->all();
            $wrongIds = $question->options->where('is_correct', false)->pluck('id')->take(1)->values()->all();
            $shouldAnswerCorrectly = $highScore ? true : ($index % 2 === 0);

            $selectedIds = $shouldAnswerCorrectly ? $correctIds : $wrongIds;
            $pointsEarned = $shouldAnswerCorrectly ? $question->points : 0;
            $score += $pointsEarned;

            AttemptAnswer::create([
                'quiz_attempt_id' => $attempt->id,
                'question_id' => $question->id,
                'selected_option_ids' => $selectedIds,
                'is_correct' => $shouldAnswerCorrectly,
                'points_earned' => $pointsEarned,
            ]);
        }

        $percentage = $maxScore > 0 ? round(($score / $maxScore) * 100, 2) : 0;

        $attempt->update([
            'score' => $score,
            'max_score' => $maxScore,
            'percentage' => $percentage,
            'passed' => $percentage >= $quiz->passing_score,
        ]);
    }
}
