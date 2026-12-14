<?php

namespace App\Policies;

use App\Enums\QuizStatus;
use App\Models\Quiz;
use App\Models\User;

class QuizPolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, Quiz $quiz): bool
    {
        if ($quiz->status === QuizStatus::Published) {
            return true;
        }

        return $user?->isAdmin() ?? false;
    }

    public function attempt(?User $user, Quiz $quiz): bool
    {
        if ($quiz->status !== QuizStatus::Published) {
            return false;
        }

        if ($user === null && ! $quiz->allow_guest) {
            return false;
        }

        return true;
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, Quiz $quiz): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Quiz $quiz): bool
    {
        return $user->isAdmin();
    }
}
