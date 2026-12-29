ALTER TABLE users ADD COLUMN plan VARCHAR(10) NOT NULL DEFAULT 'FREE';
ALTER TABLE users ADD CONSTRAINT chk_users_plan CHECK (plan IN ('FREE', 'PRO'));
UPDATE users SET plan = 'PRO' WHERE role = 'OWNER';

CREATE TABLE habit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name VARCHAR(80) NOT NULL,
    weekly_target INT NOT NULL CHECK (weekly_target BETWEEN 1 AND 7),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_habit_user ON habit (user_id);

CREATE TABLE habit_check (
    habit_id UUID NOT NULL REFERENCES habit (id) ON DELETE CASCADE,
    check_date DATE NOT NULL,
    PRIMARY KEY (habit_id, check_date)
);
