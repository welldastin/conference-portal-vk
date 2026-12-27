import sqlite3
c=sqlite3.connect(':memory:')
c.executescript(open('database/schema.sql',encoding='utf8').read())
