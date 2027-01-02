-- Guest access is a first-class account role.
-- Guest accounts still receive globally unique user IDs from the existing
-- users.user_id identity sequence (which starts at 1000).
INSERT INTO roles(role_code, description)
VALUES ('GUEST', 'Restricted guest browsing account')
ON CONFLICT (role_code) DO NOTHING;
