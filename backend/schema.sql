CREATE TABLE vehicles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    category VARCHAR(10)
);

CREATE TABLE trips (
    id SERIAL PRIMARY KEY,
    vehicle_id INTEGER REFERENCES vehicles(id),
    driver VARCHAR(100),
    route VARCHAR(100),
    date DATE,
    status VARCHAR(50)
);

CREATE TABLE repairs (
    id SERIAL PRIMARY KEY,
    vehicle_id INTEGER REFERENCES vehicles(id),
    work_type VARCHAR(100),
    date DATE,
    cost INTEGER,
    status VARCHAR(50)
);

CREATE TABLE journal (
    id SERIAL PRIMARY KEY,
    date TIMESTAMP,
    vehicle_id INTEGER REFERENCES vehicles(id),
    operation VARCHAR(100),
    user_name VARCHAR(100)
);

INSERT INTO vehicles (name, category) VALUES 
('Toyota celica', 'B'),
('Ford Focus', 'B');

INSERT INTO trips (vehicle_id, driver, route, date, status) VALUES 
(1, 'Иванов И.И.', 'Москва — Сургут', '2026-11-12', 'Завершён'),
(2, 'Петров П.П.', 'Сургут — Когалым', '2026-12-01', 'Завершен');

INSERT INTO repairs (vehicle_id, work_type, date, cost, status) VALUES 
(1, 'Замена масла', '2026-11-18', 3500, 'Завершён'),
(2, 'Тормозные колодки', '2026-12-04', 7200, 'В работе');