-- 1. Добавить пользователя
INSERT INTO users(login,password_hash,full_name,phone,email) VALUES(:login,:password_hash,:full_name,:phone,:email);
-- 2. Найти пользователя по логину
SELECT id,login,password_hash,full_name FROM users WHERE login=:login;
-- 3. Создать заявку
INSERT INTO requests(user_id,room,start_date,payment_method) VALUES(:user_id,:room,:date,:payment);
-- 4. Заявки выбранного пользователя
SELECT * FROM requests WHERE user_id=:user_id ORDER BY id DESC;
-- 5. Все заявки с именами пользователей
SELECT r.*,u.full_name FROM requests r JOIN users u ON u.id=r.user_id ORDER BY r.id DESC;
-- 6. Обновить статус
UPDATE requests SET status=:status WHERE id=:id;
-- 7. Удалить собственную заявку
DELETE FROM requests WHERE id=:id AND user_id=:user_id;
-- 8. Добавить отзыв после завершения
INSERT INTO reviews(request_id,user_id,body) SELECT id,user_id,:body FROM requests WHERE id=:id AND user_id=:user_id AND status='Завершено';
-- 9. Фильтр заявок по статусу
SELECT * FROM requests WHERE status=:status ORDER BY start_date;
-- 10. Подсчёт заявок по типу помещения
SELECT room,COUNT(*) AS total FROM requests GROUP BY room ORDER BY total DESC;
