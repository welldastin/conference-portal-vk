PRAGMA foreign_keys=ON;
CREATE TABLE users(id INTEGER PRIMARY KEY,login TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL,full_name TEXT NOT NULL,phone TEXT NOT NULL,email TEXT NOT NULL UNIQUE);
CREATE TABLE requests(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),room TEXT NOT NULL CHECK(room IN ('Аудитория','Коворкинг','Кинозал')),start_date TEXT NOT NULL,payment_method TEXT NOT NULL CHECK(payment_method IN ('Наличными','СБП')),status TEXT NOT NULL DEFAULT 'Новая' CHECK(status IN ('Новая','Мероприятие назначено','Завершено')));
CREATE TABLE reviews(id INTEGER PRIMARY KEY,request_id INTEGER NOT NULL UNIQUE REFERENCES requests(id),user_id INTEGER NOT NULL REFERENCES users(id),body TEXT NOT NULL);
CREATE INDEX requests_by_user ON requests(user_id);
