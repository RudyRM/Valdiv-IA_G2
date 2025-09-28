CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    role VARCHAR(50) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    last_login TIMESTAMP,
    failed_logins INT DEFAULT 0,
    reset_token TEXT,
    reset_expiry TIMESTAMP
);


INSERT INTO users (
    name,
    email,
    password_hash,
    is_active,
    role,
    created_at,
    updated_at,
    last_login,
    failed_logins,
    reset_token,
    reset_expiry
)
VALUES (
    'Matías Bernoulli',
    'matiasbernoulli@ejemplo.com',
    '$2b$12$EjemploDeHashSegur0ConBcrypt1234567890abcdef', -- bcrypt hash
    TRUE,                  -- usuario activo
    'user',                -- rol
    NOW(),                 -- created_at
    NOW(),                 -- updated_at
    NULL,                  -- last_login
    0,                     -- failed_logins
    NULL,                  -- reset_token
    NULL                   -- reset_expiry
);
